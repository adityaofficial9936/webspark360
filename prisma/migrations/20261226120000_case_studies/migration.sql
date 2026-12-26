BEGIN;

-- CreateEnum
CREATE TYPE "CaseStudyStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CaseStudyProvenance" AS ENUM ('CLIENT_PROJECT', 'INTERNAL_PLATFORM', 'UI_SHOWCASE', 'EXPERIMENTAL');

-- AlterTable: PortfolioItem (non-destructive additive extension)
ALTER TABLE "PortfolioItem"
    ADD COLUMN "status" "CaseStudyStatus" NOT NULL DEFAULT 'DRAFT',
    ADD COLUMN "provenance" "CaseStudyProvenance" NOT NULL DEFAULT 'CLIENT_PROJECT',
    ADD COLUMN "clientWebsite" TEXT,
    ADD COLUMN "industry" TEXT,
    ADD COLUMN "projectType" TEXT,
    ADD COLUMN "requirements" TEXT,
    ADD COLUMN "challenges" TEXT,
    ADD COLUMN "solution" TEXT,
    ADD COLUMN "approach" TEXT,
    ADD COLUMN "implementedFeatures" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "techStack" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "projectDuration" TEXT,
    ADD COLUMN "completedAt" TIMESTAMP(3),
    ADD COLUMN "featuredImage" TEXT,
    ADD COLUMN "featuredImageAlt" TEXT,
    ADD COLUMN "featuredImageCaption" TEXT,
    ADD COLUMN "screenshots" JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN "beforeAfter" JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN "verifiedOutcomes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "testimonialId" TEXT,
    ADD COLUMN "relatedServices" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "relatedPostIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "seoTitle" TEXT,
    ADD COLUMN "seoDescription" TEXT,
    ADD COLUMN "ogImage" TEXT,
    ADD COLUMN "noindex" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "clientPermissionApproved" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "disclosureNote" TEXT,
    ADD COLUMN "publishedAt" TIMESTAMP(3),
    ADD COLUMN "archivedAt" TIMESTAMP(3),
    ADD COLUMN "viewCount" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "ctaClickCount" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "liveSiteClickCount" INTEGER NOT NULL DEFAULT 0;

-- Backfill existing PortfolioItem rows safely without modifying active behavior
UPDATE "PortfolioItem"
SET "status" = CASE
        WHEN "isActive" = true THEN 'PUBLISHED'::"CaseStudyStatus"
        ELSE 'DRAFT'::"CaseStudyStatus"
    END,
    "featuredImage" = CASE
        WHEN array_length("images", 1) >= 1 THEN "images"[1]
        ELSE NULL
    END,
    "publishedAt" = CASE
        WHEN "isActive" = true THEN "createdAt"
        ELSE NULL
    END;

-- CreateIndex
CREATE INDEX "PortfolioItem_status_publishedAt_idx" ON "PortfolioItem"("status", "publishedAt");
CREATE INDEX "PortfolioItem_provenance_status_idx" ON "PortfolioItem"("provenance", "status");

-- AddForeignKey
ALTER TABLE "PortfolioItem"
    ADD CONSTRAINT "PortfolioItem_testimonialId_fkey"
    FOREIGN KEY ("testimonialId") REFERENCES "Testimonial"("id") ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
