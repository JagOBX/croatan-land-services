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

The estimate form does not need this project's own server. The static build posts the request to Web3Forms at `https://api.web3forms.com/submit`. Web3Forms emails the request to `croatanlandservices@hotmail.com`.

The form shows success only when Web3Forms returns `success: true`. Any other response shows the service error with the call and email fallback.

A plain Email us link to `croatanlandservices@hotmail.com` stays on the estimate page and in the footer, so visitors can still write directly.

The Grok Build version can still run `/api/estimate`. The static files in `public/` do not use that route.

## Reviews

The homepage carousel reads Google reviews in this order:

1. If a Featurable widget ID is set, the page requests that widget.
2. If the ID is empty, the request fails, or the request takes longer than about 3 seconds, the carousel uses `/reviews.json`.

Only reviews with a rating of 4 or higher and non-empty text are shown. Review text is shown as written. Names are shown as a first name and last initial. The page does not show a star rating total or a review count.

### Paste the Featurable widget ID

Tyler will create a Featurable widget for the Google Business Profile and send the widget ID.

Paste that ID in `script.js`, on the line that starts with `var FEATURABLE_WIDGET_ID`. It is the only place the ID is stored.

```js
var FEATURABLE_WIDGET_ID = "fb5ee11f-1d4b-459d-908d-5997fe97bfef";
```

Leave the quotes in place and put the ID between them. Then rebuild and publish the site. If the ID is empty, the carousel keeps using `reviews.json`.

The site requests `GET https://api.featurable.com/v1/widgets/{widgetId}`. That is the public widget JSON endpoint. The docs URL `https://featurable.com/api/v1/widgets/{widgetId}` redirects there. No Featurable API key is used in the browser.

The free plan does not require the branded Featurable embed. It does require the "Powered by Featurable" credit, because removing that credit is a paid feature. When the carousel is showing Featurable reviews, the page shows a small "Powered by Featurable" link under the carousel. The free plan allows 1 widget, 15 reviews, and 1 Google Business Profile.

### reviews.json

`reviews.json` is the fallback review file. Keep this shape:

```json
{
  "summary": { "rating": 5.0, "count": 5 },
  "reviews": [
    {
      "id": "david-t",
      "name": "David T.",
      "rating": 5,
      "text": "Exact review text.",
      "source": "Google",
      "date_added": "2026-12-31"
    }
  ]
}
```

- `summary.rating` is the Google rating.
- `summary.count` is the Google review count, including reviews that are not listed in the carousel.
- `id` is a stable slug.
- `name` is the reviewer first name and last initial.
- `rating` is the star rating.
- `text` is the review, copied exactly.
- `source` is `Google`.
- `date_added` is the date the review was added to this file.

## Job photos

Real job photos live in `images/jobs/` as WebP files. `scripts/prepare-job-photos.py` inpaints readable house numbers, plates, and private signs, strips metadata, and writes the responsive sizes. Keep house numbers unreadable if a photo is replaced.

- `images/jobs/hero.webp`
- `images/jobs/grading.webp`
- `images/jobs/land-clearing.webp`
- `images/jobs/tree-removal.webp`
- `images/jobs/gravel-driveway.webp`
- `images/jobs/debris-removal.webp`
- `images/jobs/site-preparation.webp`
- `images/jobs/about.webp`
- `images/jobs/truck-and-trailer.webp`
- `images/jobs/loader-beach-house.webp`
- `images/jobs/driveway-loader.webp`
- `images/jobs/sand-driveway.webp`
