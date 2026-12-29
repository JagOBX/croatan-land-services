const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const out = path.join(root, "public");
const base = "https://croatan-land-services.apps.grok.bot";

const files = [
  "index.html",
  "styles.css",
  "script.js",
  "favicon.png",
  "apple-touch-icon.png",
  "og.jpg",
  "robots.txt",
  "sitemap.xml",
];

const images = [
  "images/logo-dark.webp",
  "images/logo-light.webp",
  "images/logo-mark-dark.webp",
  "images/logo-mark.webp",
  "images/jobs/hero.webp",
  "images/jobs/tree-removal.webp",
  "images/jobs/grading.webp",
  "images/jobs/land-clearing.webp",
  "images/jobs/demolition.webp",
];

const pages = [
  {
    view: "home",
    dir: "",
    path: "/",
    title: "Croatan Land Services | Tree Removal, Grading, Clearing & Demolition | Currituck County & Outer Banks",
  },
  {
    view: "services",
    dir: "services",
    path: "/services",
    title: "Services | Croatan Land Services",
  },
  {
    view: "about",
    dir: "about",
    path: "/about",
    title: "About Tyler Smith | Croatan Land Services",
  },
  {
    view: "area",
    dir: "service-area",
    path: "/service-area",
    title: "Service Area | Croatan Land Services",
  },
  {
    view: "faq",
    dir: "faq",
    path: "/faq",
    title: "FAQ | Croatan Land Services",
  },
  {
    view: "estimate",
    dir: "estimate",
    path: "/estimate",
    title: "Free Estimate | Croatan Land Services",
  },
];

function pageHtml(source, page) {
  let html = source.replace(/<title>[\s\S]*?<\/title>/, `<title>${page.title}</title>`);
  html = html.replace(
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${base}${page.path}">`,
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${base}${page.path}">`,
  );
  html = html.replace(/<body data-view="[^"]*">/, `<body data-view="${page.view}">`);

  html = html.replace(/<div class="view is-active" id="view-home"/, '<div class="view" id="view-home"');
  html = html.replace(/(<div class="view(?: is-active)?" id="view-[^"]+"[^>]*) hidden/g, "$1");
  html = html.replace(
    new RegExp(`<div class="view" id="view-${page.view}"`),
    `<div class="view is-active" id="view-${page.view}"`,
  );

  for (const other of pages) {
    const hidden = other.view === page.view ? "" : " hidden";
    html = html.replace(
      new RegExp(`(<div class="view(?: is-active)?" id="view-${other.view}"[^>]*)(>)`),
      `$1${hidden}$2`,
    );
  }

  html = html.replace(/<a href="[^"]+" id="tab-[^"]+" role="tab"[^>]*>/g, (tag) => {
    const view = (tag.match(/data-tab="([^"]+)"/) || [])[1];
    const selected = view === page.view;
    return tag
      .replace(/ aria-selected="(?:true|false)"/, ` aria-selected="${selected ? "true" : "false"}"`)
      .replace(/ tabindex="-1"/g, "")
      .replace(/>$/, selected ? ' tabindex="0">' : ' tabindex="-1">');
  });

  return html;
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(out, file));
}

for (const file of images) {
  const dest = path.join(out, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, file), dest);
}

const source = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const page of pages) {
  let html = pageHtml(source, page);
  if (page.view !== "home") {
    html = html.replace(/\s*<link rel="preload" as="image" href="\/images\/jobs\/hero\.webp" fetchpriority="high">/, "");
  }
  const destDir = page.dir ? path.join(out, page.dir) : out;
  fs.mkdirSync(destDir, { recursive: true });
  fs.writeFileSync(path.join(destDir, "index.html"), html);
}

if (!fs.existsSync(path.join(out, "index.html"))) {
  console.error("Build did not write public/index.html");
  process.exit(1);
}

console.log("Wrote static site to public/");
