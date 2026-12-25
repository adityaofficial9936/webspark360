#!/usr/bin/env node
import "dotenv/config";
import {
  getIndexNowConfig,
  isIndexNowProduction,
  submitIndexNowBatch,
  validateIndexNowUrls,
} from "../src/lib/indexnow-core.ts";

function parseArgs(argv) {
  const urls = [];
  let dryRun = true;
  let fromSitemap = false;
  let includeWork = false;
  let sitemapUrl = "https://webspark360.com/sitemap.xml";

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--live") {
      dryRun = false;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--from-sitemap") {
      fromSitemap = true;
    } else if (arg === "--include-work") {
      includeWork = true;
    } else if (arg === "--sitemap-url" && argv[i + 1]) {
      sitemapUrl = argv[++i];
    } else if (arg === "--url" && argv[i + 1]) {
      urls.push(argv[++i]);
    } else if (arg === "--help" || arg === "-h") {
      console.log(`
WebSpark360 Manual IndexNow Submission Tool

Usage:
  node scripts/indexnow-submit.mjs [options]

Options:
  --url <https-url>       Add an explicit canonical URL (repeatable)
  --from-sitemap          Fetch eligible public URLs from sitemap.xml
  --include-work          Include https://webspark360.com/work alongside sitemap URLs
  --sitemap-url <url>     Custom sitemap URL (default: https://webspark360.com/sitemap.xml)
  --dry-run               Validate & preview without sending HTTP requests (default)
  --live                  Perform live submission to https://api.indexnow.org/indexnow
  -h, --help              Show this help
      `);
      process.exit(0);
    }
  }

  return { urls, dryRun, fromSitemap, includeWork, sitemapUrl };
}

async function fetchSitemapUrls(sitemapUrl) {
  const res = await fetch(sitemapUrl, {
    headers: { Accept: "application/xml, text/xml" },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch sitemap (${res.status}) from ${sitemapUrl}`);
  }
  const xml = await res.text();
  const matches = Array.from(xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g));
  return matches.map((m) => m[1]);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rawUrls = [...opts.urls];

  if (opts.fromSitemap) {
    console.log(`Fetching sitemap URLs from: ${opts.sitemapUrl}`);
    const sitemapUrls = await fetchSitemapUrls(opts.sitemapUrl);
    rawUrls.push(...sitemapUrls);
  }
  if (opts.includeWork) {
    rawUrls.push("https://webspark360.com/work");
  }

  const { valid, rejected } = validateIndexNowUrls(rawUrls);

  console.log(`\nURL Validation Summary:`);
  console.log(`  Eligible canonical URLs (deduped): ${valid.length}`);
  console.log(`  Rejected/excluded URLs: ${rejected.length}`);
  if (rejected.length > 0) {
    console.log(`  Rejected sample: ${rejected.slice(0, 5).join(", ")}`);
  }

  if (valid.length === 0) {
    console.log("\nNo eligible URLs provided. Pass --url <url> or --from-sitemap.");
    process.exit(1);
  }

  console.log("\nURLs queued:");
  for (const u of valid) {
    console.log(`  - ${u}`);
  }

  const config = getIndexNowConfig();
  if (!config) {
    console.log(
      "\n[DISABLED] Missing or invalid INDEXNOW_KEY / INDEXNOW_KEY_LOCATION / INDEXNOW_HOST=webspark360.com.",
    );
    process.exit(opts.dryRun ? 0 : 1);
  }

  console.log(`\nConfiguration OK: host=${config.host}, keyLocation=<configured>.txt`);

  if (opts.dryRun) {
    console.log("\n[DRY-RUN] No external request sent to api.indexnow.org. Add --live to submit.");
    process.exit(0);
  }

  if (!isIndexNowProduction() && process.env.INDEXNOW_FORCE_CLI !== "1") {
    console.log(
      "\n[BLOCKED] Safety guard prevents live submissions unless NODE_ENV=production & VERCEL_ENV=production (or INDEXNOW_FORCE_CLI=1 is explicitly set by operator).",
    );
    process.exit(1);
  }

  console.log("\nSubmitting batches to https://api.indexnow.org/indexnow ...");
  const result = await submitIndexNowBatch(valid, {
    forceAllowNonProd: process.env.INDEXNOW_FORCE_CLI === "1",
    maxRetries: 2,
    timeoutMs: 10000,
  });

  if (!result.submitted) {
    console.error(`Submission skipped: ${result.skippedReason}`);
    process.exit(1);
  }

  for (const b of result.batches) {
    console.log(
      `  Batch #${b.batchIndex + 1} (${b.count} URLs): HTTP ${b.status} — ${b.meaning}`,
    );
  }

  const allOk = result.batches.every((b) => b.ok);
  process.exit(allOk ? 0 : 1);
}

main().catch((err) => {
  console.error("Manual IndexNow script failed:", err?.message || err);
  process.exit(1);
});
