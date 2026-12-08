import { getUser } from "../lib/auth.js";

// يحمي الصفحة الرئيسية على السيرفر: بدون جلسة صالحة → تحويل لصفحة الدخول
export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (url.pathname !== "/" && url.pathname !== "/index.html") return next();

  let user = null;
  try { user = await getUser(env, request); } catch (e) {}
  if (!user) return Response.redirect(url.origin + "/login.html", 302);

  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set("Cache-Control", "private, no-store");
  return out;
}
