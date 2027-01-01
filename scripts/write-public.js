const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { writePages, sitemapXml, llmsText } = require("./render-pages");

const root = path.join(__dirname, "..");
const out = path.join(root, "public");
const base = "https://croatanlandservices.com";
const imageAlt = "Croatan Land Services logo";

const files = [
  "index.html",
  "styles.css",
  "script.js",
  "favicon.ico",
  "favicon.png",
  "favicon-48.png",
  "apple-touch-icon.png",
  "og.jpg",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "27b96a974630afab756679d1d8f89a83.txt",
  "404.html",
  "reviews.json",
  "CREDITS.md",
];

const fonts = [
  "fonts/barlow-400.woff2",
  "fonts/barlow-500.woff2",
  "fonts/barlow-600.woff2",
  "fonts/barlow-700.woff2",
  "fonts/oswald.woff2",
];

const images = [
  "images/logo.png",
  "images/logo-header.png",
  "images/logo-header.webp",
  "images/logo-280.png",
  "images/logo-560.png",
  "images/logo-square.png",
  "images/logo-landscape.png",
  "images/logo-dark.webp",
  "images/logo-dark-280.webp",
  "images/logo-dark-560.webp",
  "images/logo-light.webp",
  "images/logo-mark-dark.webp",
  "images/logo-mark.webp",
  "images/jobs/hero.webp",
  "images/jobs/hero-800.webp",
  "images/jobs/hero-1200.webp",
  "images/jobs/hero-1920.webp",
  "images/jobs/tree-removal.webp",
  "images/jobs/tree-removal-640.webp",
  "images/jobs/tree-removal-800.webp",
  "images/jobs/tree-removal-960.webp",
  "images/jobs/tree-removal-1400.webp",
  "images/jobs/grading.webp",
  "images/jobs/grading-640.webp",
  "images/jobs/grading-800.webp",
  "images/jobs/grading-960.webp",
  "images/jobs/grading-1400.webp",
  "images/jobs/land-clearing.webp",
  "images/jobs/land-clearing-640.webp",
  "images/jobs/land-clearing-800.webp",
  "images/jobs/land-clearing-960.webp",
  "images/jobs/land-clearing-1400.webp",
  "images/jobs/gravel-driveway.webp",
  "images/jobs/gravel-driveway-640.webp",
  "images/jobs/gravel-driveway-800.webp",
  "images/jobs/gravel-driveway-960.webp",
  "images/jobs/gravel-driveway-1400.webp",
  "images/jobs/debris-removal.webp",
  "images/jobs/debris-removal-640.webp",
  "images/jobs/debris-removal-800.webp",
  "images/jobs/debris-removal-960.webp",
  "images/jobs/debris-removal-1400.webp",
  "images/jobs/site-preparation.webp",
  "images/jobs/site-preparation-640.webp",
  "images/jobs/site-preparation-800.webp",
  "images/jobs/site-preparation-960.webp",
  "images/jobs/site-preparation-1400.webp",
  "images/jobs/about.webp",
  "images/jobs/about-640.webp",
  "images/jobs/about-800.webp",
  "images/jobs/about-960.webp",
  "images/jobs/about-1400.webp",
  "images/jobs/sand-before.webp",
  "images/jobs/sand-before-640.webp",
  "images/jobs/sand-before-800.webp",
  "images/jobs/sand-before-960.webp",
  "images/jobs/sand-before-1400.webp",
  "images/jobs/sand-progress.webp",
  "images/jobs/sand-progress-640.webp",
  "images/jobs/sand-progress-800.webp",
  "images/jobs/sand-progress-960.webp",
  "images/jobs/sand-progress-1400.webp",
  "images/jobs/lot-before-a.webp",
  "images/jobs/lot-before-a-640.webp",
  "images/jobs/lot-before-a-800.webp",
  "images/jobs/lot-before-a-960.webp",
  "images/jobs/lot-before-a-1400.webp",
  "images/jobs/lot-before-b.webp",
  "images/jobs/lot-before-b-640.webp",
  "images/jobs/lot-before-b-800.webp",
  "images/jobs/lot-before-b-960.webp",
  "images/jobs/lot-before-b-1400.webp",
  "images/jobs/truck-and-trailer.webp",
  "images/jobs/truck-and-trailer-640.webp",
  "images/jobs/truck-and-trailer-800.webp",
  "images/jobs/truck-and-trailer-960.webp",
  "images/jobs/truck-and-trailer-1400.webp",
  "images/jobs/loader-beach-house.webp",
  "images/jobs/loader-beach-house-640.webp",
  "images/jobs/loader-beach-house-800.webp",
  "images/jobs/loader-beach-house-960.webp",
  "images/jobs/loader-beach-house-1400.webp",
  "images/jobs/driveway-loader.webp",
  "images/jobs/driveway-loader-640.webp",
  "images/jobs/driveway-loader-800.webp",
  "images/jobs/driveway-loader-960.webp",
  "images/jobs/driveway-loader-1400.webp",
  "images/jobs/sand-driveway.webp",
  "images/jobs/sand-driveway-640.webp",
  "images/jobs/sand-driveway-800.webp",
  "images/jobs/sand-driveway-960.webp",
  "images/jobs/sand-driveway-1400.webp",
];

