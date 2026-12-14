# WebSpark360 Deployment Guide (Vercel + PostgreSQL)

## 1. Database (Neon or Supabase)
1. Create a PostgreSQL database on Neon or Supabase.
2. Copy the connection string (`DATABASE_URL`).

## 2. Environment Variables on Vercel
Set these in **Vercel Project → Settings → Environment Variables**:
- `DATABASE_URL`
- `AUTH_SECRET` (generate with `openssl rand -base64 32`)
- `NEXT_PUBLIC_SITE_URL` (`https://webspark360.com`)
- `RESEND_API_KEY`
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (use test keys first, switch to live keys after approval)
- `NEXT_PUBLIC_GA_ID` (optional)

## 3. Run Migrations & Seed Admin
```bash
npx prisma migrate deploy
SEED_ADMIN_EMAIL="admin@webspark360.com" SEED_ADMIN_PASSWORD="your-strong-password" npx prisma db seed
```

## 4. Domains & 301 Redirects
1. In **Vercel → Settings → Domains**, add:
   - `webspark360.com` (Primary / Canonical)
   - `www.webspark360.com` → 301 redirect to `webspark360.com`
   - `webspark360.in` → 301 redirect to `webspark360.com`
   - `webspark360.online` → 301 redirect to `webspark360.com`
2. Configure the DNS A/CNAME records shown in Vercel at your domain registrar.

## 5. Google Search Console & Analytics
1. Verify `https://webspark360.com` in Google Search Console.
2. Submit `https://webspark360.com/sitemap.xml`.
3. Add your GA4 Measurement ID to `NEXT_PUBLIC_GA_ID`.

## 6. Pre-Launch Checklist
- [ ] Replace sample services, plans, and policy text with your real business details.
- [ ] Change the seeded admin password to a strong password.
- [ ] Test quote form, Resend emails, login/roles, and Razorpay payment on mobile.
- [ ] Switch Razorpay to live keys only after business approval.
