# WebSpark360 Database Schema

PostgreSQL database managed via Prisma ORM (`prisma/schema.prisma`).

## Tables & Relations

- **User**: Stores all platform users (`ADMIN`, `SALES`, `DEVELOPER`, `CLIENT`) with `passwordHash`, `role`, and `isActive`. Relations: `projects`, `invoices`, `tickets`.
- **Service**: IT services offered by WebSpark360 (`slug` unique, `startingPrice`, `isActive`, `sortOrder`, SEO fields). Relations: `plans`, `projects`, `portfolioItems`.
- **Plan**: Pricing plans (`ONE_TIME` or `MONTHLY`), `features` array, `isPopular`, `isActive`, optional `serviceId`.
- **Lead**: Quote/contact form submissions with `status` (`NEW`, `CONTACTED`, `WON`, `LOST`), `source`, and `notes`.
- **Project**: Client projects linked to `User` (`clientId`) and optional `Service` (`serviceId`), with `status`, `progress` (0–100), `files` array, and `invoices`.
- **Invoice**: Client invoices linked to `User` (`clientId`) and optional `Project` (`projectId`), storing `amount`, `status` (`PENDING`, `PAID`, `CANCELLED`), and Razorpay IDs (`razorpayOrderId`, `razorpayPaymentId`).
- **Ticket**: Support tickets linked to `User` (`clientId`) with `status`, `priority`, and `replies` JSON array.
- **Post**: Blog posts with `slug` unique, `isPublished`, `publishedAt`, and SEO fields.
- **PortfolioItem**: Case studies with `slug` unique, `client`, `summary`, `results`, `images` array, optional `serviceId`, and `isFeatured`.
- **Testimonial**: Client testimonials with `rating` and `isActive`.
- **Setting**: Key-value configuration pairs (`siteName`, `email`, `phone`, `whatsapp`, `address`, etc.).

## Migration & Seed Commands

```bash
# 1. Create and apply migration
npx prisma migrate dev --name init

# 2. Run the seed script
npx prisma db seed

# 3. Open Prisma Studio to inspect data
npx prisma studio
```
