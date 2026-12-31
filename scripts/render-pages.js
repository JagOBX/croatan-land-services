const fs = require("fs");
const path = require("path");

const base = "https://croatanlandservices.com";
const googleReviews = "https://maps.google.com/maps?q=Croatan+Land+Services,+Kill+Devil+Hills,+NC&ftid=0x476ef5c89f2f2279:0x47e984569c103d53";
const smsPhotos = "sms:+12522022264?&body=Photos%20for%20my%20estimate%20request";

const faqs = {
  insured: ["Are you insured?", "Yes. Croatan Land Services LLC is a veteran-owned and insured company committed to safe, professional and dependable service."],
  estimates: ["Do you provide estimates?", "Yes. We provide customized estimates based on the specific needs of each project. A consultation fee may apply depending on the location and complexity of the project."],
  services: ["What services do you offer?", "We specialize in excavation, grading, land clearing, tree removal, stump grinding, demolition, gravel driveways, debris removal and general site preparation."],
  cost: ["How much will my project cost?", "Pricing varies depending on the size of the project, accessibility, property conditions, equipment requirements, materials and disposal costs. Each project is individually evaluated to provide accurate pricing."],
  stump: ["Is stump removal included with tree removal?", "Stump grinding or complete stump removal can be included in your estimate upon request."],
  debris: ["Do you remove and dispose of debris?", "Yes. We offer debris removal, hauling, disposal and site cleanup. These services can be incorporated into your project estimate."],
  permits: ["Do I need to obtain permits?", "Permit requirements vary depending on the municipality and scope of work. Any necessary permits and associated responsibilities will be discussed before work begins."],
  contractors: ["Do you work with general contractors and home builders?", "Yes. We welcome opportunities to work with general contractors, custom home builders, developers, property managers and commercial clients."],
  size: ["Do you take on both small and large projects?", "Absolutely. We accommodate a variety of projects, ranging from small residential property improvements to larger land clearing, demolition and site preparation projects."],
  present: ["Do I need to be present during the project?", "No, in most cases. We understand that many Outer Banks property owners live out of town. We can coordinate projects remotely and provide progress updates, photos and videos throughout the process."],
  gravel: ["Can you improve my existing gravel driveway?", "Yes. We offer gravel driveway restoration, grading, resurfacing and improvements to address potholes, rutting, uneven surfaces and drainage concerns."],
  utilities: ["Who is responsible for locating underground utilities?", "Public utility locating through 811 will be coordinated as applicable before excavation. Property owners are responsible for identifying private underground utilities, such as septic systems, irrigation lines and pool plumbing."],
  deposit: ["Do you require a deposit?", "Yes. A 25% deposit is required to secure your project on our schedule, with the remaining 75% due upon completion unless otherwise agreed upon."],
  payment: ["What payment methods do you accept?", "We accept cash, checks and credit cards. A 3% processing fee applies to credit card payments."],
  area: ["What areas do you serve?", "We serve Currituck County, the Outer Banks, northeastern North Carolina and portions of southeastern Virginia. Projects outside our primary service area are considered on a case-by-case basis."],
  start: ["How do I get started?", "Contact Croatan Land Services by phone, email or through our website's contact form. We will discuss your project, evaluate your needs and determine the next steps."],
};

