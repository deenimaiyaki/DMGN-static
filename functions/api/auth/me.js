import { currentUser, error, json, method } from "./_shared.js";
export async function onRequestGet({ request, env }) {
  const wrongMethod = method(request, "GET");
  if (wrongMethod) return wrongMethod;
  if (!env.DB) return error("Authentication service is not configured.", 503);
  const user = await currentUser(request, env.DB);
  return user ? json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } }) : error("Sign in required.", 401);
}