const pages = [
  {
    view: "home",
    dir: "",
    path: "/",
    title: "Tree Removal, Grading, Land Clearing & Demolition | Croatan Land Services",
    description: "Veteran-owned and insured tree removal, grading, land clearing, and demolition from Croatan Land Services. Call (252) 202-2264.",
  },
  {
    view: "services",
    dir: "services",
    path: "/services",
    title: "Excavation, Demolition & Site Work | Croatan Land Services",
    description: "Excavation, grading, land clearing, tree removal, stump grinding, demolition, gravel driveways, debris removal, and site preparation.",
  },
  {
    view: "about",
    dir: "about",
    path: "/about",
    title: "About Tyler Smith | Croatan Land Services",
    description: "Croatan Land Services LLC is a locally owned, veteran-owned and insured land services company based in Currituck County, owned by Tyler Smith.",
  },
  {
    view: "area",
    dir: "service-area",
    path: "/service-area",
    title: "Service Area in NC and Virginia | Croatan Land Services",
    description: "Croatan Land Services serves Currituck County, the Outer Banks, northeastern North Carolina, and portions of southeastern Virginia.",
  },
  {
    view: "faq",
    dir: "faq",
    path: "/faq",
    title: "Land Services FAQ | Croatan Land Services",
    description: "Answers from Croatan Land Services LLC on services, estimates, permits, deposits, payment, and the service area.",
  },
  {
    view: "estimate",
    dir: "estimate",
    path: "/estimate",
    title: "Request a Land Services Estimate | Croatan Land Services",
    description: "Request an estimate from Croatan Land Services. A consultation fee may apply depending on location and complexity. Call (252) 202-2264.",
  },
];

const areaServed = [
  { "@type": "AdministrativeArea", name: "Currituck County, NC" },
  { "@type": "Place", name: "Outer Banks" },
  { "@type": "AdministrativeArea", name: "Northeastern North Carolina" },
  { "@type": "AdministrativeArea", name: "Portions of southeastern Virginia" },
];

