# Backlog

Open items from the Dec 16, 2026 launch and security review, most important first.

## Before real traffic

- [ ] **Order and quote alerts (Resend).** Without it, new orders and quote requests only show up in the admin.
  1. Create a free account at resend.com and add the domain `fuchsframing.com`.
  2. Resend lists a few DNS records (MX, TXT/SPF, DKIM). Add each one in Cloudflare → DNS, set to **DNS only**.
  3. Once Resend shows the domain as verified, create an API key.
  4. In Vercel (fuchsframing project), add `RESEND_API_KEY` (Sensitive), `NOTIFY_EMAIL` (where alerts go) and `EMAIL_FROM` (e.g. `frames@fuchsframing.com`), then redeploy.
- [ ] **Contact details.** Fill in the contact email and Instagram URL in the admin (Site → Settings). The footer shows nothing until they're set.
- [ ] **Review the policy drafts** in Site → Policies, especially the 14-day return window and the 7-day damage window.
- [ ] **Test the quote → payment link flow in live mode.** Make a test quote, set it to Quoted at $1, pay the link, check the quote shows Paid, then refund.
- [ ] **Analytics and Search Console.** GA4/GTM plus a consent banner; submit `https://fuchsframing.com/sitemap.xml` in Search Console.

## Security

- [ ] **Stripe account cleanup.** One Stripe account serves Fuchs Consulting Group, Kept, FreshBooks, Webflow Ecommerce and Fuchs Framing.
  - Confirm Kept's webhook (`wellkept.app/api/stripe-webhook`) ignores checkouts that aren't Kept's own. It currently receives every frame sale.
  - Delete unused API keys, including the invalid live key ending `FeiP`.
  - Delete the old test-mode webhook pointing at `fuchsframing.vercel.app`.
  - Find out what still uses the 2017 full-access live key.
  - Longer term: give Fuchs Framing its own Stripe account (same login, top-left menu → New account), so checkout stops saying "Fuchs Consulting Group" and the money stays separate.
- [ ] **Separate database login.** fuchsframing, foxgr and the Fuchs Labs site all connect as the `postgres` superuser with the same password. Create a role that can only reach the `fuchsframing` schema, then switch `DATABASE_URI` to it.
- [ ] **Quote form spam protection.** Only a honeypot field today. Add Cloudflare Turnstile (free) or a Vercel firewall rate limit on `/custom-framing`.
- [ ] **Admin login.** Payload has no two-factor login. Use a long, unique password from a password manager.
- [ ] **Shiloh Hub env vars.** `RENTCAST_API_KEY` and `CRON_SECRET` are stored as readable, not Sensitive. Re-add both as Sensitive.
- [ ] **Shared Supabase project, other apps.**
  - Review the 21 `SECURITY DEFINER` functions (`ts_*` for Toolshed, `pb_*` for Persona Builder) that any signed-in user can call. Each should check `auth.uid()`.
  - Turn on leaked-password protection under Auth settings.

## Dependencies

- [ ] Next.js 16.5.2 is out (the site is on 16.5.1).
- [ ] Remove the `dompurify` and `happy-dom` overrides in `package.json` once Payload ships Lexical 0.54 or later.
- [ ] `esbuild` (moderate, via `drizzle-kit`) is dev-only and never deployed. Revisit when Payload updates it.

## Launch

- [ ] Transfer the fuchsframing.com registration from Squarespace to Cloudflare (Squarespace: turn off Domain Lock and copy the auth code; Cloudflare: Domain Registration → Transfer).
- [ ] Squarespace: export old orders and customers, then turn off auto-renew on the website plan. Keep the domain until the transfer finishes.
- [ ] Sales tax: decide on Michigan sales tax (Stripe Tax plus `STRIPE_AUTOMATIC_TAX=true`).
- [ ] Rewrite the generic photo alt text and the placeholder homepage and About copy in the admin.

## Done

- [x] Old Squarespace category links (`/shop/oak`, `/shop/made-to-order`, etc.) redirect to shop filters (Dec 16).
- [x] Order numbers come from a database sequence: no reuse, no collisions (Dec 16).
- [x] Checkout sessions expire after 31 minutes; double-sold one-of-a-kind frames get flagged in the order notes and alert email (Dec 16).
- [x] Shipping & returns and Privacy pages, editable in the admin (Dec 16).

- [x] Customer artwork photos moved to a private bucket, viewable only by logged-in admins (Dec 16).
- [x] Patched `dompurify` and `happy-dom`; blocked SVG uploads; fixed the quote photo size limit; added security headers (Dec 16).
- [x] Database moved to Supabase's transaction pooler, with a smaller connection pool (Dec 16).
