# Fuchs Framing

Storefront and admin for fuchsframing.com, replacing Squarespace.

**Stack:** Next.js 16 · Payload CMS 3 (admin at `/admin`) · Supabase (Postgres + image storage) · Stripe Checkout · Vercel · Cloudflare DNS

## What's in it

| Area | Where |
|---|---|
| Products (wood, size, price, sale price, in-stock vs made-to-order vs quote-only, stock count, photos, details, weight in lbs) | `src/collections/Products.ts` |
| Orders, created by the Stripe webhook | `src/collections/Orders.ts` |
| Custom quotes from the form. Set a price, set status to **Quoted**, save, and a Stripe payment link appears for you to send | `src/collections/QuoteRequests.ts` |
| Homepage, About and shop settings (shipping rate, free-shipping threshold, local pickup, "shop closed" switch, announcement bar) | `src/globals/` |
| Storefront pages | `src/app/(frontend)/` |
| Checkout (re-prices the cart from the database, checks stock) | `src/app/(frontend)/actions.ts` |
| Stripe webhook: creates the order, takes sold pieces out of stock, marks quotes paid, emails you | `src/app/(frontend)/webhooks/stripe/route.ts` |
| Old Squarespace URL redirects (`/shop/p/...`, `/custom-framing-grand-rapids`) | `next.config.mjs` |
| SEO: sitemap, robots, Product schema on every product page | `sitemap.ts`, `robots.ts`, product page |

Until photos are uploaded, every product shows a frame drawn in CSS in the matching wood tone, so the site looks finished from day one. Once a product or the homepage has a photo, the photo is used instead.

## Run it locally

```bash
pnpm install
cp .env.example .env        # fill in DATABASE_URI and PAYLOAD_SECRET at minimum
pnpm dev                    # http://localhost:3000, admin at /admin
SEED_ADMIN_EMAIL=you@x.com SEED_ADMIN_PASSWORD=... pnpm seed   # loads the 5 current products
```

## Launch checklist

### 1. Supabase
1. New project (e.g. `fuchsframing`), US East.
2. **Database → Connection string → Transaction pooler** (port 6543) → `DATABASE_URI`.
3. **Storage** → new bucket `media`, set to **Public**.
4. **Storage → S3 Connection** → create an access key → `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
5. `S3_PUBLIC_URL` = `https://<project-ref>.supabase.co/storage/v1/object/public/media`.
6. Create the schema once from your laptop: `pnpm payload migrate:create initial && pnpm payload migrate` (with the Supabase `DATABASE_URI` in `.env`). Then `pnpm seed`.

### 2. Stripe
1. Use **test mode** first. Developers → API keys → `STRIPE_SECRET_KEY`.
2. Developers → Webhooks → add endpoint `https://fuchsframing.com/webhooks/stripe` (use the Vercel preview URL while testing), event `checkout.session.completed` → signing secret → `STRIPE_WEBHOOK_SECRET`.
3. Settings → Emails → turn on **successful payment receipts** (Stripe sends the customer receipt).
4. Optional: turn on **Stripe Tax** for Michigan sales tax, then set `STRIPE_AUTOMATIC_TAX=true`.
5. Test card: `4242 4242 4242 4242`, any future date, any CVC.

### 3. GitHub + Vercel
1. Push this folder to a new repo (`fuchsframing`).
2. Vercel → New Project → import the repo. Framework: Next.js. Add every variable from `.env.example`. Set `NEXT_PUBLIC_SERVER_URL` to the Vercel URL for now.
3. Deploy, log in at `/admin`, upload photos, attach them to products, and fill in Settings (contact email, Instagram URL, shipping rate).
4. Place a test order and send a test quote payment link. Confirm both show up under Orders.

### 4. Move the domain off Squarespace (same route as foxgr.com)
1. In Squarespace: Domains → fuchsframing.com → turn off the domain lock and get the transfer code. Note any email records (MX) you use.
2. Cloudflare → Add site → fuchsframing.com → transfer the registration in.
3. Vercel → Project → Domains → add `fuchsframing.com` and `www.fuchsframing.com`. Create the DNS records Vercel shows in Cloudflare, with **DNS only** (grey cloud).
4. Set `NEXT_PUBLIC_SERVER_URL=https://fuchsframing.com`, redeploy, and point the Stripe webhook at the live domain.
5. Switch Stripe to live keys and a live webhook. Cancel the Squarespace plan only after a real order goes through.
6. Google Search Console: submit `https://fuchsframing.com/sitemap.xml`.

### 5. Email notifications (optional)
Make a Resend account, verify fuchsframing.com (DNS records go in Cloudflare), and set `RESEND_API_KEY`, `EMAIL_FROM` and `NOTIFY_EMAIL`. You'll get an email for each order and quote request.

## Day-to-day
- **New frame:** Admin → Products → Create. Choose "In stock" plus a quantity for one-offs, or "Made to order" with a lead time.
- **Quote request comes in:** open it, enter a price and a customer-facing title, set status to Quoted, save, copy the payment link into your reply. When they pay, it becomes an Order and the quote is marked Paid.
- **Order ships:** set the status and add a tracking number.
- **Going on vacation:** Settings → Shop closed.