const services = [
  {
    slug: "excavation",
    name: "Excavation",
    title: "Excavation in Currituck County | Croatan Land Services",
    description: "Croatan Land Services specializes in excavation. Public utility locating through 811 is coordinated as applicable. Call (252) 202-2264.",
    h1: "Excavation",
    copy: [
      "Croatan Land Services specializes in excavation. Public utility locating through 811 will be coordinated as applicable before excavation.",
      "Property owners are responsible for identifying private underground utilities, such as septic systems, irrigation lines and pool plumbing.",
    ],
    faqs: ["utilities", "estimates", "deposit", "area", "start"],
  },
  {
    slug: "grading",
    name: "Grading",
    title: "Grading and Ground Leveling | Croatan Land Services",
    description: "Croatan Land Services specializes in grading, including gravel driveway grading. Call (252) 202-2264.",
    h1: "Grading",
    copy: [
      "Croatan Land Services specializes in grading, including gravel driveway grading.",
    ],
    photo: jobPhoto("grading", "Wooded lot after clearing and grading, with track marks in the sandy soil", 1400, 1050),
    faqs: ["gravel", "estimates", "cost", "deposit", "start"],
  },
  {
    slug: "land-clearing",
    name: "Land Clearing",
    title: "Land Clearing in Currituck County | Croatan Land Services",
    description: "Land clearing from small residential projects to larger site preparation projects. Call Croatan Land Services at (252) 202-2264.",
    h1: "Land Clearing",
    copy: [
      "Croatan Land Services specializes in land clearing, from small residential projects to larger land clearing and site preparation projects.",
    ],
    photo: jobPhoto("land-clearing", "Cleared and graded sandy drive through a wooded lot", 1400, 1866),
    faqs: ["size", "estimates", "permits", "area", "start"],
  },
  {
    slug: "tree-removal",
    name: "Tree Removal",
    title: "Tree Removal on the Outer Banks | Croatan Land Services",
    description: "Croatan Land Services specializes in tree removal. Stump grinding or complete stump removal can be included upon request. Call (252) 202-2264.",
    h1: "Tree Removal",
    copy: [
      "Croatan Land Services specializes in tree removal. Stump grinding or complete stump removal can be included in your estimate upon request.",
    ],
    photo: jobPhoto("tree-removal", "Track loader carrying an uprooted tree across a field", 1400, 1050),
    faqs: ["stump", "debris", "present", "estimates", "start"],
  },
  {
    slug: "stump-grinding",
    name: "Stump Grinding",
    title: "Stump Grinding and Stump Removal | Croatan Land Services",
    description: "Stump grinding or complete stump removal can be included in a Croatan Land Services estimate upon request. Call (252) 202-2264.",
    h1: "Stump Grinding",
    copy: [
      "Stump grinding or complete stump removal can be included in your estimate upon request.",
    ],
    faqs: ["stump", "estimates", "cost", "start"],
  },
  {
    slug: "demolition",
    name: "Demolition",
    title: "Demolition and Concrete Removal | Croatan Land Services",
    description: "Demolition and concrete removal for small residential projects and larger site projects. Call Croatan Land Services at (252) 202-2264.",
    h1: "Demolition",
    copy: [
      "Croatan Land Services specializes in demolition and concrete removal, from small residential projects to larger demolition projects.",
    ],
    photo: jobPhoto("debris-removal", "Oceanfront concrete driveway during removal on the Outer Banks, with a compact track loader in the foreground", 1400, 1050),
    faqs: ["size", "debris", "permits", "estimates", "start"],
  },
  {
    slug: "gravel-driveways",
    name: "Gravel Driveways",
    title: "Gravel Driveway Grading and Repair | Croatan Land Services",
    description: "Gravel driveway restoration, grading, resurfacing and improvements for potholes, rutting, uneven surfaces and drainage. Call (252) 202-2264.",
    h1: "Gravel Driveways",
    copy: [
      "We offer gravel driveway restoration, grading, resurfacing and improvements to address potholes, rutting, uneven surfaces and drainage concerns.",
    ],
    photo: jobPhoto("gravel-driveway", "Long graded driveway through oaks to a raised beach house", 1400, 1866),
    faqs: ["gravel", "estimates", "payment", "start"],
  },
  {
    slug: "debris-removal",
    name: "Debris Removal",
    title: "Debris Removal and Site Cleanup | Croatan Land Services",
    description: "Debris removal, hauling, disposal and site cleanup can be included in a Croatan Land Services estimate. Call (252) 202-2264.",
    h1: "Debris Removal",
    copy: [
      "We offer debris removal, hauling, disposal and site cleanup. These services can be incorporated into your project estimate.",
    ],
    faqs: ["debris", "estimates", "cost", "start"],
  },
  {
    slug: "site-preparation",
    name: "Site Preparation",
    title: "Site Preparation for Homes and Sites | Croatan Land Services",
    description: "General site preparation for small residential projects and larger commercial projects. Call Croatan Land Services at (252) 202-2264.",
    h1: "Site Preparation",
    copy: [
      "Croatan Land Services provides general site preparation, from small residential projects to larger site preparation and commercial projects.",
    ],
    photo: jobPhoto("site-preparation", "Driveway under live oaks before site work", 1400, 1866),
    faqs: ["contractors", "size", "permits", "utilities", "start"],
  },
];

