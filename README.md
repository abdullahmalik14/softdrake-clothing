# SoftDrake Clothing — premium winter store

A full online store built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**, **Motion** animations and **Supabase (PostgreSQL)**.

- Storefront: home with the animated **hanger rail** gallery, shop (category / size filters, sort, search), product pages (colours, sizes, gallery), bag (saved in the browser), checkout with **Cash on Delivery**, order confirmation, order tracking.
- Admin + CRM at **`/admin`**: dashboard (sales, revenue chart, orders by status, low stock), products (variants, stock, images), categories, orders (status, courier, tracking number, notes), customers (order history, total spend, tags, notes), settings.
- Emails: new-order email to the admin, confirmation to the customer, and status-update emails (via any SMTP).
- Order flow: **Order placed → Confirmed → Packed → Dispatched (courier + tracking no.) → Out for delivery → Delivered**, plus **Cancelled / Returned**. Stock goes down when an order is placed and comes back if it is cancelled or returned.

## Rename the brand — `site.config.json`

Everything about the brand is in **one file**, `site.config.json`:
name, logo text, tagline, hero text, hero / editorial / lookbook photos, rotating announcement messages, contact email/phone, social links (shown in the footer and mobile menu), currency, shipping fee, free-shipping amount, sizes, theme colours, time zone, order number prefix.
Edit it, commit, and Vercel redeploys with the new name.

Shipping fee, free-shipping amount, the top announcement bar and the order-notification email can also be changed live from **Admin → Settings** (these override the file; leave the announcement empty to rotate the messages from the file). Newsletter sign-ups from the footer are listed in **Admin → Settings**.

## Run it on your computer

Requirements: Node.js 20+ and a Supabase project.

```bash
npm install
cp .env.example .env        # then fill in the values
```

In the Supabase dashboard open **SQL Editor**, paste `supabase/schema.sql`, and run it. That creates the tables. Then:

```bash
npm run db:seed             # adds sample winter products (optional)
npm run dev                 # http://localhost:3000  — admin at /admin
```

## Deploy on Vercel (free)

1. **Create a Supabase project** at supabase.com. In **SQL Editor**, paste `supabase/schema.sql` and run it.
2. **Copy the keys**: Project Settings → Data API → Project URL, and Project Settings → API keys → `service_role`. Put them in `.env` (and, for the sample catalogue, run `npm run db:seed`).
3. **Import the repo in Vercel**: vercel.com → Add New → Project → pick `softdrake-clothing` → Framework: Next.js (auto).
4. **Add Environment Variables** in Vercel (Project → Settings → Environment Variables) — see the table below. Use the service role key only as a server variable. Do not prefix it with `NEXT_PUBLIC_`.
5. **Deploy.** Open `https://your-site.vercel.app/admin` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

| Variable | Required | What it is |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Service role key. The server uses it for every database call. |
| `ADMIN_EMAIL` | yes | Admin login email |
| `ADMIN_PASSWORD` | yes | Admin login password (make it long) |
| `AUTH_SECRET` | yes | Random 32+ character secret (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_SITE_URL` | yes | Your live URL, e.g. `https://softdrakeclothing.com` |
| `ADMIN_NOTIFY_EMAIL` | recommended | Who gets the "new order" email |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | optional | Email sending. Without them, orders still work but no emails go out. |

**SMTP examples:** Zoho Mail `smtp.zoho.com` port `465`; Gmail `smtp.gmail.com` port `465` with an *App Password*; Brevo / Resend / Mailgun SMTP also work.

## Product photos

Each product can have image URLs (one per line in Admin → Products). The first photo is the main one; the second shows when a shopper hovers the card. The sample products and categories use free-licence photos from Unsplash and Pexels. If a product has no photo, the store shows a drawn garment in the product colour.

Photos go through Next.js image optimisation. Allowed hosts are set in `next.config.ts` (`images.remotePatterns`): `images.unsplash.com`, `images.pexels.com`, `res.cloudinary.com`, `*.supabase.co`. To use another host, add it there. Photos in the `public/` folder always work.

`NEXT_IMAGE_ALLOW_LOCAL_IP=1` is only for sandboxes whose DNS points public sites at private IPs. Do not set it on Vercel.

## Adding online payments later

Checkout already goes through `lib/payments/index.ts`. Today only `COD` is enabled. To add a gateway (Stripe, PayFast, Safepay, JazzCash…) add a provider there that returns a redirect URL, plus a webhook route that marks the order `PAID`.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start locally |
| `npm run build` | Production build |
| `npm run lint` / `npm run typecheck` | Code checks |
| `npm run db:seed` | Add / refresh sample products (after `supabase/schema.sql` has been run) |
| `node scripts/v3-shots.mjs` | Screenshots of the scroll line-up hero (start / middle / end, desktop + mobile), shop, product and admin (same env vars, plus `OUT`) |
| `node scripts/v2-shots.mjs` | Screenshots + checks every page at 375/768/1280/1440 for sideways scroll and layout shift (same env vars as below, plus `OUT`) |
| `node scripts/e2e-smoke.mjs` | Browser test of the full flow (needs `npx playwright install chromium`; set `BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) |

## Folder guide

```
site.config.json            brand + store settings (edit this to rename)
app/(store)/                storefront pages
app/admin/                  admin panel + CRM
app/actions/                server actions (checkout, tracking, admin)
components/ui/              shadcn-style UI + product-rail-gallery (hanger rail)
components/store/           storefront components
components/admin/           admin components
lib/                        supabase client, auth, mail, payments, orders, settings
supabase/schema.sql         tables and checkout functions — run once in the Supabase SQL editor
scripts/seed.ts             sample winter catalogue
proxy.ts                    protects /admin
```
