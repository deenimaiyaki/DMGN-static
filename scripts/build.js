
"use strict";

const fs = require("fs");
const path = require("path");

// =========================================================
// 1. PROJECT CONFIGURATION
// =========================================================

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src");
const OUT = path.join(ROOT, "public");
const PAGES_DIR = path.join(SRC, "pages");

const ORIGIN = "https://www.deenimaiyaki.com.ng";

const SITE_NAME = "DMGN — Creative Agency";
const LANGUAGE = "en-NG";

// Do not clean the public directory automatically.
// Existing public assets must be preserved.

const NAV = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work/" },
  { label: "Services", href: "/services/" },
  { label: "AI Academy", href: "/ai-academy/" },
  { label: "About", href: "/about/" },
  { label: "Insights", href: "/insights/" },
  { label: "Contact", href: "/contact/" }
];

// =========================================================
// 2. CONTENT: INSIGHTS ARTICLES
// =========================================================

const POSTS = [
  {
    slug: "opay-shutdown-rumour",
    dir: "insights/opay-shutdown-rumour",
    title: "OPay debunks viral shutdown rumour: ‘We're going nowhere’",
    description: "Fintech OPay dismissed a viral post claiming it would suspend operations from 1 September 2026. What the episode says about misinformation and brand trust.",
    pillar: "Business & Strategy",
    date: "2026-08-31",
    readable: "31 August 2026",
    image: "insight-opay",
    alt: "OPay shutdown rumour key visual.",
    legacy: "/2026/08/31/opay-debunks-viral-shutdown-rumour-assures-customers-were-going-nowhere/"
  },
  {
    slug: "founder-message",
    dir: "insights/founder-message",
    title: "A message from our founder",
    description: "Zahradeen Aliyu Maiyaki on why DMGN exists — empowerment, innovation and community — and where the network is heading.",
    pillar: "DMGN Insights",
    date: "2026-08-24",
    readable: "24 August 2026",
    image: "consultation",
    alt: "DMGN consultation session.",
    legacy: "/2026/08/24/%E2%9C%8D%EF%B8%8F-a-message-from-our-founderby-zahradeen-aliyu-maiyaki/"
  },
  {
    slug: "one-network-one-vision",
    dir: "insights/one-network-one-vision",
    title: "One network. One vision. One global family.",
    description: "The values behind Deeni Maiyaki Global Network and the humanitarian commitments we hold ourselves to.",
    pillar: "DMGN Insights",
    date: "2026-08-22",
    readable: "22 August 2026",
    image: "mural-minna",
    alt: "DMGN community mural in Minna.",
    legacy: "/2026/08/22/dmgn-family/"
  },
  {
    slug: "sweatcoin-dmgn-lifestyle",
    dir: "insights/sweatcoin-dmgn-lifestyle",
    title: "Sweatcoin + DMGN Lifestyle",
    description: "How step tracking connects with travel, creative work and community projects across DMGN.",
    pillar: "Technology & Digital",
    date: "2026-08-25",
    readable: "25 August 2026",
    image: "insight-social",
    alt: "Connected social network illustration.",
    legacy: "/2026/08/25/sweatcoin-dmgn-lifestyle/"
  },
  {
    slug: "walk-more-earn-more",
    dir: "insights/walk-more-earn-more",
    title: "Walk more, earn more with Sweatcoin",
    description: "A short explainer on Sweatcoin — how step tracking works and why DMGN shares it.",
    pillar: "Technology & Digital",
    date: "2026-08-25",
    readable: "25 August 2026",
    image: "editorial-illustration",
    alt: "Editorial illustration of a team reviewing charts.",
    legacy: "/2026/08/25/walk-more-earn-more-with-sweatcoin/"
  }
];

// =========================================================
// 3. CONTENT: WEBSITE PAGES
// =========================================================

