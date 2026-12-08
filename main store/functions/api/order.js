import { json, readBody, getUser, countAttempts, addAttempt, purgeOldAttempts } from "../../lib/auth.js";

const SHIPPING = 50, FREE_OVER = 1000, MAX_QTY = 20, MAX_LINES = 20;

export async function onRequestPost({ request, env }) {
  try {
    const user = await getUser(env, request);
    if (!user) return json({ ok: false, error: "UNAUTHORIZED" }, 401);

    const body = await readBody(request);
    if (!body) return json({ ok: false, error: "BAD_REQUEST" }, 400);

    const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(0, 15) : "";
    const address = typeof body.address === "string" ? body.address.trim().slice(0, 300) : "";
    const lines = Array.isArray(body.lines) ? body.lines.slice(0, MAX_LINES) : [];

    if (name.length < 2) return json({ ok: false, error: "BAD_NAME" }, 400);
    if (!/^01[0125]\d{8}$/.test(phone)) return json({ ok: false, error: "BAD_PHONE" }, 400);
    if (address.length < 5) return json({ ok: false, error: "BAD_ADDRESS" }, 400);
    if (!lines.length) return json({ ok: false, error: "EMPTY_CART" }, 400);

    await purgeOldAttempts(env);
    const rateKey = "order:" + user.id;
    if (await countAttempts(env, rateKey) >= 10) return json({ ok: false, error: "RATE_LIMIT" }, 429);

    // منع إرسال نفس الطلب أكتر من مرة خلال دقيقة
    const recent = await env.DB.prepare(
      "SELECT id FROM orders WHERE user_id = ? AND created_at > ?"
    ).bind(user.id, Date.now() - 60000).first();
    if (recent) return json({ ok: false, error: "DUPLICATE_ORDER" }, 429);

    // الأسعار بتتحسب من قاعدة البيانات نفسها، مش من اللي العميل باعته
    const items = [];
    let subtotal = 0;
    for (const l of lines) {
      const pid = parseInt(l && l.id, 10);
      const qty = Math.min(MAX_QTY, Math.max(1, parseInt(l && l.qty, 10) || 0));
      if (!pid || qty < 1) continue;
      const p = await env.DB.prepare(
        "SELECT id, name_ar, price FROM products WHERE id = ? AND active = 1"
      ).bind(pid).first();
      if (!p) return json({ ok: false, error: "PRODUCT_UNAVAILABLE" }, 409);
      items.push({ id: p.id, name: p.name_ar, price: p.price, qty });
      subtotal += p.price * qty;
    }
    if (!items.length) return json({ ok: false, error: "EMPTY_CART" }, 400);

    const shipping = subtotal >= FREE_OVER ? 0 : SHIPPING;
    const total = subtotal + shipping;
    const now = Date.now();

    const ins = await env.DB.prepare(
      "INSERT INTO orders (user_id, customer_name, phone, address, subtotal, shipping, total, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)"
    ).bind(user.id, name, phone, address, subtotal, shipping, total, now).run();

    const orderId = ins.meta.last_row_id;
    for (const it of items) {
      await env.DB.prepare(
        "INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)"
      ).bind(orderId, it.id, it.name, it.price, it.qty).run();
    }
    await addAttempt(env, rateKey);

    return json({ ok: true, id: orderId, total }, 200);
  } catch (e) {
    return json({ ok: false, error: "SERVER_ERROR" }, 500);
  }
}
