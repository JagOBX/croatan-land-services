# Croatan Land Services

Professional marketing website for Croatan Land Services, a veteran-owned and insured land contractor serving Currituck County and the Outer Banks.

## Business details

- Owner: Tyler Smith
- Services: Tree Removal, Grading, Clearing, Demolition
- Phone: (252) 202-2264
- Email: croatanlandservices@gmail.com
- Service area: Currituck County & Outer Banks, NC
- Work types: Residential, Commercial, Subcontractor Work

## Local preview

```bash
npm start
```

Then open `http://127.0.0.1:4173`.

Estimate requests post to `/api/estimate`. The server stores each lead and emails `croatanlandservices@gmail.com` when `RESEND_API_KEY` is set. Without that key, the form still saves the lead locally and the confirmation tells the visitor to call or send the prefilled email.

## Job photos

Replace these files to drop in real job photos. Keep the same filenames:

- `images/jobs/hero.webp`
- `images/jobs/tree-removal.webp`
- `images/jobs/grading.webp`
- `images/jobs/land-clearing.webp`
- `images/jobs/demolition.webp`

## Build

```bash
npm run build
```

This checks the site copy, writes the public files, and applies database migrations when `DATABASE_URL` is set.
