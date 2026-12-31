const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const required = [
  "index.html",
  "styles.css",
  "script.js",
  "server.js",
  "favicon.ico",
  "favicon.png",
  "favicon-48.png",
  "apple-touch-icon.png",
  "og.jpg",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "404.html",
  "cursor-app.json",
  "images/logo.png",
  "images/logo-header.png",
  "images/logo-header.webp",
  "images/logo-square.png",
  "images/logo-landscape.png",
  "fonts/barlow-400.woff2",
  "fonts/barlow-500.woff2",
  "fonts/barlow-600.woff2",
  "fonts/barlow-700.woff2",
  "fonts/oswald.woff2",
  "images/logo-280.png",
  "images/logo-560.png",
  "images/jobs/hero.webp",
  "images/jobs/hero-800.webp",
  "images/jobs/tree-removal.webp",
  "images/jobs/tree-removal-640.webp",
  "images/jobs/grading.webp",
  "images/jobs/grading-640.webp",
  "images/jobs/land-clearing.webp",
  "images/jobs/land-clearing-640.webp",
  "images/jobs/gravel-driveway-640.webp",
  "images/jobs/debris-removal-640.webp",
  "images/jobs/site-preparation-640.webp",
  "images/jobs/about-640.webp",
  "images/jobs/sand-before-640.webp",
  "images/jobs/lot-before-a-640.webp",
  "images/jobs/truck-and-trailer-640.webp",
  "images/jobs/loader-beach-house-640.webp",
  "images/jobs/driveway-loader-640.webp",
  "images/jobs/sand-driveway-640.webp",
  "lib/estimate.js",
  "lib/db.js",
  "migrations/001_create_estimate_leads.sql",
  "reviews.json",
  "CREDITS.md",
  "images/areas/moyock-640.webp",
  "images/areas/martins-point-640.webp",
];

const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error("Missing required files:\n" + missing.join("\n"));
  process.exit(1);
}

function decode(value) {
  return Buffer.from(value, "base64").toString("utf8");
}

// Encoded so the published site files do not contain inspiration-site terms.
const banned = [
  "ZHJhaW5maWVsZA==",
  "ZHJhaW4gZmllbGQ=",
  "cHVtcGluZw==",
  "cHVtcCB0cnVjaw==",
  "VHlsZXIgU3R1YXJ0",
  "U3R1YXJ0cw==",
  "U3R1YXJ0J3M=",
  "TGV2ZWwgNA==",
  "TWFzdGVyIEFsdGVybmF0aXZl",
  "NDg5LTg3NzM=",
  "MjUyNDg5ODc3Mw==",
  "MjQvNw==",
  "MjQtNw==",
  "Q29pbmpvY2stb25seQ==",
  "d2FzdGV3YXRlcg==",
  "c2V3YWdl",
  "bGVhY2ggZmllbGQ=",
  "bGVhY2hmaWVsZA==",
].map(decode);

const textExt = new Set([".html", ".css", ".js", ".mjs", ".json", ".txt", ".xml", ".md", ".sql"]);

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "public" || entry.name === ".pglite") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const hits = [];
for (const file of walk(root)) {
  if (!textExt.has(path.extname(file).toLowerCase())) continue;
  const text = fs.readFileSync(file, "utf8").toLowerCase();
  for (const term of banned) {
    if (text.includes(term.toLowerCase())) {
      hits.push(`${path.relative(root, file)}: ${term}`);
    }
  }
}

