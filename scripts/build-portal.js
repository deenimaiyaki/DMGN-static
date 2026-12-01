
"use strict";

const fs = require("node:fs");
const path = require("node:path");

// =========================================================
// 1. DMGN PORTAL CONFIGURATION
// =========================================================

const ROOT = path.join(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");

const EMAIL = "contactdmgn@gmail.com";
const SITE_NAME = "Deeni Maiyaki Global Network";

const ASSETS = {
  favicon: "/favicon.png",
  mainCss: "/assets/css/main.css",
  portalCss: "/assets/css/portal.css",
  portalJs: "/assets/js/portal.js"
};

// =========================================================
// 2. SAFE HTML HELPERS
// =========================================================

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validateRoute(route) {
  if (
    typeof route !== "string" ||
    !/^[a-z0-9-]+$/.test(route)
  ) {
    throw new Error(`Invalid portal route: ${route}`);
  }

  return route;
}

function writeFileSafe(destination, content) {
  const resolved = path.resolve(destination);
  const relative = path.relative(PUBLIC, resolved);

  if (
    relative.startsWith("..") ||
    path.isAbsolute(relative)
  ) {
    throw new Error("Portal output path is outside public directory.");
  }

  fs.mkdirSync(path.dirname(resolved), {
    recursive: true
  });

  const temporary = `${resolved}.tmp`;

  fs.writeFileSync(temporary, content, "utf8");
  fs.renameSync(temporary, resolved);
}

// =========================================================
// 3. SHARED PORTAL DOCUMENT
// =========================================================

function portalDocument({
  title,
  description,
  body,
  scripts = ""
}) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);

  return `<!doctype html>
<html lang="en-NG">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <meta name="robots" content="noindex, nofollow, noarchive">
  <meta name="description" content="${safeDescription}">
  <meta name="theme-color" content="#09090b">

  <title>${safeTitle} | DMGN</title>

  <link rel="icon" href="${ASSETS.favicon}" type="image/png">
  <link rel="stylesheet" href="${ASSETS.mainCss}">
  <link rel="stylesheet" href="${ASSETS.portalCss}">

  <script src="${ASSETS.portalJs}" defer></script>
  ${scripts}
</head>

<body class="portal-page">

  <a class="skip-link" href="#main">
    Skip to main content
  </a>

  <header class="portal-header">
    <a class="portal-brand" href="/" aria-label="DMGN home">
      <span class="portal-mark" aria-hidden="true">D</span>

      <span>
        <strong>DMGN</strong>
        <small>Learning &amp; Network</small>
      </span>
    </a>

    <nav aria-label="Account navigation">
      <a href="/ai-academy/">AI Academy</a>
      <a href="/login/">Sign in</a>
    </nav>
  </header>

  <main class="portal-main" id="main">
    ${body}
  </main>

  <footer class="portal-footer">
    <span>${SITE_NAME}</span>
    <a href="mailto:${EMAIL}">Contact DMGN</a>
  </footer>

</body>
</html>`;
}

// =========================================================
// 4. REUSABLE PORTAL COMPONENTS
// =========================================================

const notice = `
<aside class="portal-notice" role="note">
  <strong>Account security</strong>
  <span>
    Only submit your credentials through DMGN's official
    same-origin authentication service. Never reuse passwords
    from other services.
  </span>
</aside>`;

function statusMessage() {
  return `
  <p
    class="portal-status"
    data-form-status
    role="status"
    aria-live="polite"
  ></p>`;
}

function formField({
  id,
  label,
  name,
  type = "text",
  autocomplete,
  required = true,
  minlength,
  maxlength,
  help,
  inputmode
}) {
  const attributes = [
    `id="${escapeHtml(id)}"`,
    `name="${escapeHtml(name)}"`,
    `type="${escapeHtml(type)}"`,
    autocomplete ? `autocomplete="${escapeHtml(autocomplete)}"` : "",
    required ? "required" : "",
    minlength ? `minlength="${minlength}"` : "",
    maxlength ? `maxlength="${maxlength}"` : "",
    inputmode ? `inputmode="${escapeHtml(inputmode)}"` : ""
  ].filter(Boolean).join(" ");

  return `
  <div class="portal-field">
    <label for="${escapeHtml(id)}">${escapeHtml(label)}</label>
    <input ${attributes}>
    ${help ? `<small>${escapeHtml(help)}</small>` : ""}
  </div>`;
}