const PAGES = [
  {
    file: "home.html",
    dir: "",
    title: "DMGN — Creative Agency | We Create Brands That Move People",
    description: "DMGN is a creative agency helping ambitious brands turn ideas into distinctive identities, digital experiences, content and campaigns.",
    schema: ["organization", "website"]
  },
  {
    file: "work.html",
    dir: "work",
    title: "Work — Selected projects | DMGN Creative Agency",
    description: "Selected DMGN work across brand identity, campaigns, community murals and creative production.",
    schema: ["breadcrumb"]
  },
  {
    file: "services.html",
    dir: "services",
    title: "Services — Creative capabilities | DMGN",
    description: "Creative strategy, branding, digital experiences, content, campaigns and production.",
    schema: ["breadcrumb", "services"]
  },
  {
    file: "about.html",
    dir: "about",
    title: "About — A creative agency built around ideas | DMGN",
    description: "Learn about DMGN's story, process and creative approach.",
    schema: ["breadcrumb"]
  },
  {
    file: "ai-academy.html",
    dir: "ai-academy",
    title: "DMGN AI Academy — Practical AI Training Nigeria 2026/2027",
    description: "A six-week practical Artificial Intelligence certificate programme for students, teachers, researchers, entrepreneurs and communities.",
    schema: ["breadcrumb", "course"]
  },
  {
    file: "insights.html",
    dir: "insights",
    title: "Insights — Brand, technology, marketing and strategy | DMGN",
    description: "Writing from DMGN on brand and design, technology, marketing and strategy.",
    schema: ["breadcrumb"]
  },
  {
    file: "contact.html",
    dir: "contact",
    title: "Start a Project — Project enquiry | DMGN",
    description: "Tell DMGN about your brand, challenge and timeline.",
    schema: ["breadcrumb", "contact"],
    scripts: [
      '<script src="/assets/js/contact-form.js" defer></script>'
    ]
  },
  {
    file: "ventures.html",
    dir: "ventures",
    title: "DMGN Ventures — Connect, Travel and Creative Hub",
    description: "DMGN Connect, DMGN Travel and DMGN Creative Hub.",
    schema: ["breadcrumb"]
  },
  {
    file: "thank-you.html",
    dir: "contact/thank-you",
    crumb: "Thank you",
    title: "Thank you — enquiry received | DMGN",
    description: "Your project enquiry has reached DMGN.",
    noindex: true,
    schema: []
  },
  {
    file: "404.html",
    dir: null,
    out: "404.html",
    title: "Page not found | DMGN",
    description: "The page you're looking for doesn't exist or has moved.",
    noindex: true,
    schema: []
  }
];

// =========================================================
// 4. ORGANIZATION STRUCTURED DATA
// =========================================================

