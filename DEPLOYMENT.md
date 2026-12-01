DMGN — Cloudflare Pages Deployment Guide

Website: https://www.deenimaiyaki.com.ng
Apex domain: "deenimaiyaki.com.ng"
GitHub repository: "deenimaiyaki/DMGN-static"
Cloudflare Pages project: "dmgn"
Production branch: "main"
Build output: "public/"

«Deployment approval: This document describes the deployment process. It does not authorize deployment, DNS changes, or modifications to the live website. Obtain explicit DMGN approval before performing any of those actions.»

---

1. Architecture

Browser
   |
   v
Cloudflare Pages CDN
   |
   v
Static HTML / CSS / JavaScript / images

DMGN is intended to remain a static website.

There is no server-side application runtime:

- No Cloudflare Worker
- No Pages Functions
- No API routes
- No Node.js server
- No database
- No custom backend

The build script runs during deployment to prepare static files. It does not run for individual visitor requests.

Project structure

DMGN-static/
├── src/
│   ├── layout.html
│   └── pages/
├── public/
│   ├── assets/
│   │   ├── css/
│   │   ├── js/
│   │   ├── fonts/
│   │   └── img/
│   ├── _headers
│   └── _redirects
├── scripts/
│   ├── build.js
│   ├── build-images.sh
│   └── audit.js
├── package.json
└── wrangler.toml

"src/" is the authoring source. "public/" is the generated deployment directory. Do not treat manually edited generated files as permanent source changes.

2. Build command

npm run build

This runs:

node scripts/build.js

Requirements:

- Node.js 18 or later.
- The build script should not require production runtime dependencies.
- Image optimization is a separate local task.

Run image optimization only when source imagery changes:

npm run build:images

The image script requires macOS "sips" and "cwebp", so it is not part of the Cloudflare deployment build.

3. Cloudflare Pages output

Set the build output directory to:

public

The Cloudflare dashboard and "wrangler.toml" must agree on the project configuration.

The repository's Wrangler configuration identifies the Pages project and its output directory. Confirm those values against the actual Cloudflare project before deployment.

4. Environment variables

The static website should not require application secrets or backend credentials.

The following variables are not part of the intended static deployment:

Variable| Intended status
"RESEND_API_KEY"| Not used by the static mailto form
"ENQUIRY_TO"| Recipient is defined in the contact page
"ENQUIRY_FROM"| Visitor's own mail client sends the message
"MAIL_ENDPOINT"| No server-side mail endpoint
"CLOUDFLARE_API_TOKEN"| Not required for Pages Git integration

Do not add credentials to the public website or commit secrets to GitHub.

Before deleting existing Cloudflare variables, inspect their use and confirm they are not required by another workflow. Remove obsolete variables only after that check.

A source review can check for possible exposed credentials:

grep -riE "api[_-]?key|secret|token" public/

Review matches manually; not every occurrence of the words "key", "secret", or "token" is a credential.

5. Cloudflare Pages setup

The intended deployment route is Cloudflare Pages Git integration.

1. Open Cloudflare Dashboard.
2. Go to Workers & Pages.
3. Choose the option to continue to Cloudflare Pages.
4. Select Connect to Git or Import an existing Git repository.
5. Connect the GitHub account that owns the repository.
6. Select "deenimaiyaki/DMGN-static".
7. Configure the project:

Setting| Value
Project name| "dmgn"
Production branch| "main"
Framework preset| None
Build command| "npm run build"
Build output directory| "public"
Root directory| "/"

8. Save the configuration.
9. Review the build logs and deployment result.
10. Test the generated "dmgn.pages.dev" address before considering custom-domain changes.

Cloudflare Pages Git integration can create preview deployments for non-production branches. Use a preview branch to test changes without intentionally changing the production branch.

Important: Cloudflare's product setup screens can change. Confirm that the project is actually a Pages project and not a Workers Build project before proceeding.

6. Domain and DNS

The correct DMGN domain is:

- Canonical website: "www.deenimaiyaki.com.ng"
- Apex domain: "deenimaiyaki.com.ng"

Do not use the old ".name.ng" domain in new canonical URLs, sitemap entries, redirects, or deployment instructions.

Before changing DNS

Inventory the existing DNS zone and preserve a copy of the current records.

Do not delete or overwrite email-related records.

Record| Purpose| Action
A / AAAA for old website host| Website| Review before changing
CNAME for "www"| Website| Review before changing
MX| Email delivery| Preserve
SPF TXT| Email authentication| Preserve
DKIM records| Email authentication| Preserve
DMARC TXT| Email authentication| Preserve
Mail/autodiscover records| Email services| Preserve
Domain verification TXT| Third-party verification| Preserve

Only change website records after confirming the Pages custom domain is ready.

Intended Pages DNS targets

When Cloudflare Pages requests or confirms the records for the custom domains, the expected targets are:

Type| Name| Target
CNAME| "www"| "dmgn.pages.dev"
CNAME| "@"| "dmgn.pages.dev"

Cloudflare may flatten the apex CNAME. Follow the actual Pages custom-domain instructions in the dashboard.

Do not delete old website records until the new configuration resolves and the Pages site has been tested.

After any approved DNS change, verify that email still works. Do not change MX, SPF, DKIM, or DMARC records as part of a website migration.

No DNS changes are authorized by this document.

7. SSL/TLS and security headers

Recommended Cloudflare settings:

- SSL/TLS encryption mode: Full (strict), where the origin configuration supports it.
- Always Use HTTPS: On.
- Minimum TLS version: TLS 1.2.

Review the HSTS policy in "public/_headers".

A policy containing:

includeSubDomains; preload

should only be enabled when every relevant subdomain is HTTPS-capable and the domain owner has deliberately chosen the preload commitment.

