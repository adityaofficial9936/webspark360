import { revalidatePath } from "next/cache";
import { PostStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { canonicalPublicUrl, submitIndexNow } from "@/lib/indexnow";
import {
  DEFAULT_CRON_BATCH_SIZE,
  processScheduledBatch,
  type DueScheduledPostCandidate,
} from "@/lib/blog-scheduler-core";

export interface ScheduledPublishJobReport {
  checked: number;
  promotedCount: number;
  skippedConcurrentCount: number;
  promotedSlugs: string[];
  revalidatedPaths: string[];
  indexNowAttempted: boolean;
  indexNowUrlsCount: number;
  timestampUtc: string;
}

/**
 * Production cron runner promoting due SCHEDULED articles atomically inside transactions,
 * recording audit revisions, revalidating Next.js routes/sitemap, and submitting IndexNow safely.
 */
export async function runScheduledPublishingJob(params?: {
  batchSize?: number;
  now?: Date;
}): Promise<ScheduledPublishJobReport> {
  const result = await processScheduledBatch({
    batchSize: params?.batchSize ?? DEFAULT_CRON_BATCH_SIZE,
    now: params?.now ?? new Date(),
    store: {
      async findDuePosts(limit, now) {
        const rows = await prisma.post.findMany({
          where: {
            status: PostStatus.SCHEDULED,
            scheduledAt: { lte: now },
          },
          orderBy: [{ scheduledAt: "asc" }],
          take: limit,
          select: {
            id: true,
            slug: true,
            noindex: true,
            scheduledAt: true,
            category: { select: { slug: true } },
          },
        });
        return rows.map((row) => ({
          id: row.id,
          slug: row.slug,
          noindex: row.noindex,
          scheduledAt: row.scheduledAt,
          categorySlug: row.category?.slug ?? null,
        }));
      },

      async promotePostAtomically(candidate: DueScheduledPostCandidate, now: Date) {
        return prisma.$transaction(async (tx) => {
          const updated = await tx.post.updateMany({
            where: {
              id: candidate.id,
              status: PostStatus.SCHEDULED,
              scheduledAt: { lte: now },
            },
            data: {
              status: PostStatus.PUBLISHED,
              isPublished: true,
              publishedAt: candidate.scheduledAt ?? now,
              scheduledAt: null,
            },
          });

          if (updated.count !== 1) return false;

          const latest = await tx.post.findUnique({
            where: { id: candidate.id },
            select: {
              id: true,
              title: true,
              slug: true,
              excerpt: true,
              content: true,
              seoTitle: true,
              seoDescription: true,
            },
          });

          if (latest) {
            await tx.postRevision.create({
              data: {
                postId: latest.id,
                title: latest.title,
                slug: latest.slug,
                excerpt: latest.excerpt,
                content: latest.content,
                seoTitle: latest.seoTitle,
                seoDescription: latest.seoDescription,
                status: PostStatus.PUBLISHED,
                savedById: null,
                savedByName: "Scheduler (Automated)",
                note: `Auto-published on schedule (${candidate.scheduledAt?.toISOString() ?? now.toISOString()})`,
              },
            });
          }

          return true;
        });
      },
    },
  });

  const revalidatedPaths: string[] = [];
  if (result.promotedCount > 0) {
    const targets = new Set<string>([
      "/blog",
      "/sitemap.xml",
      "/admin/blog",
      "/admin/blog/calendar",
      "/admin/blog/analytics",
      ...result.promotedSlugs.map((slug) => `/blog/${encodeURIComponent(slug)}`),
      ...result.promotedCategorySlugs.map(
        (cSlug) => `/blog/category/${encodeURIComponent(cSlug)}`,
      ),
    ]);
    for (const p of targets) {
      try {
        revalidatePath(p);
        revalidatedPaths.push(p);
      } catch {
        // Ignore outside request context
      }
    }
  }

  let indexNowAttempted = false;
  let indexNowUrlsCount = 0;
  if (result.indexNowPaths.length > 0) {
    const urls = result.indexNowPaths.map((p) => canonicalPublicUrl(p));
    indexNowUrlsCount = urls.length;
    indexNowAttempted = true;
    try {
      await submitIndexNow(urls);
    } catch {
      console.warn("[BlogScheduler] IndexNow notify failed without reversing publish.");
    }
  }

  return {
    checked: result.checked,
    promotedCount: result.promotedCount,
    skippedConcurrentCount: result.skippedConcurrentCount,
    promotedSlugs: result.promotedSlugs,
    revalidatedPaths,
    indexNowAttempted,
    indexNowUrlsCount,
    timestampUtc: result.timestampUtc,
  };
}
