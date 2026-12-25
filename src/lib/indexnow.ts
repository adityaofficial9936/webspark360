import { after } from "next/server";
import {
  canonicalPublicUrl,
  isIndexNowProduction,
  submitIndexNowBatch,
  validateIndexNowUrls,
} from "@/lib/indexnow-core";

export {
  canonicalPublicUrl,
  getIndexNowConfig,
  isIndexNowProduction,
  submitIndexNowBatch,
  validateIndexNowUrls,
  verifyKeySlug,
} from "@/lib/indexnow-core";

export async function submitIndexNow(urls: string[]) {
  const { valid } = validateIndexNowUrls(urls);
  if (!valid.length) return;
  if (!isIndexNowProduction()) return;

  try {
    const result = await submitIndexNowBatch(valid, {
      timeoutMs: 6000,
      maxRetries: 1,
    });
    for (const batch of result.batches) {
      if (!batch.ok) {
        console.warn(
          `[IndexNow] Batch ${batch.batchIndex} (${batch.count} URLs) status=${batch.status}: ${batch.meaning}`,
        );
      }
    }
  } catch {
    console.warn("[IndexNow] Submission failed safely without interrupting action");
  }
}

/**
 * Schedules IndexNow submission reliably after a Next.js Server Action response on Vercel,
 * falling back cleanly if called outside a request lifecycle.
 */
export function notifyIndexNowPaths(paths: string[]) {
  const urls = paths.map((p) =>
    p.startsWith("https://") ? p : canonicalPublicUrl(p),
  );
  const { valid } = validateIndexNowUrls(urls);
  if (!valid.length || !isIndexNowProduction()) return;

  try {
    after(() => submitIndexNow(valid));
  } catch {
    // Fallback if invoked outside Next.js request scope
    void submitIndexNow(valid);
  }
}
