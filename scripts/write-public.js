const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const out = path.join(root, "public");
const base = "https://croatanlandservices.com";
const imageAlt = "Croatan Land Services name with a tree and construction equipment";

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
  "404.html",
];

const images = [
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
  "images/jobs/tree-removal-960.webp",
  "images/jobs/tree-removal-1400.webp",
  "images/jobs/grading.webp",
  "images/jobs/grading-640.webp",
  "images/jobs/grading-960.webp",
  "images/jobs/grading-1400.webp",
  "images/jobs/land-clearing.webp",
  "images/jobs/land-clearing-640.webp",
  "images/jobs/land-clearing-960.webp",
  "images/jobs/land-clearing-1400.webp",
  "images/jobs/demolition.webp",
  "images/jobs/demolition-640.webp",
  "images/jobs/demolition-960.webp",
  "images/jobs/demolition-1400.webp",
];

const pages = [
  {
    view: "home",
    dir: "",
    path: "/",
    title: "Tree Removal & Land Clearing | Croatan Land Services",
    description: "Veteran owned and insured tree removal, grading, land clearing, and demolition in Currituck County and the Outer Banks. Call (252) 202-2264.",
  },
  {
    view: "services",
    dir: "services",
    path: "/services",
    title: "Land Clearing, Grading & Demolition | Croatan Land Services",
    description: "Tree removal, grading, land clearing, and demolition for homes, businesses, and contractors in Currituck County and the Outer Banks.",
  },
  {
    view: "about",
    dir: "about",
    path: "/about",
    title: "About Tyler Smith | Croatan Land Services",
    description: "Meet Tyler Smith, owner of Croatan Land Services, a veteran owned and insured land contractor serving Currituck County and the Outer Banks, NC.",
  },
  {
    view: "area",
    dir: "service-area",
    path: "/service-area",
    title: "Currituck & Outer Banks Service Area | Croatan Land Services",
    description: "Croatan Land Services works across Currituck County and the Outer Banks. Send the property location or call (252) 202-2264 to confirm coverage.",
  },
  {
    view: "faq",
    dir: "faq",
    path: "/faq",
    title: "Land Services FAQ | Croatan Land Services",
    description: "Answers about Croatan Land Services: the work we do, where we work, insurance, residential and commercial jobs, and how to request an estimate.",
  },
  {
    view: "estimate",
    dir: "estimate",
    path: "/estimate",
    title: "Request a Land Services Estimate | Croatan Land Services",
    description: "Request an estimate for tree removal, grading, land clearing, or demolition. Send your property location and project details, or call (252) 202-2264.",
  },
];

const services = [
  {
    name: "Tree Removal",
    id: "tree-removal",
    description: "Croatan Land Services provides hazardous and storm-damaged tree removal for homes, businesses, and job sites.",
  },
  {
    name: "Grading",
    id: "grading",
    description: "Croatan Land Services provides lot leveling and grade work for residential, commercial, and subcontractor projects.",
  },
  {
    name: "Land Clearing",
    id: "land-clearing",
    description: "Croatan Land Services provides brush, undergrowth, and lot clearing to open residential and commercial sites.",
  },
  {
    name: "Demolition",
    id: "demolition",
    description: "Croatan Land Services provides outbuilding, structure, and site teardown for residential and commercial properties.",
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
    url: `${base}/`,
    description: "Veteran owned and insured land contractor offering tree removal, grading, clearing, and demolition across Currituck County and the Outer Banks.",
    telephone: "+1-252-202-2264",
    email: "croatanlandservices@hotmail.com",
    image: `${base}/images/jobs/hero-1200.webp`,
    logo: `${base}/images/logo-light.webp`,
    founder: { "@type": "Person", name: "Tyler Smith" },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Currituck County, NC" },
      { "@type": "Place", name: "Outer Banks, NC" },
    ],
    knowsAbout: ["tree removal", "grading", "land clearing", "demolition"],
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
        areaServed: [
          { "@type": "AdministrativeArea", name: "Currituck County, NC" },
          { "@type": "Place", name: "Outer Banks, NC" },
        ],
        url: `${base}/services#${service.id}`,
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

  html = html.replace(/<a href="[^"]+" id="tab-[^"]+" role="tab"[^>]*>/g, (tag) => {
    const view = (tag.match(/data-tab="([^"]+)"/) || [])[1];
    const selected = view === page.view;
    return tag
      .replace(/ aria-selected="(?:true|false)"/, ` aria-selected="${selected ? "true" : "false"}"`)
      .replace(/ tabindex="-1"/g, "")
      .replace(/>$/, selected ? ' tabindex="0">' : ' tabindex="-1">');
  });

  if (page.view !== "home") {
    html = html.replace(/\s*<link rel="preload" as="image" href="\/images\/jobs\/hero-800\.webp"[^>]*>/, "");
  }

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
  const html = pageHtml(source, page);
  const destDir = page.dir ? path.join(out, page.dir) : out;
  fs.mkdirSync(destDir, { recursive: true });
  fs.writeFileSync(path.join(destDir, "index.html"), html);
}

if (!fs.existsSync(path.join(out, "index.html"))) {
  console.error("Build did not write public/index.html");
  process.exit(1);
}

console.log("Wrote static site to public/");
