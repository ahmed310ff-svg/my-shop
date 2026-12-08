import { getUser } from "../lib/auth.js";

// يحمي الصفحة الرئيسية وصفحة الأدمن على السيرفر
export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const isHome = url.pathname === "/" || url.pathname === "/index.html";
  const isAdminPage = url.pathname === "/admin.html";
  if (!isHome && !isAdminPage) return next();

  let user = null;
  try { user = await getUser(env, request); } catch (e) {}

  if (!user) return Response.redirect(url.origin + "/login.html", 302);
  if (isAdminPage && !user.is_admin) return Response.redirect(url.origin + "/", 302);

  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set("Cache-Control", "private, no-store");
  return out;
}
