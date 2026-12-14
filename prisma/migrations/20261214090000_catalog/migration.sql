BEGIN;
-- AlterTable
ALTER TABLE "Plan" ADD COLUMN     "bestFor" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryMax" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "deliveryMin" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "deliveryOpenEnded" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isStartingFrom" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "mailboxes" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "revisionRounds" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "scope" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "slug" TEXT,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "supportDays" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "businessType" TEXT,
ADD COLUMN     "planSlug" TEXT;

-- CreateTable
CREATE TABLE "PlanFeatureRow" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "starter" TEXT NOT NULL,
    "professional" TEXT NOT NULL,
    "premium" TEXT NOT NULL,
    "elite" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanFeatureRow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AddOn" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "unit" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AddOn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarePlan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "features" TEXT[],
    "supportMinutes" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CarePlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TermsSection" (
    "id" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "clauses" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TermsSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InfrastructureTerm" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InfrastructureTerm_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlanFeatureRow_isActive_sortOrder_idx" ON "PlanFeatureRow"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "AddOn_isActive_sortOrder_idx" ON "AddOn"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "CarePlan_isActive_sortOrder_idx" ON "CarePlan"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "TermsSection_number_key" ON "TermsSection"("number");

-- CreateIndex
CREATE INDEX "TermsSection_isActive_sortOrder_idx" ON "TermsSection"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "InfrastructureTerm_isActive_sortOrder_idx" ON "InfrastructureTerm"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Plan_slug_key" ON "Plan"("slug");

-- CreateIndex
CREATE INDEX "Plan_isActive_sortOrder_idx" ON "Plan"("isActive", "sortOrder");


UPDATE "Plan" SET slug = 'legacy-' || id;
ALTER TABLE "Plan" ALTER COLUMN slug SET NOT NULL;
COMMIT;