function authForm({
  endpoint,
  button,
  fields,
  loginRole
}) {
  const roleAttribute = loginRole
    ? ` data-login-role="${escapeHtml(loginRole)}"`
    : "";

  return `
  <form
    class="portal-form"
    data-auth-form
    data-endpoint="${escapeHtml(endpoint)}"${roleAttribute}
  >
    ${fields}
    <button class="btn btn--primary" type="submit">
      ${escapeHtml(button)}
    </button>
    ${statusMessage()}
  </form>`;
}

function authSection({
  eyebrow,
  title,
  description,
  content,
  className = ""
}) {
  return `
  <section
    class="portal-card portal-auth ${className}"
    aria-labelledby="page-title"
  >
    <p class="portal-eyebrow">${escapeHtml(eyebrow)}</p>

    <h1 id="page-title">${escapeHtml(title)}</h1>

    <p class="portal-lede">${escapeHtml(description)}</p>

    ${content}
  </section>`;
}

// =========================================================
// 5. PORTAL PAGE GENERATOR
// =========================================================

function routeFile(
  route,
  title,
  description,
  body,
  scripts = ""
) {
  const safeRoute = validateRoute(route);

  const directory = path.join(PUBLIC, safeRoute);
  const output = path.join(directory, "index.html");

  fs.mkdirSync(directory, {
    recursive: true
  });

  const html = portalDocument({
    title,
    description,
    body,
    scripts
  });

  writeFileSafe(output, html);

  console.log(`  Generated /${safeRoute}/`);

  return output;
}

// =========================================================
// 6. LOGIN PAGE
// =========================================================

function buildLogin() {
  const fields = [
    formField({
      id: "login-email",
      label: "Email address",
      name: "email",
      type: "email",
      autocomplete: "username",
      maxlength: 254
    }),

    formField({
      id: "login-password",
      label: "Password",
      name: "password",
      type: "password",
      autocomplete: "current-password",
      maxlength: 256
    })
  ].join("\n");

  const form = authForm({
    endpoint: "/api/auth/login",
    button: "Sign in",
    fields
  });

  const body = authSection({
    eyebrow: "Welcome back",
    title: "Sign in to DMGN",
    description: "Access your learning space with your registered account.",
    content: `
      ${notice}
      ${form}

      <p class="portal-switch">
        Need an account?
        <a href="/signup/">Create one</a>.
      </p>

      <a class="portal-back" href="/ai-academy/">
        ← Back to AI Academy
      </a>
    `
  });

  return routeFile(
    "login",
    "Sign in",
    "Sign in to DMGN learning services.",
    body
  );
}

// =========================================================
// 7. SIGNUP PAGE
// =========================================================

function buildSignup() {
  const fields = [
    formField({
      id: "signup-name",
      label: "Full name",
      name: "name",
      autocomplete: "name",
      minlength: 2,
      maxlength: 100
    }),

    formField({
      id: "signup-email",
      label: "Email address",
      name: "email",
      type: "email",
      autocomplete: "email",
      maxlength: 254
    }),

    formField({
      id: "signup-password",
      label: "Create password",
      name: "password",
      type: "password",
      autocomplete: "new-password",
      minlength: 12,
      maxlength: 256,
      help: "Use at least 12 characters."
    })
  ].join("\n");

  const form = authForm({
    endpoint: "/api/auth/signup",
    button: "Request student account",
    fields
  });

  const body = authSection({
    eyebrow: "Get started",
    title: "Create your DMGN account",
    description: "Request access to the DMGN learning platform.",
    content: `
      ${notice}

      <p class="portal-notice">
        Student registrations require administrator approval
        before account activation.
      </p>

      ${form}

      <p class="portal-switch">
        Already registered?
        <a href="/login/">Sign in</a>.
      </p>
    `
  });

  return routeFile(
    "signup",
    "Create account",
    "Create a DMGN learning account.",
    body
  );
}

// =========================================================
// 8. STUDENT PORTAL
// =========================================================