const services = [
  {
    name: "Excavation",
    id: "excavation",
    description: "Croatan Land Services specializes in excavation. Public utility locating through 811 will be coordinated as applicable before excavation.",
  },
  {
    name: "Grading",
    id: "grading",
    description: "Croatan Land Services specializes in grading, including gravel driveway grading.",
  },
  {
    name: "Land Clearing",
    id: "land-clearing",
    description: "Croatan Land Services specializes in land clearing, from small residential projects to larger land clearing and site preparation projects.",
  },
  {
    name: "Tree Removal",
    id: "tree-removal",
    description: "Croatan Land Services specializes in tree removal. Stump grinding or complete stump removal can be included in an estimate upon request.",
  },
  {
    name: "Stump Grinding",
    id: "stump-grinding",
    description: "Stump grinding or complete stump removal can be included in an estimate upon request.",
  },
  {
    name: "Demolition",
    id: "demolition",
    description: "Croatan Land Services specializes in demolition and concrete removal, from small residential projects to larger demolition projects.",
  },
  {
    name: "Gravel Driveways",
    id: "gravel-driveways",
    description: "Croatan Land Services offers gravel driveway restoration, grading, resurfacing and improvements to address potholes, rutting, uneven surfaces and drainage concerns.",
  },
  {
    name: "Debris Removal",
    id: "debris-removal",
    description: "Croatan Land Services offers debris removal, hauling, disposal and site cleanup. These services can be incorporated into a project estimate.",
  },
  {
    name: "Site Preparation",
    id: "site-preparation",
    description: "Croatan Land Services provides general site preparation, from small residential projects to larger site preparation and commercial projects.",
  },
];

function escapeAttr(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function businessNode() {
  return {
    "@type": "HomeAndConstructionBusiness",
    "@id": `${base}/#business`,
    name: "Croatan Land Services",
    legalName: "Croatan Land Services LLC",
    url: `${base}/`,
    description: "Locally owned, veteran-owned and insured land services company based in Currituck County, North Carolina.",
    telephone: "+1-252-202-2264",
    email: "croatanlandservices@hotmail.com",
    image: `${base}/images/jobs/hero-1200.webp`,
    logo: `${base}/images/logo.png`,
    founder: { "@type": "Person", name: "Tyler Smith" },
    areaServed,
    knowsAbout: ["excavation", "grading", "land clearing", "tree removal", "stump grinding", "demolition", "gravel driveways", "debris removal", "site preparation"],
  };
}

function faqEntities(html) {
  const block = html.match(/<div class="faq-list">([\s\S]*?)<\/div>/);
  if (!block) return [];
  const items = [];
  const pattern = /<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g;
  let match;
  while ((match = pattern.exec(block[1]))) {
    items.push({
      "@type": "Question",
      name: match[1].replace(/<[^>]+>/g, "").trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: match[2].replace(/<[^>]+>/g, "").trim(),
      },
    });
  }
  return items;
}

function schemaFor(page, html) {
  const graph = [
    businessNode(),
    {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: `${base}/`,
      name: "Croatan Land Services",
      publisher: { "@id": `${base}/#business` },
    },
  ];

  if (page.view !== "home") {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: page.title.split("|")[0].trim(), item: `${base}${page.path}` },
      ],
    });
  }

  if (page.view === "home" || page.view === "services") {
    for (const service of services) {
      graph.push({
        "@type": "Service",
        "@id": `${base}/services#${service.id}`,
        name: service.name,
        description: service.description,
        provider: { "@id": `${base}/#business` },
        areaServed,
        url: `${base}/${service.id}`,
      });
    }
  }

  if (page.view === "faq") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${base}/faq#faq`,
      mainEntity: faqEntities(html),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
}

function keepOnlyView(html, view) {
  return html.replace(/<!-- view:([a-z]+) -->[\s\S]*?<!-- \/view:\1 -->/g, (block, name) => {
    return name === view ? block : "";
  });
}

function assetVersion() {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: root }).toString().trim();
  } catch {
    return "dev";
  }
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

function minifyHtml(html) {
  return html
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/\n{2,}/g, "\n")
    .trim() + "\n";
}

function avifPath(url) {
  return url.replace(/\.webp(?=$|\?)/, ".avif");
}

