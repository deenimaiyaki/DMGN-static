
# DMGN 2.0 — AUTHENTICATION & DATABASE SETUP

Platform: Cloudflare Pages Functions + D1
Website: https://www.deenimaiyaki.com.ng

STATUS:
Implementation and deployment must be verified separately.
Authentication is NOT production-ready until all checks pass.

=========================================================
1. REQUIRED PROJECT STRUCTURE
=========================================================

DMGN-static/
│
├── functions/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login.js
│   │   │   ├── signup.js
│   │   │   ├── logout.js
│   │   │   └── me.js
│   │   │
│   │   └── admin/
│   │       ├── bootstrap.js
│   │       └── users.js
│
├── migrations/
│   └── 0001_initial_auth.sql
│
├── scripts/
│   ├── build.js
│   └── build-portal.js
│
├── src/
├── public/
├── wrangler.toml
├── package.json
├── .dev.vars
└── .gitignore

IMPORTANT:
- functions/ must be at the repository root.
- Never place Functions inside public/.
- Never commit .dev.vars.
- Never put secrets in JavaScript frontend files.

=========================================================
2. WRANGLER CONFIGURATION
=========================================================

Configure wrangler.toml:

name = "dmgn-static"
pages_build_output_dir = "./public"
compatibility_date = "2026-12-01"

[[d1_databases]]
binding = "DB"
database_name = "dmgn-auth"
database_id = "REPLACE_WITH_REAL_DATABASE_ID"
migrations_dir = "migrations"

Replace the database ID with the actual ID returned by Cloudflare.

Do not use an all-zero placeholder in production.

=========================================================
3. CREATE THE DATABASE
=========================================================

npx wrangler d1 create dmgn-auth

Copy the returned database ID into wrangler.toml.

Check the database:

npx wrangler d1 list

Apply migrations locally:

npx wrangler d1 migrations apply dmgn-auth --local

Apply migrations remotely only after reviewing the SQL:

npx wrangler d1 migrations apply dmgn-auth --remote

IMPORTANT:
- Back up production data before schema changes.
- Do not use production data for local development.
- Keep preview and production databases separate.
- Never run destructive SQL migrations without review.

=========================================================
4. LOCAL DEVELOPMENT SECRETS
=========================================================

Create .dev.vars locally:

ADMIN_BOOTSTRAP_TOKEN="REPLACE_WITH_RANDOM_SECRET"

Generate a strong secret with:

node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

Add the following to .gitignore:

.dev.vars
.dev.vars.*
.env
.env.*
!.env.example
.wrangler/
node_modules/

Never commit actual credentials or bootstrap secrets.

=========================================================
5. CONFIGURE CLOUDFLARE SECRETS
=========================================================

For the production Pages project:

npx wrangler pages secret put ADMIN_BOOTSTRAP_TOKEN --project-name dmgn-static

Enter the generated secret when prompted.

Also configure the DB D1 binding in the Pages project.

If Wrangler configuration is the source of truth, verify that its
bindings match the Cloudflare dashboard configuration.

Do not assume that creating the database automatically makes it
available to a deployed Pages Function.

=========================================================
6. LOCAL DEVELOPMENT
=========================================================

Build the static website and portal:

npm run build

Start Pages Functions with the local D1 database:

npx wrangler pages dev public --d1 DB=YOUR_DATABASE_ID --persist-to=.wrangler/state

Use the local Wrangler URL to test authentication.

Do not use npm run serve for authentication testing.

A static file server cannot execute Pages Functions.

=========================================================
7. FIRST ADMINISTRATOR BOOTSTRAP
=========================================================

Bootstrap must only succeed when:

system_state.admin_bootstrapped = 0

The bootstrap endpoint must:

1. Verify the bootstrap secret.
2. Verify the request origin.
3. Validate the administrator details.
4. Create the first administrator.
5. Set admin_bootstrapped = 1 atomically.
6. Prevent subsequent bootstrap attempts.
7. Create a secure administrator session.

Use a trusted terminal rather than exposing the bootstrap
secret in a browser console.

Example local request:

curl -i -X POST "http://localhost:8788/api/admin/bootstrap" \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:8788" \
  -H "X-Admin-Bootstrap-Token: YOUR_LOCAL_SECRET" \
  --data '{
    "name": "APPROVED ADMIN NAME",
    "email": "APPROVED ADMIN EMAIL",
    "password": "UNIQUE_STRONG_PASSWORD"
  }'

Replace the example values with approved administrator details.

