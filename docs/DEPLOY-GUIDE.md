# WebSpark360 — Full Deployment Guide

Architecture: **one Next.js 16 app** (frontend + backend/API in a single
repo, no separate backend server) · **Neon PostgreSQL** (Prisma) ·
**Vercel** hosting · **Resend** email · **Razorpay** payments.

> ⚠️ **Before deploying:** finish and commit M7 (client portal/payments).
> It is currently implemented and its migration is applied, but the code is
> still uncommitted (`git status` shows ~29 changed/new files on top of the
> M6 checkpoint `90c119d`). Deploying now would ship M6 only.

Full key list with “get it here” links: [`/.env.example`](../.env.example).
Existing [`docs/DEPLOYMENT.md`](./DEPLOYMENT.md) is the short version; this
file is the complete click-by-click version.

---

## Step 0 — Keys you must obtain first (direct links)

| # | Key | Where to get it | Notes |
|---|-----|-----------------|-------|
| 1 | `DATABASE_URL` | https://console.neon.tech/ → your project → **Connect** | ✅ Already set. Reuse this same Neon project for production. |
| 2 | `AUTH_SECRET` | Generate locally: `openssl rand -base64 32` | ✅ Already set locally. For Vercel you may reuse it or generate a fresh one. Never paste it in chat/email. |
| 3 | `RESEND_API_KEY` | https://resend.com/api-keys → **Create API Key** | ❌ **Missing — create it.** |
| 4 | `RESEND_FROM_EMAIL` + domain verify | https://resend.com/domains → **Add Domain** `webspark360.com`, add the DNS records shown at your registrar, wait for “Verified” | ❌ **Missing.** Until verified, Resend only allows `onboarding@resend.dev` to your own account email. Format: `WebSpark360 <hello@webspark360.com>` |
| 5 | `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | https://dashboard.razorpay.com/app/keys (toggle **Test Mode** ON first) | ❌ **Missing — create TEST keys first.** Live keys need KYC/activation at https://dashboard.razorpay.com/app/settings |
| 6 | `NEXT_PUBLIC_GA_ID` | https://analytics.google.com/ → Admin → Data Streams → Web stream → Measurement ID `G-…` · guide: https://support.google.com/analytics/answer/1008080 | Optional. Must be set **before** Vercel build (it is baked in at build time). |
| 7 | Google Search Console | https://search.google.com/search-console → Add property `webspark360.com` | After deploy: verify + submit `https://webspark360.com/sitemap.xml` |

**Do not send secrets in chat.** Paste keys only into (a) your local
`.env.local` and (b) Vercel Environment Variables.

## Step 1 — Push the repo to GitHub (no remote exists yet)

```bash
# create an empty PRIVATE repo named webspark360 on github.com first, then:
git remote add origin git@github.com:<your-username>/webspark360.git
git push -u origin master
```

## Step 2 — Create the Vercel project

1. https://vercel.com/new → **Import** your GitHub repo.
2. Framework preset: **Next.js** (auto-detected). Root directory: `./`.
   Build command: `npm run build` (default). Do **not** add a separate
   install step — Vercel runs `npm install` automatically.
3. Before the first deploy, add every env var from Step 0 in
   **Settings → Environment Variables** (Production + Preview):
   `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL=https://webspark360.com`,
   `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RAZORPAY_KEY_ID`,
   `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_WHATSAPP_NUMBER`.

## Step 3 — Database migrations + admin seed (one time)

From your machine, pointing at the production Neon `DATABASE_URL`:

```bash
npx prisma migrate deploy
SEED_ADMIN_EMAIL="admin@webspark360.com" SEED_ADMIN_PASSWORD="<strong-password>" npx prisma db seed
```

Then rotate that admin password after first login
(Admin → Users). The catalog seed (plans/services/prices) is idempotent —
safe to re-run; it will not duplicate records.

## Step 4 — Domains + redirects (Vercel → Settings → Domains)

Add all four, mark `webspark360.com` **Primary**:

| Domain | Setting |
|--------|---------|
| `webspark360.com` | Primary / canonical |
| `www.webspark360.com` | 301 redirect → `webspark360.com` |
| `webspark360.in` | 301 redirect → `webspark360.com` |
| `webspark360.online` | 301 redirect → `webspark360.com` |

Add the A/CNAME records Vercel shows at your registrar (same place where
you added the Resend DNS records in Step 0.4). The app’s proxy also 301s
`.in`/`.online` in production as a safety net.

## Step 5 — First production deploy

Vercel **Deployments → Deploy** (or push to `master`; every push auto-deploys).
Wait for “Ready”, then open `https://webspark360.com`.

## Step 6 — Post-launch verification (in this order)

1. `/` , `/pricing` (₹7,999 / ₹13,999 / ₹22,999 / ₹34,999), `/services`,
   `/contact` load; submit the quote form → lead appears in **Admin → Leads**
   and both Resend emails arrive.
2. `/login` → admin login works; change a price in **Admin → Plans** →
   confirm it changes on `/pricing` and in the plans PDF (`/pricing/download`).
3. Quotation flow: Admin → Quotes → create → download PDF → send (Resend).
4. Payments: with Razorpay **test** keys, pay a test invoice in the client
   portal; confirm invoice flips to Paid and the receipt email arrives.
   Only then switch Vercel env vars to **live** Razorpay keys + redeploy.
5. Search Console: verify domain, submit `/sitemap.xml`.
6. GA4: https://analytics.google.com realtime shows your visit (needs
   rebuild after setting `NEXT_PUBLIC_GA_ID`).

## Step 7 — Going forward (updates)

- Code: `git push` to `master` → Vercel auto-builds. Never edit production
  code directly on Vercel.
- Schema changes: `npx prisma migrate dev --name <change>` locally, commit
  the migration, then `npx prisma migrate deploy` against prod Neon.
- Key rotation: update in Vercel env vars → **Redeploy** (env changes do
  not apply to an existing deployment).

## Pre-launch checklist

- [ ] M7 finished, tested (client signup → quote accept → invoice → test
      payment → ticket reply), and committed
- [ ] Resend domain verified; test email received
- [ ] Razorpay test payment verified end-to-end; live keys only after KYC
- [ ] Admin password changed from seed value; strong passwords everywhere
- [ ] Privacy/refund policy drafts reviewed (Admin → Terms)
- [ ] Real blog/portfolio content added (Admin), no placeholder content
- [ ] `NEXT_PUBLIC_SITE_URL` = `https://webspark360.com` in Vercel
- [ ] Sitemap submitted in Search Console; GA4 firing