const ORG = {
  "@type": "Organization",
  "@id": `${ORIGIN}/#organization`,
  name: "Deeni Maiyaki Global Network",
  alternateName: "DMGN",
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/assets/img/dmgn-logo-256.webp`,
  email: "contactdmgn@gmail.com",
  telephone: "+234-906-762-8213",
  address: {
    "@type": "PostalAddress",
    streetAddress: "ZB 76 Aliyu Maiyaki Street, Fadukpe",
    addressLocality: "Minna",
    addressRegion: "Niger State",
    addressCountry: "NG"
  },
  founder: {
    "@type": "Person",
    name: "Zahradeen Aliyu Maiyaki"
  }
};

// =========================================================
// 5. BUILD VALIDATION
// =========================================================

function validateConfiguration() {
  const origin = new URL(ORIGIN);

  if (origin.protocol !== "https:") {
    throw new Error("ORIGIN must use HTTPS.");
  }

  if (origin.pathname !== "/") {
    throw new Error("ORIGIN must not contain a page path.");
  }

  if (!fs.existsSync(SRC)) {
    throw new Error(`Source directory not found: ${SRC}`);
  }

  if (!fs.existsSync(PAGES_DIR)) {
    throw new Error(`Pages directory not found: ${PAGES_DIR}`);
  }

  if (!fs.existsSync(path.join(SRC, "layout.html"))) {
    throw new Error("Missing src/layout.html");
  }

  for (const page of PAGES) {
    const file = path.join(PAGES_DIR, page.file);

    if (!fs.existsSync(file)) {
      throw new Error(`Missing page source: ${file}`);
    }
  }

  for (const post of POSTS) {
    const file = path.join(PAGES_DIR, "insights", `${post.slug}.html`);

    if (!fs.existsSync(file)) {
      throw new Error(`Missing article source: ${file}`);
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date)) {
      throw new Error(`Invalid publication date: ${post.slug}`);
    }
  }

  const dirs = new Set();

  for (const page of PAGES) {
    if (page.dir === null || page.dir === "") continue;

    if (dirs.has(page.dir)) {
      throw new Error(`Duplicate page route: ${page.dir}`);
    }

    dirs.add(page.dir);
  }

  for (const post of POSTS) {
    if (dirs.has(post.dir)) {
      throw new Error(`Duplicate article route: ${post.dir}`);
    }

    dirs.add(post.dir);
  }
}

// =========================================================
// 6. SHARED HELPERS
// =========================================================

const titleCase = value =>
  String(value || "").replace(
    /(^|-)([a-z])/g,
    (_, separator, character) =>
      (separator ? " " : "") + character.toUpperCase()
  );

const esc = value =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const xmlEsc = value =>
  esc(value).replace(/'/g, "&apos;");

function pageUrl(dir) {
  if (!dir) return `${ORIGIN}/`;
  return `${ORIGIN}/${dir.replace(/^\/+|\/+$/g, "")}/`;
}

function safeJson(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

function navHtml(current) {
  return NAV.map(item => {
    const active = item.href === current
      ? ' aria-current="page"'
      : "";

    return `<li><a href="${item.href}"${active}>${item.label}</a></li>`;
  }).join("\n");
}

// =========================================================
// 7. STRUCTURED DATA GENERATOR
// =========================================================

function buildSchema(page, url) {
  const graph = [];
  const types = page.schema || [];

  if (types.includes("organization")) {
    graph.push(ORG);
  }

  if (types.includes("website")) {
    graph.push({
      "@type": "WebSite",
      "@id": `${ORIGIN}/#website`,
      url: `${ORIGIN}/`,
      name: SITE_NAME,
      publisher: {
        "@id": `${ORIGIN}/#organization`
      },
      inLanguage: LANGUAGE
    });
  }

  if (types.includes("breadcrumb")) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${ORIGIN}/`
        },
        {
          "@type": "ListItem",
          position: 2,
          name: page.crumb || titleCase(page.dir),
          item: url
        }
      ]
    });
  }

  if (types.includes("course")) {
    graph.push({
      "@type": "Course",
      name: "DMGN AI Academy 2026/2027",
      description: "Six-week practical Artificial Intelligence certificate programme.",
      provider: {
        "@id": `${ORIGIN}/#organization`
      },
      educationalLevel: "Beginner to intermediate",
      inLanguage: LANGUAGE,
      timeRequired: "P6W"
    });
  }

  if (types.includes("services")) {
    [
      "Creative Strategy",
      "Branding & Identity",
      "Digital Experiences",
      "Content & Media",
      "Campaigns & Marketing",
      "Creative Production"
    ].forEach(name => {
      graph.push({
        "@type": "Service",
        name,
        provider: {
          "@id": `${ORIGIN}/#organization`
        },
        areaServed: "Worldwide"
      });
    });
  }

  if (types.includes("contact")) {
    graph.push({
      "@type": "ContactPage",
      url,
      name: "Start a Project",
      about: {
        "@id": `${ORIGIN}/#organization`
      }
    });
  }

  if (types.includes("article")) {
    graph.push({
      "@type": "Article",
      headline: page.articleTitle,
      description: page.description,
      datePublished: page.date,
      dateModified: page.date,
      image: `${ORIGIN}/assets/img/${page.image}-1024.webp`,
      author: {
        "@id": `${ORIGIN}/#organization`
      },
      publisher: {
        "@id": `${ORIGIN}/#organization`
      },
      mainEntityOfPage: url,
      articleSection: page.pillar,
      inLanguage: LANGUAGE
    });
  }

  return safeJson({
    "@context": "https://schema.org",
    "@graph": graph
  });
}

// =========================================================
// 8. PAGE RENDERER
// =========================================================

const LAYOUT = fs.readFileSync(
  path.join(SRC, "layout.html"),
  "utf8"
);

