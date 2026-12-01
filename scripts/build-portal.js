const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const EMAIL = "contactdmgn@gmail.com";

function writeRoute(route, title, description, body) {
  const directory = path.join(PUBLIC, route);
  fs.mkdirSync(directory, { recursive: true });
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#09090b">
  <title>${title} | DMGN</title>
  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="stylesheet" href="/assets/css/main.css">
  <link rel="stylesheet" href="/assets/css/portal.css">
  <script src="/assets/js/portal.js" defer></script>
</head>
<body class="portal-page">
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="portal-header">
    <a class="portal-brand" href="/" aria-label="DMGN home"><span class="portal-mark" aria-hidden="true">D</span><span><strong>DMGN</strong><small>Learning &amp; Network</small></span></a>
    <nav aria-label="Account navigation"><a href="/ai-academy/">AI Academy</a><a href="/login/">Sign in</a></nav>
  </header>
  <main class="portal-main" id="main">${body}</main>
  <footer class="portal-footer"><span>Deeni Maiyaki Global Network</span><a href="mailto:${EMAIL}">Contact DMGN</a></footer>
</body>
</html>`;
  fs.writeFileSync(path.join(directory, "index.html"), html);
}

const banner = '<aside class="portal-notice" role="note"><strong>Preview only</strong><span>This interface is static. It does not create accounts, authenticate users, or store personal information.</span></aside>';

writeRoute("login", "Sign in", "Static sign-in preview for DMGN learning services.", `
  <section class="portal-card portal-auth" aria-labelledby="page-title">
    <p class="portal-eyebrow">Welcome back</p><h1 id="page-title">Sign in to DMGN</h1>
    <p class="portal-lede">Access to learning services will be available when account authentication is configured.</p>
    ${banner}
    <form class="portal-form" data-static-form>
      <label for="login-email">Email address</label><input id="login-email" name="email" type="email" autocomplete="username" required disabled>
      <label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" required disabled>
      <button class="btn btn--primary" type="submit" disabled>Sign-in unavailable in preview</button>
      <p class="portal-status" data-form-status role="status" aria-live="polite">No credentials are requested or saved in this preview.</p>
    </form>
    <p class="portal-switch">New to DMGN? <a href="/signup/">View the account registration preview</a>.</p>
    <a class="portal-back" href="/ai-academy/">← Back to AI Academy</a>
  </section>`);

writeRoute("signup", "Create an account", "Static registration preview for DMGN learning services.", `
  <section class="portal-card portal-auth" aria-labelledby="page-title">
    <p class="portal-eyebrow">Get started</p><h1 id="page-title">Create your DMGN account</h1>
    <p class="portal-lede">The account system is not connected yet. Use the AI Academy enquiry form to register interest.</p>
    ${banner}
    <form class="portal-form" data-static-form>
      <label for="signup-name">Full name</label><input id="signup-name" name="name" autocomplete="name" required disabled>
      <label for="signup-email">Email address</label><input id="signup-email" name="email" type="email" autocomplete="email" required disabled>
      <label for="signup-password">Create password</label><input id="signup-password" name="password" type="password" autocomplete="new-password" required disabled>
      <button class="btn btn--primary" type="submit" disabled>Registration unavailable in preview</button>
      <p class="portal-status" data-form-status role="status" aria-live="polite">This preview never collects or stores account information.</p>
    </form>
    <p class="portal-switch">Interested in the programme? <a href="/ai-academy/#register">Register your interest with DMGN AI Academy</a>.</p>
    <a class="portal-back" href="/login/">Already have an account? Sign-in preview</a>
  </section>`);

writeRoute("student", "Student portal", "Static student portal preview for DMGN AI Academy.", `
  <section class="portal-intro"><p class="portal-eyebrow">DMGN AI Academy</p><h1 id="page-title">Student portal</h1><p class="portal-lede">A preview of the learning space. No student accounts, courses, or progress data are connected.</p></section>
  ${banner}
  <section class="portal-grid" aria-label="Student portal preview">
    <article class="portal-card"><span class="portal-icon" aria-hidden="true">01</span><h2>Learning programme</h2><p>Explore the six-week programme outline and learning tracks.</p><a class="portal-link" href="/ai-academy/#curriculum">View the curriculum <span aria-hidden="true">→</span></a></article>
    <article class="portal-card"><span class="portal-icon" aria-hidden="true">02</span><h2>Registration</h2><p>Send DMGN an enquiry about available packages and programme details.</p><a class="portal-link" href="/ai-academy/#register">Register interest <span aria-hidden="true">→</span></a></article>
    <article class="portal-card"><span class="portal-icon" aria-hidden="true">03</span><h2>Account access</h2><p>Student sign-in will be enabled once secure authentication is configured.</p><a class="portal-link" href="/login/">Sign-in preview <span aria-hidden="true">→</span></a></article>
  </section>`);

writeRoute("admin", "Admin preview", "Static administration interface links for DMGN AI Academy.", `
  <section class="portal-intro"><p class="portal-eyebrow">DMGN AI Academy</p><h1 id="page-title">Administration preview</h1><p class="portal-lede">These pages are static design previews. There is no administrator authentication and no live participant data.</p></section>
  ${banner}
  <section class="portal-grid" aria-label="Administration preview pages">
    <article class="portal-card"><span class="portal-icon" aria-hidden="true">A</span><h2>Admin sign-in</h2><p>Credentials are disabled; the page does not authenticate anyone.</p><a class="portal-link" href="/admin/admin-login.html">Open sign-in preview <span aria-hidden="true">→</span></a></article>
    <article class="portal-card"><span class="portal-icon" aria-hidden="true">B</span><h2>Workspace overview</h2><p>Existing dashboard shell with empty data states and no connected records.</p><a class="portal-link" href="/admin/dashboard.html">Open dashboard preview <span aria-hidden="true">→</span></a></article>
    <article class="portal-card"><span class="portal-icon" aria-hidden="true">C</span><h2>Academy programme</h2><p>Review the public programme information and registration options.</p><a class="portal-link" href="/ai-academy/">Visit AI Academy <span aria-hidden="true">→</span></a></article>
  </section>`);

// Keep legacy links useful after every source build without editing hand-authored page content.
const replacements = [
  [/\b\/register\//g, "/signup/"],
  [/\b\/student\//g, "/student/"],
  [/\b\/login\//g, "/login/"],
  [/\b\/admin\//g, "/admin/"],
  [/\/ai-academy\/courses\//g, "/ai-academy/#curriculum"]
];
function repairHtml(directory) {
  if (!fs.existsSync(directory)) return;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) repairHtml(file);
    else if (entry.isFile() && entry.name.endsWith(".html")) {
      let html = fs.readFileSync(file, "utf8");
      for (const [pattern, replacement] of replacements) html = html.replace(pattern, replacement);
      fs.writeFileSync(file, html);
    }
  }
}
repairHtml(PUBLIC);
console.log("Built static DMGN account and portal preview routes.");
