# Croatan Land Services

Marketing website for Croatan Land Services LLC, a locally owned, veteran-owned and insured land services company based in Currituck County, North Carolina. The site covers excavation, grading, land clearing, tree removal, stump grinding, demolition, gravel driveways, debris removal, and site preparation, and it lets visitors call Tyler Smith or request an estimate.

## Business details

- Owner: Tyler Smith
- Legal name: Croatan Land Services LLC
- Services: Excavation, Grading, Land Clearing, Tree Removal, Stump Grinding, Demolition, Gravel Driveways, Debris Removal, Site Preparation
- Phone: (252) 202-2264
- Email: croatanlandservices@hotmail.com
- Service area: Currituck County, the Outer Banks, northeastern North Carolina, and portions of southeastern Virginia
- Customers: homeowners, property managers, general contractors, custom home builders, developers, and commercial clients

## Local preview

```bash
npm start
```

Then open `http://127.0.0.1:4173`.

## Build

```bash
npm install
npm run build
```

The build checks the site copy and writes the static files to `public/`. That folder is what a static host should publish.

## Static hosting

This site can be hosted as static files, including GitHub Pages, at `croatanlandservices.com`.

1. Run `npm run build`.
2. Publish the contents of `public/`.
3. Point the custom domain at that host.

The estimate form does not need this project's own server. The static build posts the request to FormSubmit at `https://formsubmit.co/ajax/croatanlandservices@hotmail.com`. FormSubmit emails the request to `croatanlandservices@hotmail.com`.

The first submission triggers a one-time FormSubmit activation email to `croatanlandservices@hotmail.com`. Tyler must open that email and click the activation link before later estimate requests are delivered. Until that activation is done, the form tells the visitor the request was received and that form setup is still being finished, and it keeps the call and email fallback on screen. A confirmed submission shows the sent state. A network or service error shows the call and email fallback.

After activation, FormSubmit can replace the visible email address in the form endpoint with a random alias. If that happens, update the FormSubmit URL in `script.js` to the alias FormSubmit provides, then rebuild.

A plain Email us link to `croatanlandservices@hotmail.com` stays on the estimate page and in the footer, so visitors can still write directly.

The Grok Build version can still run `/api/estimate`. The static files in `public/` do not use that route.

## Job photos

Real job photos live in `images/jobs/` as WebP files. `scripts/prepare-job-photos.py` blurs readable house numbers, strips metadata, and writes the responsive sizes. Keep house numbers unreadable if a photo is replaced.

- `images/jobs/hero.webp`
- `images/jobs/grading.webp`
- `images/jobs/land-clearing.webp`
- `images/jobs/tree-removal.webp`
- `images/jobs/gravel-driveway.webp`
- `images/jobs/debris-removal.webp`
- `images/jobs/site-preparation.webp`
- `images/jobs/about.webp`
