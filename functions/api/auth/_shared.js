const SESSION_COOKIE = "__Host-dmgn_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const encoder = new TextEncoder();

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}

export function error(message, status = 400) {
  return json({ error: message }, status);
}

export function method(request, expected) {
  if (request.method !== expected) return error("Method not allowed.", 405);
  return null;
}

export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export async function body(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 8192) throw new Error("Request too large.");
  const data = await request.json();
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid request.");
  return data;
}

export function normalizedEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function validIdentity(email, name, password) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    typeof name === "string" && name.trim().length >= 2 && name.trim().length <= 100 &&
    typeof password === "string" && password.length >= 12 && password.length <= 256;
}

function bytesToBase64(bytes) {
  let binary = "";
  bytes.forEach((value) => { binary += String.fromCharCode(value); });
  return btoa(binary);
}
function base64ToBytes(value) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}
export function randomToken(size = 32) {
  const bytes = crypto.getRandomValues(new Uint8Array(size));
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
export async function hash(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return bytesToBase64(new Uint8Array(digest));
}
export async function passwordHash(password, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 310000 }, key, 256);
  return `pbkdf2-sha256$310000$${bytesToBase64(salt)}$${bytesToBase64(new Uint8Array(bits))}`;
}
export async function verifyPassword(password, stored) {
  const [algorithm, iterations, salt, expected] = String(stored || "").split("$");
  if (algorithm !== "pbkdf2-sha256" || iterations !== "310000" || !salt || !expected) return false;
  const actual = await passwordHash(password, base64ToBytes(salt));
  const actualBytes = base64ToBytes(actual.split("$")[3]);
  const expectedBytes = base64ToBytes(expected);
  return actualBytes.length === expectedBytes.length && crypto.subtle.timingSafeEqual
    ? crypto.subtle.timingSafeEqual(actualBytes, expectedBytes)
    : actualBytes.reduce((diff, byte, index) => diff | (byte ^ expectedBytes[index]), 0) === 0;
}

export async function createSession(db, userId) {
  const token = randomToken();
  const now = Math.floor(Date.now() / 1000);
  await db.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(await hash(token), userId, now, now + SESSION_SECONDS).run();
  const cookie = `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`;
  return cookie;
}

export function clearSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export async function currentUser(request, db) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return null;
  const token = match.slice(SESSION_COOKIE.length + 1);
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return null;
  const now = Math.floor(Date.now() / 1000);
  const row = await db.prepare(`SELECT u.id, u.email, u.name, u.role, u.status
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ?`).bind(await hash(token), now).first();
  return row && row.status === "active" ? row : null;
}

export async function requireUser(request, env, role) {
  if (!env.DB) return { response: error("Authentication service is not configured.", 503) };
  const user = await currentUser(request, env.DB);
  if (!user) return { response: error("Sign in required.", 401) };
  if (role && user.role !== role) return { response: error("Not authorized.", 403) };
  return { user };
}

export async function rateLimit(db, request, scope, limit = 10) {
  const address = request.headers.get("CF-Connecting-IP") || "unknown";
  const key = await hash(`${scope}:${address}`);
  const now = Math.floor(Date.now() / 1000);
  const windowStart = now - (now % 900);
  await db.prepare(`INSERT INTO auth_limits (key, window_start, attempts) VALUES (?, ?, 1)
    ON CONFLICT(key) DO UPDATE SET attempts = CASE WHEN window_start < excluded.window_start THEN 1 ELSE attempts + 1 END,
    window_start = excluded.window_start`).bind(key, windowStart).run();
  const row = await db.prepare("SELECT attempts FROM auth_limits WHERE key = ?").bind(key).first();
  return Number(row && row.attempts) <= limit;
}

export function userJson(user) {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}