function avifExists(url) {
  const clean = url.split("?")[0].replace(/^\//, "");
  return fs.existsSync(path.join(root, clean));
}

function rewriteSrcset(srcset, version) {
  return srcset.split(",").map((part) => {
    const bits = part.trim().split(/\s+/);
    if (!bits[0]) return part.trim();
    bits[0] = withVersion(bits[0], version);
    return bits.join(" ");
  }).join(", ");
}

function withVersion(url, version) {
  if (!url.startsWith("/images/") && !url.startsWith("/fonts/") && !url.startsWith("/script.js") && !url.startsWith("/styles.css")) {
    return url;
  }
  if (/[?&]v=/.test(url)) return url.replace(/([?&]v=)[^&"]*/, `$1${version}`);
  return url + (url.includes("?") ? "&" : "?") + "v=" + version;
}

function withAvif(html) {
  html = html.replace(/<link rel="preload" as="image"([^>]*)>/g, (tag, attrs) => {
    const href = (attrs.match(/href="([^"]+)"/) || [])[1];
    if (!href || !href.endsWith(".webp")) return tag;
    const avif = avifPath(href);
    if (!avifExists(avif)) return tag;
    let next = tag.replace(href, avif).replace(/\.webp/g, ".avif");
    if (!next.includes("type=")) next = next.replace("<link ", '<link type="image/avif" ');
    return next;
  });

  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1];
    if (!src || !src.endsWith(".webp") || !avifExists(avifPath(src))) return tag;
    const srcset = (tag.match(/\ssrcset="([^"]+)"/) || [])[1];
    const sizes = (tag.match(/\ssizes="([^"]+)"/) || [])[1];
    const avifSet = srcset ? srcset.replace(/\.webp/g, ".avif") : avifPath(src);
    const source = `<source type="image/avif" srcset="${avifSet}"${sizes ? ` sizes="${sizes}"` : ""}>`;
    return `<picture>${source}${tag}</picture>`;
  });
}

function withCacheBust(html, version) {
  return html
    .replace(/\s(href|src)="(\/(?:images|fonts)\/[^"]+)"/g, (all, attr, url) => ` ${attr}="${withVersion(url, version)}"`)
    .replace(/\s(srcset|imagesrcset)="([^"]+)"/g, (all, attr, value) => ` ${attr}="${rewriteSrcset(value, version)}"`)
    .replace(/url\("(\/(?:fonts|images)\/[^"]+)"\)/g, (all, url) => `url("${withVersion(url, version)}")`);
}

function withInlineCss(html) {
  const css = minifyCss(fs.readFileSync(path.join(root, "styles.css"), "utf8"));
  if (!html.includes("<!-- inline-css -->")) {
    throw new Error("Missing inline CSS marker");
  }
  return html.replace("<!-- inline-css -->", `<style>${css}</style>`);
}

function withAssetVersion(html, version) {
  const next = withCacheBust(withAvif(withInlineCss(html)), version)
    .replace(/href="\/styles\.css(?:\?v=[^"]*)?"/g, `href="/styles.css?v=${version}"`)
    .replace(/src="\/script\.js(?:\?v=[^"]*)?"/, `src="/script.js?v=${version}"`);
  return minifyHtml(next);
}

