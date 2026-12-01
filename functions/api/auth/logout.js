import { clearSessionCookie, error, hash, json, method, sameOrigin } from "./_shared.js";
const COOKIE = "__Host-dmgn_session";
export async function onRequestPost({ request, env }) {
  const wrongMethod = method(request, "POST");
  if (wrongMethod) return wrongMethod;
  if (!sameOrigin(request)) return error("Request origin is not allowed.", 403);
  if (env.DB) {
    const cookie = request.headers.get("Cookie") || "";
    const pair = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`));
    if (pair) {
      const token = pair.slice(COOKIE.length + 1);
      if (/^[A-Za-z0-9_-]{40,60}$/.test(token)) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await hash(token)).run();
    }
  }
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie() });
}
