const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const required = [
  "index.html",
  "styles.css",
  "script.js",
  "favicon.png",
  "apple-touch-icon.png",
  "og.jpg",
  "images/logo-dark.png",
  "images/logo-light.png",
  "images/logo-mark-dark.png",
  "images/hero-sunset.jpg",
  "images/skid-steer.jpg",
  "images/excavator.jpg",
  "images/oak-sunset.jpg",
  "images/clearing-pines.jpg",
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
  "c2VwdGlj",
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
  "VmlyZ2luaWE=",
  "MjQvNw==",
  "MjQtNw==",
  "Q29pbmpvY2stb25seQ==",
  "d2FzdGV3YXRlcg==",
  "c2V3YWdl",
  "bGVhY2ggZmllbGQ=",
  "bGVhY2hmaWVsZA==",
].map(decode);

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "public") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const hits = [];
for (const file of walk(root)) {
  const text = fs.readFileSync(file).toString("latin1").toLowerCase();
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
const requiredCopy = [
  "Croatan Land Services",
  "Tyler Smith",
  "(252) 202-2264",
  "tel:+12522022264",
  "croatanlandservices@gmail.com",
  "Currituck County",
  "Outer Banks",
  "Tree Removal",
  "Grading",
  "Demolition",
  "Veteran Owned",
  "Insured",
  "Residential",
  "Commercial",
  "Subcontractor",
];
const missingCopy = requiredCopy.filter((term) => !html.includes(term));
if (missingCopy.length) {
  console.error("Missing required Croatan Land Services copy:\n" + missingCopy.join("\n"));
  process.exit(1);
}

console.log("Croatan Land Services site check passed.");