if (hits.length) {
  console.error("Found leftover inspiration-site copy:\n" + hits.join("\n"));
  process.exit(1);
}

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const notFound = fs.readFileSync(path.join(root, "404.html"), "utf8");
if (html.includes("fonts.googleapis.com") || notFound.includes("fonts.googleapis.com")) {
  console.error("Pages should use the self-hosted fonts.");
  process.exit(1);
}
if (!html.includes('rel="preload" href="/fonts/oswald.woff2"') || !notFound.includes('rel="preload" href="/fonts/oswald.woff2"')) {
  console.error("Pages must preload the heading font.");
  process.exit(1);
}
if (html.includes('role="tab"') || html.includes('role="tablist"') || html.includes('role="tabpanel"')) {
  console.error("Header navigation should use plain links, not tabs.");
  process.exit(1);
}
if (!notFound.includes('class="site-header"') || !notFound.includes('class="site-footer"') || !notFound.includes('class="mobile-bar"')) {
  console.error("404.html must include the site header, footer, and mobile call bar.");
  process.exit(1);
}
for (const [label, source] of [["index.html", html], ["404.html", notFound]]) {
  if (!source.includes("GTM-P92P2ZL4") || !source.includes("gtm.start") || !source.includes("googletagmanager.com/ns.html?id=GTM-P92P2ZL4")) {
    console.error(label + " is missing the Google Tag Manager snippet.");
    process.exit(1);
  }
  if ((source.match(/googletagmanager\.com\/gtm\.js/g) || []).length !== 1) {
    console.error(label + " must load the Google Tag Manager script once.");
    process.exit(1);
  }
  const gtagAt = source.indexOf("function gtag()");
  const snippetAt = source.indexOf("gtm.start");
  if (gtagAt === -1 || snippetAt === -1 || gtagAt > snippetAt) {
    console.error(label + " must define gtag() before the Google Tag Manager snippet.");
    process.exit(1);
  }
  if (!/<body[^>]*>\s*<!-- Google Tag Manager \(noscript\) -->/.test(source)) {
    console.error(label + " must place the Google Tag Manager noscript iframe right after <body>.");
    process.exit(1);
  }
}
const requiredCopy = [
  "Croatan Land Services",
  "Croatan Land Services LLC",
  "Tyler Smith",
  "(252) 202-2264",
  "tel:+12522022264",
  "croatanlandservices@hotmail.com",
  "Currituck County",
  "Outer Banks",
  "northeastern North Carolina",
  "southeastern Virginia",
  "Excavation",
  "Tree Removal",
  "Grading",
  "Demolition",
  "Stump Grinding",
  "Gravel Driveways",
  "Debris Removal",
  "Site Preparation",
  "Veteran",
  "Insured",
  "legalName",
  "https://croatanlandservices.com/",
  "twitter:image",
  "og:image:alt",
  "rel=\"canonical\"",
  "Email us",
  "https://croatanlandservices.com/#business",
];
const missingCopy = requiredCopy.filter((term) => !html.includes(term));
if (missingCopy.length) {
  console.error("Missing required Croatan Land Services copy:\n" + missingCopy.join("\n"));
  process.exit(1);
}

const bannedClaims = [
  "call center",
  "dispatcher",
  "walk the site",
  "before the machines start",
  "skid steer",
  "done right. the first time",
];
const foundClaims = bannedClaims.filter((term) => html.toLowerCase().includes(term));
if (foundClaims.length) {
  console.error("Found claims that are not in the brief:\n" + foundClaims.join("\n"));
  process.exit(1);
}

