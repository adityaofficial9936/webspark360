import crypto from "node:crypto";

export const DEFAULT_CRON_BATCH_SIZE = 10;
export const MAX_CRON_BATCH_SIZE = 25;
export const MIN_CRON_SECRET_LENGTH = 16;

export type CronAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

function sha256Digest(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

/**
 * Verifies Bearer CRON_SECRET using constant-time SHA-256 comparison.
 * Fails closed (503) if CRON_SECRET is missing or too weak, and 401 if caller token fails.
 */
export function verifyCronAuthorization(
  authorizationHeader: string | null | undefined,
  configuredSecret: string | undefined,
): CronAuthResult {
  const secret = configuredSecret?.trim() || "";
  if (secret.length < MIN_CRON_SECRET_LENGTH) {
    return {
      ok: false,
      status: 503,
      error: "Cron scheduler is not configured securely on the server.",
    };
  }

  const raw = authorizationHeader?.trim() || "";
  const match = raw.match(/^Bearer\s+(.+)$/i);
  const providedToken = match?.[1]?.trim() || "";
  if (!providedToken) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  const expectedDigest = sha256Digest(secret);
  const providedDigest = sha256Digest(providedToken);
  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  return { ok: true };
}

export interface DueScheduledPostCandidate {
  id: string;
  slug: string;
  noindex: boolean;
  scheduledAt: Date | null;
  categorySlug: string | null;
}

export interface ScheduledBatchStore {
  findDuePosts(limit: number, now: Date): Promise<DueScheduledPostCandidate[]>;
  promotePostAtomically(candidate: DueScheduledPostCandidate, now: Date): Promise<boolean>;
}

export interface ScheduledBatchResult {
  checked: number;
  promotedCount: number;
  skippedConcurrentCount: number;
  promotedSlugs: string[];
  promotedCategorySlugs: string[];
  indexNowPaths: string[];
  timestampUtc: string;
}

/**
 * Executes a bounded, concurrency-safe scheduled publication sweep.
 * Refuses to promote any record whose scheduledAt > now, even if returned unexpectedly by store.
 */
export async function processScheduledBatch(params: {
  store: ScheduledBatchStore;
  batchSize?: number;
  now?: Date;
}): Promise<ScheduledBatchResult> {
  const now = params.now ?? new Date();
  const boundedLimit = Math.min(
    MAX_CRON_BATCH_SIZE,
    Math.max(1, Math.floor(params.batchSize ?? DEFAULT_CRON_BATCH_SIZE)),
  );

  const due = await params.store.findDuePosts(boundedLimit, now);
  const promotedSlugs: string[] = [];
  const categorySet = new Set<string>();
  const indexNowPathSet = new Set<string>();
  let skippedConcurrentCount = 0;

  for (const candidate of due) {
    if (!candidate.scheduledAt || candidate.scheduledAt.getTime() > now.getTime()) {
      skippedConcurrentCount += 1;
      continue;
    }

    const won = await params.store.promotePostAtomically(candidate, now);
    if (!won) {
      skippedConcurrentCount += 1;
      continue;
    }

    promotedSlugs.push(candidate.slug);
    if (candidate.categorySlug) {
      categorySet.add(candidate.categorySlug);
    }
    if (!candidate.noindex) {
      indexNowPathSet.add("/blog");
      indexNowPathSet.add(`/blog/${encodeURIComponent(candidate.slug)}`);
    }
  }

  return {
    checked: due.length,
    promotedCount: promotedSlugs.length,
    skippedConcurrentCount,
    promotedSlugs,
    promotedCategorySlugs: Array.from(categorySet),
    indexNowPaths: Array.from(indexNowPathSet),
    timestampUtc: now.toISOString(),
  };
}