function pageHtml(source, page) {
  let html = keepOnlyView(source, page.view);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${page.title.replace(/&/g, "&amp;")}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${escapeAttr(page.description)}">`,
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${base}${page.path}">`,
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${base}${page.path}">`,
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${escapeAttr(page.title)}">`,
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${escapeAttr(page.description)}">`,
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${escapeAttr(page.title)}">`,
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${escapeAttr(page.description)}">`,
  );
  html = html.replace(
    /<meta property="og:image:alt" content="[^"]*">/,
    `<meta property="og:image:alt" content="${escapeAttr(imageAlt)}">`,
  );
  html = html.replace(/<body data-view="[^"]*">/, `<body data-view="${page.view}">`);
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n  ${schemaFor(page, html)}\n  </script>`);

  html = html.replace(/<div class="view is-active" id="view-home"/, '<div class="view" id="view-home"');
  html = html.replace(/(<div class="view(?: is-active)?" id="view-[^"]+"[^>]*) hidden/g, "$1");
  html = html.replace(
    new RegExp(`<div class="view" id="view-${page.view}"`),
    `<div class="view is-active" id="view-${page.view}"`,
  );
  html = html.replace(
    new RegExp(`(<div class="view(?: is-active)?" id="view-${page.view}"[^>]*) hidden`),
    "$1",
  );

  html = html.replace(/<a href="[^"]+" data-tab="[^"]+"(?: aria-current="page")?>/g, (tag) => {
    const view = (tag.match(/data-tab="([^"]+)"/) || [])[1];
    const selected = view === page.view;
    const clean = tag.replace(/ aria-current="page"/, "");
    return selected ? clean.replace(/>$/, ' aria-current="page">') : clean;
  });

  if (page.view !== "home") {
    html = html.replace(/\s*<link rel="preload" as="image" href="\/images\/jobs\/hero-800\.webp"[^>]*>/, "");
  }

  return withAssetVersion(html, assetVersion());
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(out, file));
}

function minifyPublicAssets() {
  const terser = require("terser");
  const source = fs.readFileSync(path.join(root, "script.js"), "utf8");
  const result = terser.minify_sync(source, { compress: true, mangle: true });
  if (!result.code) throw new Error("script.js minify failed");
  fs.writeFileSync(path.join(out, "script.js"), result.code);
  fs.writeFileSync(path.join(out, "styles.css"), minifyCss(fs.readFileSync(path.join(root, "styles.css"), "utf8")));
}

const version = assetVersion();
for (const file of ["404.html"]) {
  const dest = path.join(out, file);
  fs.writeFileSync(dest, withAssetVersion(fs.readFileSync(dest, "utf8"), version));
}

for (const file of fonts.concat(images)) {
  const dest = path.join(out, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, file), dest);
  const avif = file.replace(/\.webp$/, ".avif");
  if (avif !== file && fs.existsSync(path.join(root, avif))) {
    fs.copyFileSync(path.join(root, avif), path.join(out, avif));
  }
}

const areaDir = path.join(root, "images", "areas");
for (const file of fs.readdirSync(areaDir)) {
  if (!file.endsWith(".webp") && !file.endsWith(".avif")) continue;
  const dest = path.join(out, "images", "areas", file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(areaDir, file), dest);
}

const source = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const page of pages) {
  let html = pageHtml(source, page);
  const destDir = page.dir ? path.join(out, page.dir) : out;
  fs.mkdirSync(destDir, { recursive: true });
  fs.writeFileSync(path.join(destDir, "index.html"), html);
}

writePages(root, out, source, version, withAssetVersion);
fs.writeFileSync(path.join(out, "sitemap.xml"), sitemapXml());
fs.writeFileSync(path.join(out, "llms.txt"), llmsText());
fs.writeFileSync(path.join(root, "sitemap.xml"), sitemapXml());
fs.writeFileSync(path.join(root, "llms.txt"), llmsText());

if (!fs.existsSync(path.join(out, "index.html"))) {
  console.error("Build did not write public/index.html");
  process.exit(1);
}

minifyPublicAssets();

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
function walkHtml(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full);
    else if (entry.name.endsWith(".html") || entry.name === "script.js" || entry.name === "styles.css" || entry.name === "llms.txt") {
      const text = fs.readFileSync(full, "utf8");
      for (const pattern of ratingPatterns) {
        if (pattern.test(text)) ratingHits.push(`${path.relative(out, full)}: ${pattern}`);
      }
    }
  }
}
walkHtml(out);
if (ratingHits.length) {
  console.error("Built pages still contain star-rating or review-count wording:\n" + ratingHits.join("\n"));
  process.exit(1);
}

console.log("Wrote static site to public/");