const towns = [
  {
    slug: "moyock",
    name: "Moyock, NC",
    title: "Land Clearing & Grading in Moyock, NC | Croatan Land Services",
    description: "Croatan Land Services serves Moyock, NC with excavation, grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Moyock, NC",
    intro: "Moyock is a community in northern Currituck County, North Carolina, near the Virginia state line. Croatan Land Services LLC is based in Currituck County and serves Currituck County, including Moyock.",
    alt: "Welcome sign in Moyock, NC",
    caption: "Welcome sign in Moyock, North Carolina.",
    credit: null,
    areaServed: { "@type": "Place", name: "Moyock, North Carolina" },
  },
  {
    slug: "currituck-and-coinjock",
    name: "Currituck and Coinjock, NC",
    title: "Land Clearing & Grading in Currituck and Coinjock, NC | Croatan Land Services",
    description: "Croatan Land Services serves Currituck and Coinjock, NC with grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Currituck and Coinjock, NC",
    intro: "Currituck is a community in Currituck County, North Carolina, and Coinjock is a Currituck County community along the Intracoastal Waterway. Croatan Land Services LLC is based in Currituck County and serves both communities.",
    alt: "Marina on the Intracoastal Waterway in Coinjock, NC",
    caption: "Marina on the Intracoastal Waterway in Coinjock, North Carolina.",
    credit: credit("Lago Mar", "https://commons.wikimedia.org/wiki/File:Coinjock_marina.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
    areaServed: [
      { "@type": "Place", name: "Currituck, North Carolina" },
      { "@type": "Place", name: "Coinjock, North Carolina" },
    ],
  },
  {
    slug: "grandy-and-jarvisburg",
    name: "Grandy and Jarvisburg, NC",
    title: "Land Clearing & Grading in Grandy and Jarvisburg, NC | Croatan Land Services",
    description: "Croatan Land Services serves Grandy and Jarvisburg, NC with grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Grandy and Jarvisburg, NC",
    intro: "Grandy and Jarvisburg are communities in Currituck County, North Carolina, on the mainland side of the county. Croatan Land Services LLC is based in Currituck County and serves Grandy and Jarvisburg.",
    alt: "Jarvisburg Colored School in Jarvisburg, NC",
    caption: "Jarvisburg Colored School in Jarvisburg, North Carolina.",
    credit: credit("JERRYE & ROY KLOTZ. M.D.", "https://commons.wikimedia.org/wiki/File:JARVISBURG_COLORED_SCHOOL,_CURRITUCK_COUNTY,_NC.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
    areaServed: [
      { "@type": "Place", name: "Grandy, North Carolina" },
      { "@type": "Place", name: "Jarvisburg, North Carolina" },
    ],
  },
  {
    slug: "corolla",
    name: "Corolla, NC",
    title: "Land Clearing & Grading in Corolla, NC | Croatan Land Services",
    description: "Croatan Land Services serves Corolla, NC on the Outer Banks with grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Corolla, NC",
    intro: "Corolla is a community on the northern Outer Banks in Currituck County, North Carolina, north of Duck. Croatan Land Services serves the Outer Banks, including Corolla.",
    alt: "Corolla, NC, seen from the Currituck Beach Lighthouse",
    caption: "Corolla, North Carolina, seen from the Currituck Beach Lighthouse.",
    credit: credit("ryaninc", "https://commons.wikimedia.org/wiki/File:Corolla,_North_Carolina_view_from_the_lighthouse.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"),
    areaServed: { "@type": "Place", name: "Corolla, North Carolina" },
  },
  {
    slug: "duck",
    name: "Duck, NC",
    title: "Land Clearing & Grading in Duck, NC | Croatan Land Services",
    description: "Croatan Land Services serves Duck, NC on the Outer Banks with grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Duck, NC",
    intro: "Duck is a town on the Outer Banks in Dare County, North Carolina, between Southern Shores and Corolla. Croatan Land Services serves the Outer Banks, including Duck.",
    alt: "Boardwalk at the town park in Duck, NC",
    caption: "Boardwalk at the town park in Duck, North Carolina.",
    credit: null,
    areaServed: { "@type": "City", name: "Duck, North Carolina" },
  },
  {
    slug: "southern-shores",
    name: "Southern Shores, NC",
    title: "Land Clearing & Grading in Southern Shores, NC | Croatan Land Services",
    description: "Croatan Land Services serves Southern Shores, NC on the Outer Banks with grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Southern Shores, NC",
    intro: "Southern Shores is a town on the Outer Banks in Dare County, North Carolina, between Kitty Hawk and Duck. Croatan Land Services serves the Outer Banks, including Southern Shores.",
    alt: "Southern Shores town limit sign in Southern Shores, NC",
    caption: "Town limit sign in Southern Shores, North Carolina.",
    credit: credit("Ken Lund", "https://commons.wikimedia.org/wiki/File:Welcome_to_Southern_Shores,_North_Carolina_(14467784552).jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/"),
    areaServed: { "@type": "City", name: "Southern Shores, North Carolina" },
  },
  {
    slug: "kitty-hawk",
    name: "Kitty Hawk, NC",
    title: "Land Clearing & Grading in Kitty Hawk, NC | Croatan Land Services",
    description: "Croatan Land Services serves Kitty Hawk, NC on the Outer Banks with grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Kitty Hawk, NC",
    intro: "Kitty Hawk is a town on the Outer Banks in Dare County, North Carolina, at the eastern end of the Wright Memorial Bridge. Croatan Land Services serves the Outer Banks, including Kitty Hawk.",
    alt: "Dunes at Kitty Hawk, NC",
    caption: "Dunes at Kitty Hawk, North Carolina.",
    credit: credit("Mathieu Landretti", "https://commons.wikimedia.org/wiki/File:Dunes_at_Kitty_Hawk.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
    areaServed: { "@type": "City", name: "Kitty Hawk, North Carolina" },
  },
  {
    slug: "kill-devil-hills",
    name: "Kill Devil Hills, NC",
    title: "Land Clearing & Grading in Kill Devil Hills, NC | Croatan Land Services",
    description: "Croatan Land Services serves Kill Devil Hills, NC on the Outer Banks with grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Kill Devil Hills, NC",
    intro: "Kill Devil Hills is a town on the Outer Banks in Dare County, North Carolina, between Kitty Hawk and Nags Head. The Wright Brothers National Memorial is in Kill Devil Hills. Croatan Land Services serves the Outer Banks, including Kill Devil Hills.",
    alt: "Beach and dune walkway in Kill Devil Hills, NC",
    caption: "Beach and dune walkway in Kill Devil Hills, North Carolina.",
    credit: credit("Drummike55", "https://commons.wikimedia.org/wiki/File:Kill_Devil_Hills_Shore.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
    areaServed: { "@type": "City", name: "Kill Devil Hills, North Carolina" },
  },
  {
    slug: "nags-head",
    name: "Nags Head, NC",
    title: "Land Clearing & Grading in Nags Head, NC | Croatan Land Services",
    description: "Croatan Land Services serves Nags Head, NC on the Outer Banks with grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Nags Head, NC",
    intro: "Nags Head is a town on the Outer Banks in Dare County, North Carolina, south of Kill Devil Hills. Jockey's Ridge is in Nags Head. Croatan Land Services serves the Outer Banks, including Nags Head.",
    alt: "Atlantic beach in Nags Head, NC",
    caption: "Atlantic beach in Nags Head, North Carolina.",
    credit: credit("Ken Lund", "https://commons.wikimedia.org/wiki/File:Atlantic_Ocean,_Nags_Head,_Outer_Banks,_North_Carolina_(14261632269).jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/"),
    areaServed: { "@type": "City", name: "Nags Head, North Carolina" },
  },
  {
    slug: "martins-point",
    name: "Martin's Point, NC",
    title: "Land Clearing & Grading in Martin's Point, NC | Croatan Land Services",
    description: "Croatan Land Services serves Martin's Point in Kitty Hawk, NC. A December 2026 project there included property grading, ground leveling, and tree removal.",
    h1: "Land Clearing & Grading in Martin's Point, NC",
    intro: "Martin's Point is a waterfront community in Kitty Hawk, on the Outer Banks in Dare County, North Carolina, along Currituck Sound near the Wright Memorial Bridge. In December 2026, Croatan Land Services completed property grading, ground leveling, and tree removal in Martin's Point, NC.",
    alt: "U.S. Route 158 crossing Currituck Sound toward Kitty Hawk, NC",
    caption: "U.S. Route 158 crossing Currituck Sound toward Kitty Hawk, North Carolina.",
    credit: credit("Ken Lund", "https://commons.wikimedia.org/wiki/File:Crossing_Currituck_Sound,_U.S._Route_158,_Kitty_Hawk,_North_Carolina_(14422848501).jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/"),
    areaServed: { "@type": "Place", name: "Martin's Point, Kitty Hawk, North Carolina" },
  },
  {
    slug: "southeastern-virginia",
    name: "Southeastern Virginia",
    title: "Land Clearing & Grading in Southeastern Virginia | Croatan Land Services",
    description: "Croatan Land Services serves portions of southeastern Virginia with excavation, grading, land clearing, and site work. Call (252) 202-2264.",
    h1: "Land Clearing & Grading in Southeastern Virginia",
    intro: "Southeastern Virginia lies across the state line from Currituck County, North Carolina. Croatan Land Services serves portions of southeastern Virginia. Projects outside the primary service area are considered on a case-by-case basis.",
    alt: "Beach at Virginia Beach, Virginia",
    caption: "Beach at Virginia Beach, Virginia.",
    credit: null,
    areaServed: { "@type": "AdministrativeArea", name: "Portions of southeastern Virginia" },
  },
];

function jobPhoto(name, alt, width, height) {
  return {
    src: `/images/jobs/${name}-960.webp`,
    srcset: `/images/jobs/${name}-640.webp 640w, /images/jobs/${name}-800.webp 800w, /images/jobs/${name}-960.webp 960w, /images/jobs/${name}-1400.webp 1400w`,
    alt,
    width,
    height,
  };
}

function credit(author, page, license, licenseUrl) {
  return { author, page, license, licenseUrl };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function trustStrip() {
  return `<ul class="trust-strip" aria-label="Company details">
            <li>Veteran-owned</li>
            <li>Fully insured</li>
            <li><span data-review-summary>5.0 on Google</span></li>
            <li>25% deposit / 75% on completion</li>
            <li>Cash, checks and cards accepted</li>
          </ul>`;
}

function ctaBlock() {
  return `<div class="home-actions">
            <a class="btn btn-tan btn-lg" href="/estimate">Request an Estimate</a>
            <a class="btn btn-ink btn-lg" href="tel:+12522022264">Call (252) 202-2264</a>
            <a class="btn btn-ink btn-lg" href="sms:+12522022264">Text Tyler</a>
          </div>
          ${trustStrip()}`;
}

function faqHtml(keys) {
  return keys.map((key) => {
    const item = faqs[key];
    return `<details>
              <summary>${escapeHtml(item[0])}</summary>
              <p>${escapeHtml(item[1])}</p>
            </details>`;
  }).join("\n            ");
}

function serviceLinks() {
  return services.map((service) => `<li><a href="/${service.slug}">${escapeHtml(service.name)}</a></li>`).join("\n              ");
}

function townLinks() {
  return towns.map((town) => `<li><a href="/areas/${town.slug}">${escapeHtml(town.name)}</a></li>`).join("\n              ");
}

function photoHtml(photo, sizes) {
  if (!photo) return "";
  return `<figure class="page-photo">
            <img src="${photo.src}" srcset="${photo.srcset}" sizes="${sizes}" alt="${escapeHtml(photo.alt)}" width="${photo.width}" height="${photo.height}" fetchpriority="high" decoding="async">
          </figure>`;
}

function areaPhoto(town, root) {
  const file = path.join(root, "images", "areas", `${town.slug}-1400.webp`);
  const fallback = path.join(root, "images", "areas", `${town.slug}-960.webp`);
  const chosen = fs.existsSync(file) ? file : fallback;
  const size = imageSize(chosen);
  const srcset = ["640", "960", "1400"]
    .filter((width) => fs.existsSync(path.join(root, "images", "areas", `${town.slug}-${width}.webp`)))
    .map((width) => `/images/areas/${town.slug}-${width}.webp ${width}w`)
    .join(", ");
  return {
    src: `/images/areas/${town.slug}-960.webp`,
    srcset,
    alt: town.alt,
    width: size.width,
    height: size.height,
  };
}

function imageSize(file) {
  const buf = fs.readFileSync(file);
  // WebP VP8X / VP8 / VP8L
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("Not a WebP file: " + file);
  }
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    const width = 1 + buf.readUIntLE(24, 3);
    const height = 1 + buf.readUIntLE(27, 3);
    return { width, height };
  }
  if (chunk === "VP8 ") {
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  throw new Error("Unsupported WebP: " + file);
}

function businessNode() {
  return {
    "@type": "HomeAndConstructionBusiness",
    "@id": `${base}/#business`,
    name: "Croatan Land Services",
    legalName: "Croatan Land Services LLC",
    url: `${base}/`,
    telephone: "+1-252-202-2264",
    email: "croatanlandservices@hotmail.com",
    logo: `${base}/images/logo.png`,
    founder: { "@type": "Person", name: "Tyler Smith" },
  };
}

function serviceSchema(service) {
  const graph = [
    businessNode(),
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Services", item: `${base}/services` },
        { "@type": "ListItem", position: 3, name: service.name, item: `${base}/${service.slug}` },
      ],
    },
    {
      "@type": "Service",
      "@id": `${base}/${service.slug}#service`,
      name: service.name,
      description: service.copy[0],
      provider: { "@id": `${base}/#business` },
      areaServed: [
        { "@type": "AdministrativeArea", name: "Currituck County, NC" },
        { "@type": "Place", name: "Outer Banks" },
        { "@type": "AdministrativeArea", name: "Northeastern North Carolina" },
        { "@type": "AdministrativeArea", name: "Portions of southeastern Virginia" },
      ],
      url: `${base}/${service.slug}`,
    },
    {
      "@type": "FAQPage",
      mainEntity: service.faqs.map((key) => ({
        "@type": "Question",
        name: faqs[key][0],
        acceptedAnswer: { "@type": "Answer", text: faqs[key][1] },
      })),
    },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
}

function townSchema(town) {
  const faqKeys = ["services", "area", "start"];
  const graph = [
    businessNode(),
    {
      "@type": "LocalBusiness",
      "@id": `${base}/areas/${town.slug}#local`,
      name: "Croatan Land Services",
      url: `${base}/areas/${town.slug}`,
      telephone: "+1-252-202-2264",
      email: "croatanlandservices@hotmail.com",
      parentOrganization: { "@id": `${base}/#business` },
      areaServed: town.areaServed,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Service Area", item: `${base}/service-area` },
        { "@type": "ListItem", position: 3, name: town.name, item: `${base}/areas/${town.slug}` },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqKeys.map((key) => ({
        "@type": "Question",
        name: faqs[key][0],
        acceptedAnswer: { "@type": "Answer", text: faqs[key][1] },
      })),
    },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
}

function extract(html, pattern, label) {
  const match = html.match(pattern);
  if (!match) throw new Error("Could not extract " + label);
  return match[0];
}

function pageShell(source, options) {
  const head = extract(source, /<head>[\s\S]*?<\/head>/, "head");
  const header = extract(source, /<div class="topbar">[\s\S]*?<\/header>/, "header");
  const footer = extract(source, /<footer class="site-footer">[\s\S]*?<\/footer>/, "footer");
  const mobile = extract(source, /<div class="mobile-bar">[\s\S]*?<\/div>/, "mobile bar");
  let nextHead = head
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(options.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(options.description)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${base}${options.path}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${base}${options.path}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeHtml(options.title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeHtml(options.description)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${escapeHtml(options.title)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${escapeHtml(options.description)}">`)
    .replace(/\s*<link rel="preload" as="image" href="\/images\/jobs\/hero-800\.webp"[^>]*>/, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n  ${options.schema}\n  </script>`);
  if (options.preload) {
    nextHead = nextHead.replace("<!-- inline-css -->", `${options.preload}\n  <!-- inline-css -->`);
  }
  let nextHeader = header.replace(/ aria-current="page"/g, "");
  nextHeader = nextHeader.replace(
    `<a href="${options.navHref}" data-tab="${options.navTab}">`,
    `<a href="${options.navHref}" data-tab="${options.navTab}" aria-current="page">`,
  );
  return `<!DOCTYPE html>
<html lang="en">
${nextHead}
<body data-view="${options.view}">
  <!-- Google Tag Manager (noscript) -->
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-P92P2ZL4"
  height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
  <!-- End Google Tag Manager (noscript) -->
  <a class="skip" href="#main">Skip to content</a>

  ${header === nextHeader ? nextHeader : nextHeader}

  <main id="main" tabindex="-1">
    ${options.main}
  </main>

  ${footer}

  ${mobile}

  <script src="/script.js?v=dev" defer></script>
</body>
</html>
`;
}

function serviceMain(service) {
  return `<section class="section stone">
        <div class="wrap narrow-page">
          <p class="eyebrow">Service</p>
          <h1>${escapeHtml(service.h1)}</h1>
          ${service.copy.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n          ")}
          ${photoHtml(service.photo, "(max-width: 720px) 100vw, 860px")}
          <h2>Common questions</h2>
          <div class="faq-list">
            ${faqHtml(service.faqs)}
          </div>
          ${ctaBlock()}
          <p class="related-links"><a href="/services">All services</a> · <a href="/service-area">Service area</a> · <a href="/faq">FAQ</a></p>
        </div>
      </section>`;
}

function townMain(town, photo) {
  const creditHtml = town.credit
    ? `<p class="photo-credit">Photo: <a href="${town.credit.page}">${escapeHtml(town.credit.author)}</a>, <a href="${town.credit.licenseUrl}">${escapeHtml(town.credit.license)}</a>. Resized and converted to WebP.</p>`
    : "";
  const projectHtml = town.slug === "martins-point"
    ? `<p>See the Google profile for Croatan Land Services: <a href="${googleReviews}" target="_blank" rel="noopener">Croatan Land Services on Google</a>.</p>`
    : "";
  return `<section class="section stone">
        <div class="wrap narrow-page">
          <p class="eyebrow">Service area</p>
          <h1>${escapeHtml(town.h1)}</h1>
          <p class="lede">${escapeHtml(town.intro)}</p>
          ${projectHtml}
          <figure class="page-photo">
            <img src="${photo.src}" srcset="${photo.srcset}" sizes="(max-width: 720px) 100vw, 860px" alt="${escapeHtml(photo.alt)}" width="${photo.width}" height="${photo.height}" fetchpriority="high" decoding="async">
            <figcaption>${escapeHtml(town.caption)}</figcaption>
          </figure>
          ${creditHtml}
          <h2>Services</h2>
          <p>Croatan Land Services specializes in excavation, grading, land clearing, tree removal, stump grinding, demolition, gravel driveways, debris removal and general site preparation.</p>
          <ul class="link-list">
              ${serviceLinks()}
          </ul>
          <h2>Common questions</h2>
          <div class="faq-list">
            ${faqHtml(["services", "area", "start"])}
          </div>
          ${ctaBlock()}
          <p class="related-links"><a href="/service-area">Service area</a> · <a href="/services">Services</a> · <a href="/estimate">Estimate</a></p>
        </div>
      </section>`;
}

function renderProjects(root) {
  const data = JSON.parse(fs.readFileSync(path.join(root, "projects.json"), "utf8"));
  const items = (data.projects || []).map((project) => {
    const date = project.date ? `<p class="project-date">${escapeHtml(project.date)}</p>` : "";
    return `<article class="project-card">
              <h3>${escapeHtml(project.title)}</h3>
              ${date}
              <p>${escapeHtml(project.summary)}</p>
              <p><a href="${escapeHtml(project.url)}" target="_blank" rel="noopener">View the Google profile</a></p>
            </article>`;
  }).join("\n            ");
  return `<section class="section projects" aria-labelledby="projects-heading">
        <div class="wrap">
          <div class="sec-head">
            <p class="eyebrow">Recent projects</p>
            <h2 id="projects-heading">Recent projects</h2>
          </div>
          <div class="project-list">
            ${items}
          </div>
        </div>
      </section>`;
}

function writePages(root, out, source, version, withAssetVersion) {
  for (const service of services) {
    const preload = service.photo
      ? `<link rel="preload" as="image" href="${service.photo.src}" imagesrcset="${service.photo.srcset}" imagesizes="(max-width: 720px) 100vw, 860px" fetchpriority="high">`
      : "";
    const html = withAssetVersion(pageShell(source, {
      title: service.title,
      description: service.description,
      path: `/${service.slug}`,
      schema: serviceSchema(service),
      view: "services",
      navHref: "/services",
      navTab: "services",
      preload,
      main: serviceMain(service),
    }), version);
    const dir = path.join(out, service.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }

  for (const town of towns) {
    const photo = areaPhoto(town, root);
    const preload = `<link rel="preload" as="image" href="${photo.src}" imagesrcset="${photo.srcset}" imagesizes="(max-width: 720px) 100vw, 860px" fetchpriority="high">`;
    const html = withAssetVersion(pageShell(source, {
      title: town.title,
      description: town.description,
      path: `/areas/${town.slug}`,
      schema: townSchema(town),
      view: "area",
      navHref: "/service-area",
      navTab: "area",
      preload,
      main: townMain(town, photo),
    }), version);
    const dir = path.join(out, "areas", town.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }
}

function sitemapXml() {
  const urls = [
    "/",
    "/services",
    "/about",
    "/service-area",
    "/faq",
    "/estimate",
    ...services.map((service) => `/${service.slug}`),
    ...towns.map((town) => `/areas/${town.slug}`),
  ];
  const body = urls.map((url) => `  <url><loc>${base}${url === "/" ? "/" : url}</loc><lastmod>2026-12-31</lastmod></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

function llmsText() {
  const serviceLines = services.map((service) => `- [${service.name}](${base}/${service.slug}): ${service.copy[0]}`).join("\n");
  const townLines = towns.map((town) => `- [${town.name}](${base}/areas/${town.slug}): ${town.intro}`).join("\n");
  return `# Croatan Land Services

> Locally owned, veteran-owned and insured land services company based in Currituck County, North Carolina.

Croatan Land Services LLC is owned by Tyler Smith. The company specializes in excavation, grading, land clearing, tree removal, stump grinding, demolition, gravel driveways, debris removal and general site preparation.

- Phone: (252) 202-2264
- Email: croatanlandservices@hotmail.com
- Website: https://croatanlandservices.com/
- Legal name: Croatan Land Services LLC
- Service area: Currituck County, the Outer Banks, northeastern North Carolina, and portions of southeastern Virginia. Projects outside the primary service area are considered case by case.
- Customers: homeowners, property managers, general contractors, custom home builders, developers, and commercial clients
- Veteran-owned and insured

## Pages

- [Home](https://croatanlandservices.com/): Croatan Land Services LLC provides excavation, grading, land clearing, tree removal, demolition, and related site work.
- [Services](https://croatanlandservices.com/services): Excavation, grading, land clearing, tree removal, stump grinding, demolition, gravel driveways, debris removal, and site preparation.
- [About](https://croatanlandservices.com/about): Tyler Smith is the owner and founder of Croatan Land Services LLC, based in Currituck County.
- [Service area](https://croatanlandservices.com/service-area): Currituck County, the Outer Banks, northeastern North Carolina, and portions of southeastern Virginia.
- [FAQ](https://croatanlandservices.com/faq): Official answers on services, estimates, permits, deposits, payment, utilities, and the service area.
- [Estimate](https://croatanlandservices.com/estimate): Request an estimate from Croatan Land Services or call (252) 202-2264. The estimate form emails the request to Croatan Land Services. A consultation fee may apply depending on location and complexity.

## Services

${serviceLines}

## Areas

${townLines}
`;
}

module.exports = {
  services,
  towns,
  writePages,
  renderProjects,
  sitemapXml,
  llmsText,
  trustStrip,
  smsPhotos,
};
