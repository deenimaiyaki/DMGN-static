import { body, createSession, error, hash, json, method, normalizedEmail, passwordHash, sameOrigin, validIdentity, userJson } from "../auth/_shared.js";

export async function onRequestPost({ request, env }) {
  const wrongMethod = method(request, "POST");
  if (wrongMethod) return wrongMethod;
  if (!sameOrigin(request)) return error("Request origin is not allowed.", 403);
  if (!env.DB) return error("Authentication service is not configured.", 503);
  if (!env.ADMIN_BOOTSTRAP_TOKEN || request.headers.get("X-Admin-Bootstrap-Token") !== env.ADMIN_BOOTSTRAP_TOKEN) return error("Bootstrap is not authorized.", 403);
  let input;
  try { input = await body(request); } catch { return error("Invalid request body."); }
  const email = normalizedEmail(input.email);
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const password = input.password;
  if (!validIdentity(email, name, password)) return error("Enter a valid name and email, and a password of at least 12 characters.");
  const state = await env.DB.prepare("SELECT admin_bootstrapped FROM system_state WHERE id = 1").first();
  if (!state || state.admin_bootstrapped) return error("Initial administrator setup is already complete.", 409);
  const id = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  const encoded = await passwordHash(password);
  try {
    const results = await env.DB.batch([
      env.DB.prepare("UPDATE system_state SET admin_bootstrapped = 1 WHERE id = 1 AND admin_bootstrapped = 0"),
      env.DB.prepare(`INSERT INTO users (id, email, name, password_hash, role, status, created_at, updated_at)
        SELECT ?, ?, ?, ?, 'admin', 'active', ?, ? WHERE (SELECT admin_bootstrapped FROM system_state WHERE id = 1) = 1
        AND NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin')`).bind(id, email, name, encoded, now, now),
    ]);
    if (!results[0].meta.changes || !results[1].meta.changes) return error("Initial administrator setup is already complete.", 409);
  } catch {
    return error("Could not create the initial administrator. Verify the database migration and try again.", 500);
  }
  const cookie = await createSession(env.DB, id);
  return json({ user: { id, email, name, role: "admin" } }, 201, { "set-cookie": cookie });
}
