# DMGN authentication setup (Pages Functions + D1)

Authentication code is included, but it is **not enabled in production until D1 is created, migrations are applied, secrets are configured, and the Functions deployment is tested**. This branch has not been deployed. Do not enter real credentials into an unconfigured environment.

## Provision the database

```sh
npx wrangler d1 create dmgn-auth
```

Copy the returned database ID into `wrangler.toml` in place of the all-zero placeholder. Then run:

```sh
npx wrangler d1 migrations apply dmgn-auth --local
npx wrangler d1 migrations apply dmgn-auth --remote
```

Set a strong random bootstrap secret (minimum 32 random bytes) in Cloudflare Pages secrets and the local Wrangler environment. Never commit it:

```sh
npx wrangler secret put ADMIN_BOOTSTRAP_TOKEN
```

Set it also in the local `.dev.vars` for development (ignored by Git). First-admin bootstrap is available only while `system_state.admin_bootstrapped = 0`. Run the site locally, then use the browser console from the local origin to submit the first administrator; replace the values with the approved administrator details:

```js
fetch('/api/admin/bootstrap', {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'x-admin-bootstrap-token': 'YOUR_LOCAL_BOOTSTRAP_SECRET'
  },
  body: JSON.stringify({ name: 'Administrator name', email: 'admin@example.com', password: 'a-unique-password-of-at-least-12-characters' })
}).then((r) => r.json())
```

Only one first-admin bootstrap succeeds. The browser receives a secure, HttpOnly, SameSite=Strict session cookie. Delete or rotate `ADMIN_BOOTSTRAP_TOKEN` immediately after the first administrator is created. For production, perform the bootstrap from the deployed site only after reviewing the deployment and binding configuration.

## Local development

```sh
npm run build
npx wrangler pages dev public --d1 DB=dmgn-auth --persist-to=.wrangler/state
```

`npm run serve` is a static file server and does not execute Pages Functions. Use Wrangler Pages dev for auth API testing.

## API

- `POST /api/auth/signup` — creates a pending student account; only an active administrator can approve it in the D1 database in this implementation.
- `POST /api/auth/login` — checks active account credentials and creates a 7-day session.
- `POST /api/auth/logout` — revokes the current session.
- `GET /api/auth/me` — current active user, or 401.
- `POST /api/admin/bootstrap` — creates the first admin once, protected by `ADMIN_BOOTSTRAP_TOKEN` and same-origin checks.
- `GET /api/admin/users` — active-admin-only user listing (limited to 200 rows).
- `PATCH /api/admin/users` — active-admin-only account activation/disable operation.

Passwords use salted PBKDF2-HMAC-SHA-256 (310,000 iterations). Session tokens are random, stored only as SHA-256 hashes, and delivered in a Secure, HttpOnly, SameSite=Strict `__Host-` cookie. Mutating API endpoints enforce same-origin requests. Signup and login have per-IP D1 rate limits. Student signup remains pending until approved; this avoids granting an unverified email an active account, but an email verification/delivery integration is still needed for a polished self-service flow. Password recovery, MFA, audit logs, user-management UI, and account email verification are not implemented yet.

## Important access-control boundary

Static HTML can never be made private by hiding it behind JavaScript. The existing admin HTML is an empty preview and must not contain private records or secrets. Any future private data or actions must be served only by server endpoints that call the admin authorization guard. This implementation protects the provided `/api/admin/users` endpoint but does not add course, payments, certificate, or registration management APIs.

Before production: replace the D1 ID, configure secrets, apply remote migration, complete first-admin bootstrap, remove bootstrap secret, test abuse/rate-limit behavior, add verified email delivery and password recovery, review Cloudflare logs and retention, and perform an independent security review. No deployment or Cloudflare resource creation has been performed by this change.