Never put real passwords in Git commits, documentation,
screenshots or shared chat messages.

After successful production bootstrap:

- Remove ADMIN_BOOTSTRAP_TOKEN from production secrets.
- Rotate or invalidate the bootstrap credential.
- Confirm that another bootstrap attempt fails.
- Sign in normally using the administrator account.

=========================================================
8. AUTHENTICATION API
=========================================================

POST /api/auth/signup

Creates a pending student account.

POST /api/auth/login

Validates credentials and creates a session.

POST /api/auth/logout

Revokes the current session.

GET /api/auth/me

Returns the current authenticated user's safe profile.

POST /api/admin/bootstrap

Creates the first administrator once.

GET /api/admin/users

Returns a limited list of student accounts to active administrators.

PATCH /api/admin/users

Allows an authorized administrator to activate or disable accounts.

All administrator routes must enforce authorization on the server.

=========================================================
9. PASSWORD AND SESSION SECURITY
=========================================================

Password storage:

- Salted PBKDF2-HMAC-SHA-256.
- 310,000 iterations for the supplied implementation.
- Unique cryptographically random salt per account.
- Constant-time password verification.
- Never store plaintext passwords.

Session management:

- Cryptographically random session tokens.
- Store only SHA-256 token hashes in D1.
- Seven-day session expiry.
- Revoke sessions on logout.
- Invalidate sessions when an account is disabled.
- Rotate session tokens after successful login.

Cookie:

__Host-dmgn_session

Required attributes:

Secure
HttpOnly
SameSite=Strict
Path=/

Do not set a Domain attribute on a __Host- cookie.

=========================================================
10. AUTHORIZATION RULES
=========================================================

STUDENT:
- Access own account information.
- Access permitted learning resources.
- Cannot access administrator APIs.
- Cannot approve accounts.
- Cannot change roles.

ADMIN:
- Access administrator APIs.
- Review student registrations.
- Activate or disable accounts.
- Manage approved administrative functions.

PUBLIC:
- Can request a student account.
- Cannot create an administrator account.
- Cannot access private student records.

The server must enforce these permissions for every request.

Hiding a page or button with JavaScript is not authorization.

=========================================================
11. ADDITIONAL SECURITY REQUIREMENTS
=========================================================

REQUEST VALIDATION:
- Validate JSON content type.
- Limit request body sizes.
- Validate email and password lengths.
- Reject malformed requests.
- Use parameterized SQL statements.
- Never trust client-supplied roles.

CSRF AND ORIGIN:
- Validate exact allowed origins for mutating requests.
- Reject untrusted cross-origin requests.
- Do not use wildcard CORS.
- Use secure session cookies.

RATE LIMITING:
- Rate-limit login and signup.
- Rate-limit bootstrap attempts.
- Add Cloudflare edge rate limiting.
- Avoid relying on D1 IP counters alone.

ADMIN SAFEGUARDS:
- Never return password hashes or session hashes.
- Prevent an administrator from accidentally disabling the
  last active administrator.
- Record important administrative changes.
- Require server-side role verification.

=========================================================
12. PRODUCTION DEPLOYMENT
=========================================================

Before production:

[ ] Verify the Pages project configuration.
[ ] Verify the D1 database ID.
[ ] Confirm Functions are in the root functions/ directory.
[ ] Review every migration.
[ ] Back up existing production data.
[ ] Apply remote migrations.
[ ] Configure production D1 binding.
[ ] Configure production secrets.
[ ] Deploy through Git integration or Wrangler.
[ ] Test authentication endpoints.
[ ] Bootstrap the first administrator.
[ ] Remove the bootstrap secret.
[ ] Verify student and administrator permissions.
[ ] Verify logout and session expiration.
[ ] Test disabled-account access.
[ ] Test rate limiting and invalid requests.
[ ] Review Cloudflare logs and retention.
[ ] Complete independent security review.

Do not deploy until all critical checks pass.

=========================================================
13. FEATURES NOT YET IMPLEMENTED
=========================================================

- Email verification and delivery.
- Password recovery.
- Multi-factor authentication.
- Administrative audit log.
- Student management interface.
- Course and lesson management.
- Payment and enrolment management.
- Certificate generation.
- Registration management.
- Account notification system.

These features require separate implementation and testing.

=========================================================
14. DEPLOYMENT POLICY
=========================================================

This is a deployment and implementation plan.

No Cloudflare database, secret, production resource,
or live deployment should be created without explicit approval.

DMGN website content and the existing static site must be preserved.
