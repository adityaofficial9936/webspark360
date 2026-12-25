#!/usr/bin/env node
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  LEGACY_SERVICE_REDIRECT_MAP,
  SERVICES,
} from "../src/config/services.ts";

const args = new Set(process.argv.slice(2));
const apply = args.has("--apply");
const confirmed = args.has("--confirm-prod");

if (apply && !confirmed) {
  console.error(
    "Refusing to mutate database without explicit --confirm-prod flag alongside --apply.",
  );
  process.exit(1);
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const ONE_TO_ONE_RENAMES = {
  "seo-and-growth": "seo-growth",
  "shopify-and-e-commerce": "shopify-ecommerce",
  "ai-and-automation": "ai-automation",
};

const RETIRED_TO_CANONICAL = {
  "crm-solutions": "crm-chatbots",
  chatbots: "crm-chatbots",
};

async function inspectDependencies() {
  const allRelevantSlugs = Array.from(
    new Set([
      ...SERVICES.map((s) => s.slug),
      ...Object.keys(LEGACY_SERVICE_REDIRECT_MAP),
    ]),
  );

  const rows = await prisma.service.findMany({
    where: { slug: { in: allRelevantSlugs } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      isActive: true,
      startingPrice: true,
      _count: { select: { plans: true, projects: true, portfolioItems: true } },
    },
  });

  const leadGroups = await prisma.lead.groupBy({
    by: ["serviceInterest"],
    _count: true,
  });

  return { rows, leadGroups };
}

async function runDryRun() {
  const { rows, leadGroups } = await inspectDependencies();
  console.log("=== Phase 8.2 Legacy Service Consolidation (DRY-RUN ONLY) ===");
  console.log(`Found ${rows.length} relevant Service rows:\n`);
  for (const r of rows) {
    const legacyTarget = LEGACY_SERVICE_REDIRECT_MAP[r.slug];
    const tag = legacyTarget ? `LEGACY -> ${legacyTarget}` : "CANONICAL";
    console.log(
      `- ${r.slug} (${r.title}) | id=${r.id} | active=${r.isActive} | price=${r.startingPrice} | refs: plans=${r._count.plans}, projects=${r._count.projects}, portfolio=${r._count.portfolioItems} | [${tag}]`,
    );
  }

  console.log("\nLead.serviceInterest distribution (string field, untouched):");
  for (const g of leadGroups) {
    console.log(`- "${g.serviceInterest ?? "(null)"}": ${g._count}`);
  }

  console.log("\nPlanned Non-Destructive Operations (when run with --apply --confirm-prod):");
  for (const [oldSlug, newSlug] of Object.entries(ONE_TO_ONE_RENAMES)) {
    const oldRow = rows.find((r) => r.slug === oldSlug);
    const targetRow = rows.find((r) => r.slug === newSlug);
    if (oldRow && !targetRow) {
      console.log(`  1. Rename Service id=${oldRow.id}: "${oldSlug}" -> "${newSlug}" (FKs preserved in-place)`);
    } else if (oldRow && targetRow) {
      console.log(`  1. Repoint FKs from "${oldSlug}" (${oldRow.id}) to "${newSlug}" (${targetRow.id}) and set legacy isActive=false`);
    }
  }
  const crmCfg = SERVICES.find((s) => s.slug === "crm-chatbots");
  const existingCrmChatbots = rows.find((r) => r.slug === "crm-chatbots");
  console.log(
    existingCrmChatbots
      ? `  2. Ensure canonical "${crmCfg.slug}" (${existingCrmChatbots.id}) isActive=true`
      : `  2. Create canonical Service row "${crmCfg.slug}" ("${crmCfg.title}", ₹${crmCfg.startingPrice})`,
  );
  for (const legacySlug of Object.keys(RETIRED_TO_CANONICAL)) {
    const row = rows.find((r) => r.slug === legacySlug);
    if (row) {
      console.log(
        `  3. Migrate Plan/Project/PortfolioItem FKs from "${legacySlug}" (${row.id}) -> crm-chatbots & set isActive=false (no deletes)`,
      );
    }
  }
  console.log("\n[DRY-RUN COMPLETE] Zero database records were modified.");
}

async function runApply() {
  await prisma.$transaction(
    async (tx) => {
      for (const [oldSlug, newSlug] of Object.entries(ONE_TO_ONE_RENAMES)) {
        const oldRow = await tx.service.findUnique({ where: { slug: oldSlug } });
        if (!oldRow) continue;
        const targetRow = await tx.service.findUnique({ where: { slug: newSlug } });
        if (!targetRow) {
          await tx.service.update({
            where: { id: oldRow.id },
            data: { slug: newSlug },
          });
        } else {
          await tx.plan.updateMany({ where: { serviceId: oldRow.id }, data: { serviceId: targetRow.id } });
          await tx.project.updateMany({ where: { serviceId: oldRow.id }, data: { serviceId: targetRow.id } });
          await tx.portfolioItem.updateMany({ where: { serviceId: oldRow.id }, data: { serviceId: targetRow.id } });
          await tx.service.update({ where: { id: oldRow.id }, data: { isActive: false } });
        }
      }

      const crmCfg = SERVICES.find((s) => s.slug === "crm-chatbots");
      let crmChatbots = await tx.service.findUnique({ where: { slug: "crm-chatbots" } });
      if (!crmChatbots) {
        crmChatbots = await tx.service.create({
          data: {
            slug: crmCfg.slug,
            title: crmCfg.title,
            shortDescription: crmCfg.shortDescription,
            content: `${crmCfg.description}\n\n${crmCfg.bullets.map((b) => `• ${b}`).join("\n")}`,
            icon: crmCfg.icon,
            image: crmCfg.image,
            startingPrice: crmCfg.startingPrice,
            sortOrder: crmCfg.order,
            isActive: true,
          },
        });
      } else if (!crmChatbots.isActive) {
        crmChatbots = await tx.service.update({
          where: { id: crmChatbots.id },
          data: { isActive: true },
        });
      }

      for (const legacySlug of Object.keys(RETIRED_TO_CANONICAL)) {
        const row = await tx.service.findUnique({ where: { slug: legacySlug } });
        if (!row) continue;
        await tx.plan.updateMany({ where: { serviceId: row.id }, data: { serviceId: crmChatbots.id } });
        await tx.project.updateMany({ where: { serviceId: row.id }, data: { serviceId: crmChatbots.id } });
        await tx.portfolioItem.updateMany({ where: { serviceId: row.id }, data: { serviceId: crmChatbots.id } });
        await tx.service.update({ where: { id: row.id }, data: { isActive: false } });
      }
    },
    { timeout: 30000, maxWait: 20000, isolationLevel: "Serializable" },
  );
  console.log("[APPLIED] Non-destructive legacy service consolidation committed.");
}

async function main() {
  if (apply && confirmed) {
    await runApply();
  } else {
    await runDryRun();
  }
}

main()
  .catch((err) => {
    console.error("Consolidation failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
