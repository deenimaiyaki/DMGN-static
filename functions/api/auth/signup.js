import { body, createSession, error, json, method, normalizedEmail, passwordHash, rateLimit, sameOrigin, validIdentity } from "./_shared.js";

export async function onRequestPost({ request, env }) {
  const wrongMethod = method(request, "POST");
  if (wrongMethod) return wrongMethod;
  if (!sameOrigin(request)) return error("Request origin is not allowed.", 403);
  if (!env.DB) return error("Authentication service is not configured.", 503);
  if (!(await rateLimit(env.DB, request, "signup", 5))) return error("Too many attempts. Try again in 15 minutes.", 429);
  let input;
  try { input = await body(request); } catch { return error("Invalid request body."); }
  const email = normalizedEmail(input.email);
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const password = input.password;
  if (!validIdentity(email, name, password)) return error("Enter a valid name and email, and a password of at least 12 characters.");
  const id = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  const encoded = await passwordHash(password);
  try {
    await env.DB.prepare("INSERT INTO users (id, email, name, password_hash, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'student', 'pending', ?, ?)")
      .bind(id, email, name, encoded, now, now).run();
  } catch {
    // Same response for duplicate addresses to limit account enumeration.
    return json({ message: "If registration can be completed, DMGN will follow up with next steps." }, 202);
  }
  return json({ message: "Your request is received. An administrator must activate the account before sign-in." }, 202);
}
