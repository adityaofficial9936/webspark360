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

## Section 13 catalog

- Plan slugs identify packages. Prices are whole INR. Delivery is in working days and support in days. Elite uses deliveryOpenEnded for 45+ days. Zero mailboxes means optional setup.
- PlanFeatureRow stores ordered comparison labels with starter, professional, premium and elite values.
- AddOn stores starting fees and optional units. CarePlan stores monthly prices, features and support minutes.
- InfrastructureTerm stores individual provider conditions. TermsSection stores numbered groups of clauses.
- Lead retains optional planSlug and businessType. Setting values are strings. Parse paymentSplit and redirectDomains as JSON arrays and compare taxEnabled explicitly with `"true"`.
- Filter on isActive and order by sortOrder. Archived legacy plans retain their IDs. The first seed archives matching demo plans and testimonials and replaces known placeholder settings. The catalogSeedVersion marker prevents repeating that conversion.
- Stable IDs, slugs, term numbers and setting keys prevent duplicate inserts. Deactivate unwanted defaults to preserve their state on reseed. Deleting a seeded record or changing a seed key can cause it to be recreated.

## Setup

Use Node 22.16 or later and configure DATABASE_URL in .env. For a new database set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in the environment before seeding. Use a unique password of at least 12 characters and at most 72 UTF-8 bytes. Existing admins retain their credentials. Remove bootstrap credentials after setup.

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npx prisma studio
```

## M5 content controls

Migration 20261214110000_admin_order adds sortOrder to Post, PortfolioItem and Testimonial. PortfolioItem.isActive controls publication independently from homepage placement. Post.isPublished controls blog visibility. Existing portfolio records remain active.

The application and seed default to the public schema. DATABASE_SCHEMA selects a separately provisioned PostgreSQL schema for isolated tests. Prisma CLI migrations still use DATABASE_URL.

The four comparison columns use the plan slugs starter, professional, premium and elite. Changing these slugs also changes quote links and removes the renamed package from its original comparison column. Website plans must be active, one-time and associated with the active website-development service.

## M6 quotations

QuoteSequence increments by India calendar year in the transaction that creates each Quote. The reference is unique. QuoteItem.amount is a unit price in whole INR. Quote.total is the sum of price times quantity. QuoteMilestone.amount stores the installment, with the final one taking the remainder. The split comes from Settings when saving a draft.

Drafts retain their issue date across edits. A save snapshots active terms, infrastructure and business contact details. Saved scope, line items, delivery and milestones remain independent of later plan edits. Expiry runs on quotation list, detail, download and action access. Drafts and sent quotes expire after the final valid day in India. Accepted and rejected decisions are final.

ADMIN and SALES may record an offline decision or send via Resend. The send action records the provider ID and timestamp on success. Check the provider log before retrying an uncertain send. Conversion is atomic and limited to one project per quote. It reuses an active client by email or creates one with an unshared random password hash. A staff or disabled account cannot be reused. Only the advance invoice is immediately due. The other two dates are unset pending their delivery milestones. Client onboarding belongs to M7.
