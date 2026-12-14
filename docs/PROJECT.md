# WebSpark360: Project Blueprint

## 1. About the project
WebSpark360 is an IT services startup offering website development, mobile apps, cloud services, Shopify and e-commerce, CRM, chatbots, UI/UX design, AI and automation, SEO and growth, and custom software.

The platform has three parts:
- **Public website:** visitors see services, plans, portfolio, blog, about and contact pages, and can request a quote.
- **Client portal:** clients log in to see projects, invoices, support tickets and files.
- **Admin panel:** you control everything (services, plans, leads, projects, blog, payments) without touching code.

Core principle: services, plans, portfolio, blog and testimonials are stored in the database and edited from the admin panel. Nothing important is hard-coded.

## 2. Domain strategy
- Use `webspark360.com` as the main (canonical) domain.
- Point `webspark360.in` and `webspark360.online` to the same project and set them to 301 redirect to the `.com`.
- Business email on `.com`, e.g., `hello@webspark360.com`.

## 3. Tech stack
- **Framework:** Next.js (App Router) with TypeScript (strict mode).
- **Styling:** Tailwind CSS and shadcn/ui components.
- **Database:** PostgreSQL (Neon or Supabase) with Prisma ORM.
- **Auth:** Auth.js (NextAuth) with email and password, bcrypt hashing, and roles (`ADMIN`, `SALES`, `DEVELOPER`, `CLIENT`).
- **Validation and forms:** Zod and React Hook Form.
- **Email:** Resend.
- **Payments:** Razorpay (India).
- **File storage:** Cloudinary or AWS S3.
- **Hosting:** Vercel.
- **Analytics:** Google Analytics 4 and Google Search Console.

## 4. Folder structure
```
webspark360/
  docs/
    PROJECT.md
    DATABASE.md
    PROGRESS.md
  prisma/
    schema.prisma
    seed.ts
  public/
    images/  icons/  logo/
  src/
    app/
      (public)/
      (auth)/
      (portal)/
      (admin)/
      api/
      layout.tsx
      sitemap.ts
      robots.ts
    components/
      ui/
      layout/
      sections/
      forms/
      admin/
    lib/
      prisma.ts  auth.ts  utils.ts  email.ts  razorpay.ts  validations.ts
    actions/
    types/
    middleware.ts
  .env.example
  .gitignore
  README.md
  package.json
```

## 5. Database tables (summary)
- **User:** `id`, `name`, `email`, `passwordHash`, `role`, `phone`, `createdAt`
- **Service:** `id`, `title`, `slug`, `shortDescription`, `content`, `icon`, `image`, `startingPrice`, `isActive`, `seoTitle`, `seoDescription`, `sortOrder`
- **Plan:** `id`, `name`, `price`, `billingType` (`ONE_TIME` or `MONTHLY`), `description`, `features` (list), `isPopular`, `isActive`, `serviceId` (optional)
- **Lead:** `id`, `name`, `email`, `phone`, `company`, `serviceInterest`, `budget`, `message`, `status` (`NEW`, `CONTACTED`, `WON`, `LOST`), `source`, `createdAt`
- **Project:** `id`, `title`, `clientId`, `serviceId`, `status`, `progress`, `startDate`, `deadline`, `notes`
- **Invoice:** `id`, `projectId`, `clientId`, `amount`, `status` (`PENDING`, `PAID`), `razorpayOrderId`, `razorpayPaymentId`, `dueDate`
- **Ticket:** `id`, `clientId`, `subject`, `message`, `status`, `priority`, `replies`
- **Post (blog):** `id`, `title`, `slug`, `excerpt`, `content`, `coverImage`, `isPublished`, `publishedAt`, `seo fields`
- **PortfolioItem:** `id`, `title`, `slug`, `client`, `summary`, `results`, `images`, `serviceId`, `isFeatured`
- **Testimonial:** `id`, `name`, `role`, `company`, `text`, `rating`, `isActive`
- **Setting:** key and value pairs (`siteName`, `phone`, `email`, `whatsapp`, `socialLinks`, `address`, etc.)

## 6. Rules
1. Services, plans, blog posts, portfolio items and testimonials come from the database. Never hard-code them in pages.
2. Mobile-first, accessible, fast. Target Lighthouse 90 or above.
3. Every admin and portal route and every API route must check the user role on the server.
4. Validate all input with Zod on the server.
5. No secrets in code. Use environment variables and keep `.env.example` updated.
6. Use Server Components by default. Use Client Components only when needed.
7. Every public page exports metadata (title, description, OpenGraph).
8. Keep components small and reusable. No duplicated code.
9. Do ONLY the current step. Do not build ahead.
10. Brand: WebSpark360. Colors: deep navy, electric blue (primary), warm spark orange (accent), white and light gray backgrounds. Font: Inter or Poppins.
