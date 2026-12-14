BEGIN;
ALTER TABLE "Post" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
WITH ranked AS (SELECT id, ROW_NUMBER() OVER (ORDER BY COALESCE("publishedAt", "createdAt") DESC, id) AS pos FROM "Post")
UPDATE "Post" SET "sortOrder" = ranked.pos FROM ranked WHERE "Post".id = ranked.id;
ALTER TABLE "PortfolioItem" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "PortfolioItem" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;
WITH ranked AS (SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" DESC, id) AS pos FROM "PortfolioItem")
UPDATE "PortfolioItem" SET "sortOrder" = ranked.pos FROM ranked WHERE "PortfolioItem".id = ranked.id;
ALTER TABLE "Testimonial" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
WITH ranked AS (SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" DESC, id) AS pos FROM "Testimonial")
UPDATE "Testimonial" SET "sortOrder" = ranked.pos FROM ranked WHERE "Testimonial".id = ranked.id;
COMMIT;
