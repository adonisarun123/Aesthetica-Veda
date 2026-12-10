# Aesthetica Veda website

The rebuilt website for Aesthetica Veda's skin, hair, dental and plastic surgery clinics in Bengaluru. It follows the
website PRD and the migration workbook. Legacy content was recovered from the archived site and is published without
rewriting. Facts that have not been verified are left out of structured data or labelled; they are not invented.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, React Compiler), TypeScript, Tailwind CSS 4 |
| Database | Neon Postgres via Drizzle ORM (HTTP driver for reads, WebSocket pool for transactions) |
| Hosting (proposed) | Vercel, Node.js runtime, Mumbai/Singapore region close to the Neon database |
| Fonts | Crimson Text via `next/font` (self-hosted at build time, no runtime Google requests) |
| Third parties | None at page load. YouTube loads only after a visitor presses play (`youtube-nocookie.com`) |

## Run it locally

```bash
npm install
cp .env.example .env   # then fill in the values
npm run db:migrate     # apply drizzle/ migrations
npm run db:seed        # import catalogue, clinicians, clinics, guides and pages (idempotent)
npm run dev
```

`.env` is gitignored and must never be committed. Variables:

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string (pages and API) |
| `DATABASE_URL_UNPOOLED` | Neon direct connection string (migrations and seed) |
| `CANONICAL_ORIGIN` | Canonical site origin, default `https://aestheticaveda.com` |
| `STAFF_USER`, `STAFF_PASSWORD` | Interim Basic auth for `/staff` and `/api/staff/*` |
| `JOBS_SECRET` | Bearer token for `POST /api/jobs/dispatch` |
| `RECEPTION_WEBHOOK_URL` | Optional. Chat webhook that receives "new request" alerts (no patient data) |
| `SITE_INDEXABLE` | Set to `true` on production only at cutover. Until then every page is `noindex` and robots.txt disallows all |

## Deployment

Vercel project `aesthetica-veda` (team arun-mahendrans-projects), functions in `sin1` (Singapore) next to the Neon
database. Production: https://aesthetica-veda.vercel.app. Deploy with `vercel deploy --prod`, or connect the GitHub
repository in the Vercel dashboard for automatic deploys. Environment variables are set in the Vercel project, not in
git. Preview deployments currently share the production database; give them a Neon branch before inviting testers.

## What is where

```
content/                 Seed sources: catalogue, clinics, clinicians, pages, legacy extracts
  legacy/*.json          Text recovered from Wayback snapshots, with source URL and SHA-256
scripts/seed.mts         Idempotent content import (never touches requests)
src/db/schema.ts         Data model (PRD section 20)
src/lib/data.ts          Cached public reads; only published rows leave this file
src/lib/requests.ts      Request intake and the staff status workflow
src/lib/schema-org.ts    JSON-LD builders (verified facts only)
src/lib/legacy-redirects.ts  Redirect register for encoded and query-string legacy URLs
src/proxy.ts             Legacy redirects, real 404s for unknown slugs, staff Basic auth
src/app/                 Routes (below)
```

## Routes

| Route | Notes |
| --- | --- |
| `/` | Home: signature services, treatment areas, clinics, clinicians, guides, clinic tour |
| `/skin`, `/hair`, `/plastic-surgery`, `/dental` | Treatment hubs |
| `/{treatment}` | 38 treatment pages at the legacy flat URLs. Overview, videos, FAQs, where to get it |
| `/our-team`, `/our-team/{slug}` | 11 published clinicians. Held people have no URL |
| `/clinics`, `/clinics/{slug}` | Whitefield, HRBR Layout, Koramangala. Sarjapur Road is held |
| `/blog`, `/f/{slug}` | Guides with category filter. Migrated guides are `noindex` until approved |
| `/patient-resources` | Preparing for your visit: what to bring, what happens, questions to ask. Linked after a request |
| `/thank-you` | Every successful request lands here (`?ref=&clinic=&treatment=`). Shows the reference only; noindex |
| `/contact-us#request` | Request form. Accepts `?clinic=`, `?treatment=`, `?clinician=` to preselect |
| `/about`, `/careers`, `/privacy-policy`, `/terms-and-conditions`, `/editorial-policy` | Pages from the `pages` table |
| `/search` | Internal search over names, legacy labels and synonyms ("nose job", "hair fall", "aligners"), tolerant of small typos |
| `/shop`, `/shop/ols/products/*`, `/m/*` | Closed-store notices, so legacy URLs still answer |
| `/staff` | Request queue for reception (Basic auth) |
| `/sitemap.xml`, `/robots.txt` | One sitemap; previews are disallowed in robots |

## Consultation requests

`POST /api/requests` with an `Idempotency-Key` header.

* 201 `{ receipt }` on create. A retry with the same key and body returns 200 with the same receipt.
* 409 when a key is reused with a different body, 422 with field errors, 429 after three requests for one number in
  ten minutes, 503 when storage is unavailable (the form then shows the clinic phone numbers).
* One transaction writes the request, its first status event, the consent record (wording and notice version) and an
  outbox job. Requests carry a `delete_after` date (180 days, to be confirmed by the clinic).
* Staff move requests through New → Assigned → Contact attempted → Reached → Confirmed → Closed, with optimistic
  concurrency on `version` and every move recorded in `request_events`.
* `POST /api/jobs/dispatch` drains the outbox with leases and exponential backoff. Schedule it every minute in
  production (Vercel Schedules or any cron) with `Authorization: Bearer $JOBS_SECRET`. Alerts contain the receipt,
  queue and staff link only.

## Decisions taken where the PRD left a choice

1. **Hosting**: Vercel with Neon Postgres in Singapore. Static pages are prerendered and refreshed hourly; data
   changes can refresh exactly the affected pages through cache tags.
2. **No optional tracking**, so no consent banner. Add analytics only with a consent mechanism.
3. **Unverified facts**: phone numbers, hours and addresses are shown as published on the previous site but are not
   emitted in structured data, and there is no "Open now" badge, until reception verifies them.
4. **Held records** (Blocked rows, people not in the workbook roster, Sarjapur Road, products) are stored but never
   rendered, linked or included in the sitemap.
5. **Guides**: only 5 of 14 could be recovered from public archives. They are live with `noindex` until an editor
   approves them. The other 9 need the original text from the clinic.
6. **Shop**: the GoDaddy store is not migrated. Legacy product and account URLs show a short notice instead of a 404.
7. **Staff access**: interim Basic auth from environment variables. Named accounts, MFA and per-queue roles are
   required before launch.
8. **Notifications**: an outbox with a webhook dispatcher. No email or SMS provider is wired yet.

## Before launch

See [docs/content-review.md](docs/content-review.md) for the full list. The blocking items:

* Rotate the Neon database password (it was shared in chat) and set the new value only in Vercel and local `.env`.
* Clinic operations to verify every phone number, hours, the Koramangala floor, map pins and the central WhatsApp
  number, then set the `*_verified` flags.
* Clinical sign-off for each treatment page and clinician profile; resolve the Blocked roster rows.
* Replace Basic auth on `/staff` with named accounts and MFA.
* Counsel to approve the privacy notice and terms; confirm the request retention period.
* Recover the 9 missing guides and decide on the shop.
* Confirm the canonical origin in Search Console, then point DNS and submit `/sitemap.xml`.