function render(page, body) {
  const href = page.dir === null
    ? "/404.html"
    : pageUrl(page.dir).replace(ORIGIN, "");

  const canonical = `${ORIGIN}${href}`;

  let html = LAYOUT
    .replace(/\{\{title\}\}/g, esc(page.title))
    .replace(/\{\{description\}\}/g, esc(page.description))
    .replace(/\{\{canonical\}\}/g, canonical)
    .replace(/\{\{origin\}\}/g, ORIGIN)
    .replace(/\{\{ogType\}\}/g, page.ogType || "website")
    .replace(/\{\{schema\}\}/g, buildSchema(page, canonical))
    .replace(/\{\{navLinks\}\}/g, navHtml(href))
    .replace(/\{\{navLinksMobile\}\}/g, navHtml(href))
    .replace(/\{\{year\}\}/g, String(new Date().getFullYear()))
    .replace(/\{\{pageScripts\}\}/g, (page.scripts || []).join("\n"))
    .replace(/\{\{body\}\}/g, () => body);

  if (page.noindex) {
    const robotsTag = '<meta name="robots" content="noindex,follow">';

    if (/<meta\s+name=["']robots["']/i.test(html)) {
      html = html.replace(
        /<meta\s+name=["']robots["'][^>]*>/i,
        robotsTag
      );
    } else {
      html = html.replace(
        /<\/head>/i,
        `  ${robotsTag}\n</head>`
      );
    }
  }

  return html;
}

// =========================================================
// 9. SAFE OUTPUT WRITER
// =========================================================

function write(rel, contents) {
  const target = path.resolve(OUT, rel);
  const relative = path.relative(OUT, target);

  if (
    relative.startsWith("..") ||
    path.isAbsolute(relative)
  ) {
    throw new Error(`Unsafe output path: ${rel}`);
  }

  fs.mkdirSync(path.dirname(target), {
    recursive: true
  });

  fs.writeFileSync(target, contents, "utf8");

  return target;
}

// =========================================================
// 10. BUILD WEBSITE PAGES
// =========================================================

function buildPages() {
  const written = [];

  for (const page of PAGES) {
    const source = path.join(PAGES_DIR, page.file);
    const body = fs.readFileSync(source, "utf8");

    const output = page.out ||
      (page.dir ? path.join(page.dir, "index.html") : "index.html");

    write(output, render(page, body));
    written.push(output);
  }

  return written;
}

// =========================================================
// 11. BUILD INSIGHTS ARTICLES
// =========================================================

function buildPosts() {
  const written = [];

  for (const post of POSTS) {
    const source = path.join(
      PAGES_DIR,
      "insights",
      `${post.slug}.html`
    );

    const body = fs.readFileSync(source, "utf8");

    const page = {
      dir: post.dir,
      title: `${post.title} | DMGN Insights`,
      articleTitle: post.title,
      description: post.description,
      ogType: "article",
      date: post.date,
      image: post.image,
      pillar: post.pillar,
      schema: ["article"]
    };

    const output = path.join(post.dir, "index.html");

    write(output, render(page, body));
    written.push(output);
  }

  return written;
}

// =========================================================
// 12. XML SITEMAP
// =========================================================

function buildSitemap() {
  const urls = [
    ...PAGES
      .filter(page => !page.noindex)
      .map(page => ({
        loc: pageUrl(page.dir),
        lastmod: null,
        priority: page.dir ? "0.8" : "1.0"
      })),

    ...POSTS.map(post => ({
      loc: pageUrl(post.dir),
      lastmod: post.date,
      priority: "0.6"
    }))
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(item => {
      return [
        "  <url>",
        `    <loc>${xmlEsc(item.loc)}</loc>`,
        item.lastmod
          ? `    <lastmod>${item.lastmod}</lastmod>`
          : "",
        `    <priority>${item.priority}</priority>`,
        "  </url>"
      ].filter(Boolean).join("\n");
    }),
    "</urlset>",
    ""
  ].join("\n");

  write("sitemap.xml", xml);

  return urls.length;
}

// =========================================================
// 13. ROBOTS.TXT
// =========================================================

function buildRobots() {
  const content = [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    ""
  ].join("\n");

  write("robots.txt", content);
}

// =========================================================
// 14. CLOUDFLARE PAGES REDIRECTS
// =========================================================

function buildRedirects() {
  const rules = [];

  // Legacy WordPress article URLs.
  // Keep these exact rules before broad archive redirects.

  rules.push("# DMGN — Cloudflare Pages redirects");
  rules.push("# Generated automatically by scripts/build.js");
  rules.push("");

  rules.push("# Legacy article URLs");

  for (const post of POSTS) {
    const destination = `/${post.dir}/`;
    const legacy = post.legacy;

    rules.push(`${legacy}  ${destination}  301`);

    // Also handle the same URL without its trailing slash.
    if (legacy.endsWith("/")) {
      rules.push(
        `${legacy.slice(0, -1)}  ${destination}  301`
      );
    }
  }

  rules.push("");
  rules.push("# Canonical public routes");

  const routes = [
    ...PAGES
      .filter(page => page.dir && page.dir !== null)
      .map(page => page.dir),

    ...POSTS.map(post => post.dir)
  ];

  for (const route of [...new Set(routes)]) {
    rules.push(`/${route}  /${route}/  301`);
  }

  rules.push("");
  rules.push("# AI Academy canonical route");
  rules.push("/ai-academy  /ai-academy/  301");

  rules.push("");
  rules.push("# Legacy WordPress system endpoints");

  rules.push("/wp-login.php  /  301");
  rules.push("/wp-admin/*  /  301");
  rules.push("/wp-json/*  /insights/  301");
  rules.push("/xmlrpc.php  /  301");

  rules.push("");
  rules.push("# Legacy WordPress archives");

  rules.push("/testing/  /  301");
  rules.push("/category/*  /insights/  301");
  rules.push("/tag/*  /insights/  301");
  rules.push("/2026/*  /insights/  301");
  rules.push("/feed/  /insights/  301");
  rules.push("/comments/feed/  /insights/  301");

  rules.push("");
  rules.push("# End of DMGN redirects");
  rules.push("");

  write("_redirects", rules.join("\n"));
}

// =========================================================
// 15. BUILD OUTPUT VALIDATION
// =========================================================

function validateOutput(written) {
  const required = [
    "index.html",
    "404.html",
    "sitemap.xml",
    "robots.txt",
    "_redirects",
    "ai-academy/index.html",
    "insights/index.html"
  ];

  for (const file of required) {
    const target = path.join(OUT, file);

    if (!fs.existsSync(target)) {
      throw new Error(`Build output missing: public/${file}`);
    }

    if (fs.statSync(target).size === 0) {
      throw new Error(`Build output is empty: public/${file}`);
    }
  }

  for (const file of written) {
    const target = path.join(OUT, file);

    if (!fs.existsSync(target)) {
      throw new Error(`Generated page missing: ${file}`);
    }
  }
}

// =========================================================
// 16. MAIN BUILD PROCESS
// =========================================================

function main() {
  console.log("\n======================================");
  console.log(" DMGN WEBSITE BUILD");
  console.log("======================================\n");

  validateConfiguration();

  fs.mkdirSync(OUT, {
    recursive: true
  });

  const pages = buildPages();
  const posts = buildPosts();

  const sitemapCount = buildSitemap();

  buildRobots();
  buildRedirects();

  validateOutput([...pages, ...posts]);

  console.log("\nBuild completed successfully.");
  console.log("--------------------------------------");
  console.log(`Website pages:     ${pages.length}`);
  console.log(`Insight articles:  ${posts.length}`);
  console.log(`Sitemap URLs:      ${sitemapCount}`);
  console.log("Robots.txt:        Generated");
  console.log("Redirects:         Generated");
  console.log("--------------------------------------");
  console.log(`Output directory:  ${OUT}`);
  console.log(`Website:           ${ORIGIN}`);
  console.log("\nDMGN build is ready for local testing.\n");
}

try {
  main();
} catch (error) {
  console.error("\nDMGN BUILD FAILED");
  console.error(error.message);
  process.exitCode = 1;
}