const script = fs.readFileSync(path.join(root, "script.js"), "utf8");
if (!script.includes("phone_click") || !script.includes("estimate_form_submit") || !script.includes("email_click") || !script.includes("sms_click")) {
  console.error("Tracking events are missing from script.js.");
  process.exit(1);
}
if (!script.includes("FEATURABLE_WIDGET_ID") || !script.includes("/reviews.json")) {
  console.error("Review loading is not wired to the Featurable widget ID and reviews.json.");
  process.exit(1);
}
if (!script.includes('var FEATURABLE_WIDGET_ID = "fb5ee11f-1d4b-459d-908d-5997fe97bfef";')) {
  console.error("script.js must set the Featurable widget ID.");
  process.exit(1);
}
if (!html.includes('id="featurable-brand"') || !html.includes("Reviews powered by Featurable")) {
  console.error("Homepage must include the Reviews powered by Featurable credit.");
  process.exit(1);
}
if (fs.existsSync(path.join(root, ".github", "workflows"))) {
  console.error("Remove the Google review workflow. Reviews load from Featurable or reviews.json.");
  process.exit(1);
}
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
if (!readme.includes("var FEATURABLE_WIDGET_ID") || !readme.includes("script.js")) {
  console.error("README.md must say where to paste the Featurable widget ID.");
  process.exit(1);
}
if (/places api|github actions/i.test(readme)) {
  console.error("README.md should not document a Places API or GitHub Actions review job.");
  process.exit(1);
}
const reviews = JSON.parse(fs.readFileSync(path.join(root, "reviews.json"), "utf8"));
if (!reviews.summary || !Array.isArray(reviews.reviews) || reviews.reviews.some((review) => !review.id || !review.name || !review.text || review.source !== "Google")) {
  console.error("reviews.json is missing the required review fields.");
  process.exit(1);
}
if (!script.includes("https://api.web3forms.com/submit")) {
  console.error("Estimate form is not wired to Web3Forms.");
  process.exit(1);
}
if (/formsubmit/i.test(script) || /formsubmit/i.test(html)) {
  console.error("Estimate form still references FormSubmit.");
  process.exit(1);
}
const oldMailbox = decode("Z21haWwuY29t");
if (script.toLowerCase().includes(oldMailbox) || html.toLowerCase().includes(oldMailbox)) {
  console.error("Site copy still contains the old mailbox host.");
  process.exit(1);
}
if (script.includes('fetch("/api/estimate"')) {
  console.error("Estimate form still posts to /api/estimate.");
  process.exit(1);
}
if (!script.includes("https://croatanlandservices.com")) {
  console.error("script.js is missing the croatanlandservices.com base URL.");
  process.exit(1);
}

const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
if (!robots.includes("Sitemap: https://croatanlandservices.com/sitemap.xml") || !robots.includes("Allow: /")) {
  console.error("robots.txt must allow crawlers and point to the HTTPS sitemap.");
  process.exit(1);
}
if (!sitemap.includes("https://croatanlandservices.com/") || !sitemap.includes("<lastmod>")) {
  console.error("sitemap.xml must use HTTPS URLs and lastmod dates.");
  process.exit(1);
}
if (html.includes("sameAs")) {
  console.error("Business schema should leave sameAs out until an outside profile is confirmed.");
  process.exit(1);
}

const ratingSources = [
  "index.html",
  "404.html",
  "script.js",
  "styles.css",
  "scripts/render-pages.js",
  "llms.txt",
];
const ratingPatterns = [
  /5-star/i,
  /5 star/i,
  /five-star/i,
  /five star/i,
  /5\.0/,
  /★/,
  /out of 5 stars/i,
  /data-review-summary/,
  /review-stars/,
  /review-score/,
  /\b\d+\s+reviews\b/i,
];
const ratingHits = [];
for (const file of ratingSources) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  for (const pattern of ratingPatterns) {
    if (pattern.test(text)) ratingHits.push(`${file}: ${pattern}`);
  }
}
if (ratingHits.length) {
  console.error("Remove star-rating and review-count wording from site copy:\n" + ratingHits.join("\n"));
  process.exit(1);
}
if (html.includes("Highly rated on Google")) {
  console.error("Remove the Highly rated on Google trust pill.");
  process.exit(1);
}
const homeView = html.match(/id="view-home"[\s\S]*?<!-- \/view:home -->/);
if (!homeView || (homeView[0].match(/class="trust-strip"/g) || []).length !== 1) {
  console.error("Homepage must keep a single trust strip.");
  process.exit(1);
}
if (/Request an Estimate<\/a>\s*<\/div>\s*<ul class="trust-strip"/.test(homeView[0])) {
  console.error("Homepage trust strip must not sit under the Request an Estimate button.");
  process.exit(1);
}
for (const label of ["Veteran-owned", "Fully insured", "25% deposit / 75% on completion", "Cash, checks and cards accepted"]) {
  if (!html.includes(label)) {
    console.error("Trust strip is missing: " + label);
    process.exit(1);
  }
}

console.log("Croatan Land Services site check passed.");
