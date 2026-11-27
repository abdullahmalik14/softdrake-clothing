# SoftDrake Clothing — premium winter store

A full online store built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**, **Motion** animations and **Prisma + PostgreSQL**.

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

Requirements: Node.js 20+ and a PostgreSQL database (local, Neon or Supabase).

```bash
npm install
cp .env.example .env        # then fill in the values
npx prisma migrate deploy   # creates the tables
npm run db:seed             # adds sample winter products (optional)
npm run dev                 # http://localhost:3000  — admin at /admin
```

## Deploy on Vercel (free)

1. **Create a database**
   - **Neon** (neon.tech) → New project → copy the *pooled* connection string, or
   - **Supabase** (supabase.com) → New project → Project settings → Database → copy the URI connection string (use the "Transaction pooler" one, port 6543, and add `?pgbouncer=true` at the end).
2. **Create the tables** from your computer once:
   ```bash
   DATABASE_URL="your-connection-string" npx prisma migrate deploy
   DATABASE_URL="your-connection-string" npm run db:seed   # optional sample products
   ```
   (With Supabase, run `migrate deploy` with the *direct* connection string, port 5432.)
3. **Import the repo in Vercel**: vercel.com → Add New → Project → pick `softdrake-clothing` → Framework: Next.js (auto).
4. **Add Environment Variables** in Vercel (Project → Settings → Environment Variables) — see the table below.
5. **Deploy.** Open `https://your-site.vercel.app/admin` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

| Variable | Required | What it is |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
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
| `npm run db:migrate` | Create a new migration after editing `prisma/schema.prisma` |
| `npm run db:deploy` | Apply migrations to a database |
| `npm run db:seed` | Add / refresh sample products |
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
lib/                        db, auth, mail, payments, orders, settings
prisma/                     schema, migrations, seed
proxy.ts                    protects /admin
```