Do not enable HSTS preload casually. A mistake can make subdomains inaccessible to visitors using browsers that enforce the policy.

Review the Content Security Policy whenever inline scripts, inline styles, third-party resources, or new integrations are introduced.

8. Redirects and canonical URLs

The generated "public/_redirects" file is the deployment source for Pages redirects.

The build script and committed generated file must be compared after every relevant build. Do not assume that a manually inspected copy of "public/_redirects" is identical to the version generated by "npm run build".

Before release:

- Verify every legacy article URL.
- Verify retired WordPress routes.
- Confirm exact paths appear before wildcard rules where necessary.
- Confirm there are no redirect loops.
- Confirm all redirect destinations use the ".com.ng" domain where an absolute URL is required.
- Test the final rules using "wrangler pages dev".

Canonical host

The preferred canonical host is:

https://www.deenimaiyaki.com.ng

If DMGN chooses to redirect the apex domain to "www", configure and test a Cloudflare Redirect Rule that redirects:

deenimaiyaki.com.ng

to:

www.deenimaiyaki.com.ng

Preserve the original path and query string. Test both HTTP and HTTPS behavior and confirm there is no redirect loop.

9. Caching

Use the cache policy defined in "public/_headers".

Recommended principles:

Asset| Cache approach
Fonts| Long-lived cache when filenames are stable
Images| Moderate cache duration
CSS| Shorter cache duration unless filenames are versioned
JavaScript| Shorter cache duration unless filenames are versioned
HTML| Avoid unnecessarily long caching
Sitemap| Short cache duration

CSS and JavaScript filenames are not necessarily fingerprinted. Do not give them a one-year immutable cache policy unless filenames change whenever their contents change.

After a deployment that changes CSS or JavaScript, use the configured cache expiry or an approved targeted purge if necessary.

10. Contact form

The intended contact form is client-side and uses "mailto:".

The form does not submit an enquiry to a DMGN server.

The expected behavior is:

1. The visitor completes the form.
2. Client-side JavaScript validates the fields.
3. The browser opens the visitor's configured email application with the message prepared.
4. The visitor reviews and sends the email.

The recipient currently used in the contact page is:

contactdmgn@gmail.com

Limitations

- Delivery is not guaranteed.
- The visitor must have a working mail application or browser mail handler.
- The visitor must press Send.
- There is no server-side enquiry record.
- The email address is visible in the page source.

These limitations are inherent to the mailto approach.

Do not describe the form as a server-submitted enquiry system or claim that messages are automatically stored in an admin dashboard.

If reliable form delivery or enquiry logging is required later, DMGN must explicitly approve an external form provider or a change to the static-only architecture.

11. Build and audit

Run the following locally before approving a production release:

npm run build
npm run serve
npm run dev
npm run audit -- http://localhost:8788 ./shots

The audit should check:

- Browser console errors
- Failed network requests
- Internal links
- Page titles and descriptions
- Canonical URLs
- Heading structure
- Image alternative text and dimensions
- Form labels
- Accessible link names
- JSON-LD validity
- Responsive layout and horizontal overflow

Do not claim that all routes pass until the current source has been built and the audit has completed successfully.

RSS feed verification

The Insights page may link to an RSS feed. Confirm that the build script actually generates the linked feed and that the resulting file exists in "public/".

A link to "/insights/feed.xml" is not proof that the feed is generated. If the build does not create that file, either implement feed generation and test it or remove/update the stale link with DMGN approval.

Generated redirects verification

After running the build, inspect the generated redirect file:

cat public/_redirects

Test the generated rules with the local Pages preview. Do not publish a claimed redirect-rule count unless it has been measured from the actual generated file and accepted by the Pages parser.

12. Rollback

Application rollback

Cloudflare Pages provides deployment history. Use the dashboard to select a known-good deployment and follow the available rollback procedure.

DNS rollback

Restore the website DNS records saved before an approved DNS change.

Do not modify mail-related DNS records during rollback unless a separate, verified email migration requires it.

The previous hosting provider should remain untouched until DMGN has confirmed the new site is working and approved any retirement of the old hosting arrangement.

13. Future deployment workflow

For a normal source update:

npm run build
npm run dev
npm run audit -- http://localhost:8788 ./shots
git status
git diff
git add .
git commit -m "Describe the DMGN website update"
git push origin main

A push to "main" may trigger a production deployment if automatic Pages Git deployments are enabled.

Use a non-production branch for preview testing when possible.

Do not push unreviewed changes to "main" if that would trigger a production deployment before DMGN approval.

---

Production approval checklist

- [ ] Correct repository selected: "deenimaiyaki/DMGN-static"
- [ ] Cloudflare project is Pages, not an unintended Workers Build
- [ ] Project name and Wrangler configuration checked
- [ ] Production branch confirmed as "main"
- [ ] Build command and output directory confirmed
- [ ] "npm run build" completes successfully
- [ ] Generated HTML and assets reviewed
- [ ] RSS feed existence verified
- [ ] Generated redirects inspected and tested
- [ ] Security headers reviewed
- [ ] Canonical URLs use "https://www.deenimaiyaki.com.ng"
- [ ] All relevant routes tested on the Pages preview URL
- [ ] Contact form behavior tested and its limitations understood
- [ ] Existing email DNS records preserved
- [ ] Custom domains tested before any website DNS migration
- [ ] DMGN approves production deployment
- [ ] DMGN separately approves any DNS changes

Content and brand approval

Preserve the existing DMGN website content, design, imagery, and approved brand claims.

Do not invent:

- Client names
- Testimonials
- Client logos
- Statistics
- Performance results
- Team biographies
- Social profile URLs

Resolve outstanding content questions with DMGN before publishing changes.

Final deployment rule: No production deployment, DNS modification, or retirement of the old website without explicit DMGN approval.