import { error, json, method, requireUser, sameOrigin } from "../auth/_shared.js";
export async function onRequestGet({ request, env }) {
  const wrongMethod = method(request, "GET");
  if (wrongMethod) return wrongMethod;
  const auth = await requireUser(request, env, "admin");
  if (auth.response) return auth.response;
  const { results } = await env.DB.prepare("SELECT id, email, name, role, status, created_at FROM users ORDER BY created_at DESC LIMIT 200").all();
  return json({ users: results || [] });
}
export async function onRequestPatch({ request, env }) {
  if (!sameOrigin(request)) return error("Request origin is not allowed.", 403);
  const auth = await requireUser(request, env, "admin");
  if (auth.response) return auth.response;
  let input;
  try {
    if (Number(request.headers.get("content-length") || 0) > 2048) return error("Request too large.");
    input = await request.json();
  } catch { return error("Invalid request body."); }
  if (typeof input.id !== "string" || !["active", "disabled"].includes(input.status)) return error("Invalid user update.");
  if (input.id === auth.user.id && input.status === "disabled") return error("You cannot disable your own active administrator account.", 400);
  const target = await env.DB.prepare("SELECT id, role FROM users WHERE id = ?").bind(input.id).first();
  if (!target) return error("User not found.", 404);
  if (target.role === "admin" && input.status === "disabled") {
    const count = await env.DB.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND status = 'active'").first();
    if (Number(count.count) <= 1) return error("At least one active administrator must remain.", 409);
  }
  await env.DB.prepare("UPDATE users SET status = ?, updated_at = ? WHERE id = ?").bind(input.status, Math.floor(Date.now() / 1000), input.id).run();
  return json({ ok: true });
}
