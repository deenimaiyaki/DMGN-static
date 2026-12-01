import { body, createSession, error, json, method, normalizedEmail, rateLimit, sameOrigin, verifyPassword, userJson } from "./_shared.js";

export async function onRequestPost({ request, env }) {
  const wrongMethod = method(request, "POST");
  if (wrongMethod) return wrongMethod;
  if (!sameOrigin(request)) return error("Request origin is not allowed.", 403);
  if (!env.DB) return error("Authentication service is not configured.", 503);
  if (!(await rateLimit(env.DB, request, "login", 8))) return error("Too many attempts. Try again in 15 minutes.", 429);
  let input;
  try { input = await body(request); } catch { return error("Invalid email or password.", 400); }
  const email = normalizedEmail(input.email);
  const password = typeof input.password === "string" ? input.password : "";
  const row = await env.DB.prepare("SELECT id, email, name, role, status, password_hash FROM users WHERE email = ?").bind(email).first();
  const valid = row ? await verifyPassword(password, row.password_hash) : false;
  if (!valid || row.status !== "active") return error("Email or password is incorrect, or the account is not active.", 401);
  const cookie = await createSession(env.DB, row.id);
  return json({ user: userJson(row) }, 200, { "set-cookie": cookie });
}
