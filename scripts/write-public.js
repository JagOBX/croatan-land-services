const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const out = path.join(root, "public");

const files = [
  "index.html",
  "styles.css",
  "script.js",
  "favicon.png",
  "apple-touch-icon.png",
  "og.jpg",
];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(out, file));
}

fs.cpSync(path.join(root, "images"), path.join(out, "images"), { recursive: true });

if (!fs.existsSync(path.join(out, "index.html"))) {
  console.error("Build did not write public/index.html");
  process.exit(1);
}

console.log("Wrote static site to public/");