function buildStudent() {
  const body = `
  <section
    class="portal-intro"
    data-auth-required
    data-required-role="student"
    hidden
  >
    <p class="portal-eyebrow">DMGN AI Academy</p>

    <h1>
      Welcome,
      <span data-user-name>student</span>.
    </h1>

    <p class="portal-lede">
      Your account is active.
      Course content and progress tracking will appear
      when those services are connected.
    </p>

    <div class="portal-card">
      <h2>Learning dashboard</h2>
      <p>
        Your course modules, learning activities and progress
        will be displayed here when available.
      </p>
      <span class="portal-status">
        Learning features are not yet connected.
      </span>
    </div>

    <button
      class="btn btn--ghost"
      type="button"
      data-logout
    >
      Sign out
    </button>
  </section>`;

  return routeFile(
    "student",
    "Student portal",
    "DMGN student learning portal.",
    body
  );
}

// =========================================================
// 9. ADMIN PORTAL
// =========================================================

function buildAdmin() {
  const body = `
  <section
    class="portal-intro"
    data-auth-required
    data-required-role="admin"
    hidden
  >
    <p class="portal-eyebrow">DMGN AI Academy</p>

    <h1>Administration</h1>

    <p class="portal-lede">
      Signed in as
      <span data-user-name>administrator</span>.
    </p>

    <div class="portal-card">
      <h2>Administration workspace</h2>

      <p>
        Student management, enrolment approvals,
        course publishing and reporting will be connected
        in a future release.
      </p>

      <span class="portal-status">
        Administration tools are not yet connected.
      </span>
    </div>

    <button
      class="btn btn--ghost"
      type="button"
      data-logout
    >
      Sign out
    </button>
  </section>`;

  return routeFile(
    "admin",
    "Admin",
    "DMGN administrator portal.",
    body
  );
}

// =========================================================
// 10. ADMINISTRATOR LOGIN
// =========================================================

function buildAdminLogin() {
  const fields = [
    formField({
      id: "admin-email",
      label: "Administrator email address",
      name: "email",
      type: "email",
      autocomplete: "username",
      maxlength: 254
    }),

    formField({
      id: "admin-password",
      label: "Password",
      name: "password",
      type: "password",
      autocomplete: "current-password",
      maxlength: 256
    })
  ].join("\n");

  const form = authForm({
    endpoint: "/api/auth/login",
    button: "Administrator sign in",
    fields,
    loginRole: "admin"
  });

  const body = authSection({
    eyebrow: "DMGN AI Academy",
    title: "Administrator sign in",
    description: "Sign in using your authorized administrator account.",
    content: `
      ${notice}
      ${form}

      <a class="portal-back" href="/">
        ← DMGN home
      </a>
    `
  });

  return routeFile(
    "admin-login",
    "Administrator sign in",
    "Sign in to the DMGN administration portal.",
    body
  );
}

// =========================================================
// 11. BUILD VALIDATION
// =========================================================

function validateAssets() {
  const assets = [
    ASSETS.mainCss,
    ASSETS.portalCss,
    ASSETS.portalJs
  ];

  for (const asset of assets) {
    const file = path.join(PUBLIC, asset.replace(/^\//, ""));

    if (!fs.existsSync(file)) {
      console.warn(`Warning: Missing portal asset ${asset}`);
    }
  }
}

function validateOutput(files) {
  for (const file of files) {
    if (!fs.existsSync(file)) {
      throw new Error(`Portal output missing: ${file}`);
    }

    if (fs.statSync(file).size === 0) {
      throw new Error(`Portal output is empty: ${file}`);
    }
  }
}

// =========================================================
// 12. MAIN PORTAL BUILD
// =========================================================

function main() {
  console.log("\n======================================");
  console.log(" DMGN PORTAL BUILD");
  console.log("======================================\n");

  fs.mkdirSync(PUBLIC, {
    recursive: true
  });

  const generated = [
    buildLogin(),
    buildSignup(),
    buildStudent(),
    buildAdmin(),
    buildAdminLogin()
  ];

  validateAssets();
  validateOutput(generated);

  console.log("\n--------------------------------------");
  console.log("DMGN portal pages generated:");
  console.log("--------------------------------------");

  console.log("Login:             /login/");
  console.log("Signup:            /signup/");
  console.log("Student portal:    /student/");
  console.log("Admin portal:      /admin/");
  console.log("Admin login:       /admin-login/");

  console.log("--------------------------------------");
  console.log(`Total pages: ${generated.length}`);
  console.log("Portal build completed.");
  console.log("--------------------------------------\n");
}

try {
  main();
} catch (error) {
  console.error("\nDMGN PORTAL BUILD FAILED");
  console.error(error.stack || error.message);
  process.exitCode = 1;
}
