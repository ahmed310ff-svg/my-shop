import { json } from "../../lib/auth.js";

// قائمة المنتجات المتاحة فعليًا في المتجر (عام، بدون تسجيل دخول)
export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT id, name_ar AS ar, name_en AS en, category AS c, price AS p, discount AS d, emoji AS e, bg_color AS bg FROM products WHERE active = 1 ORDER BY id"
    ).all();
    return json({ ok: true, products: results || [] });
  } catch (e) {
    return json({ ok: false, error: "SERVER_ERROR" }, 500);
  }
}
