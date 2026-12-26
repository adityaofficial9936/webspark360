import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { listAdminScheduledAndRecentPosts } from "@/lib/blog-data";
import { MIN_CRON_SECRET_LENGTH } from "@/lib/blog-scheduler-core";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import {
  BlogCalendarClient,
  type CalendarPostRow,
} from "@/components/admin/blog/BlogCalendarClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogCalendarPage() {
  const [session, { scheduled, drafts, recentlyPublished, snapshotMs, schemaReady }] =
    await Promise.all([
      requireRole([Role.ADMIN, Role.DEVELOPER]),
      listAdminScheduledAndRecentPosts(),
    ]);

  const mapRow = (p: (typeof scheduled)[number]): CalendarPostRow => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    categoryName: p.category?.name ?? null,
    authorName: p.author?.name ?? null,
    scheduledAt: p.scheduledAt ? p.scheduledAt.toISOString() : null,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    updatedAt: p.updatedAt.toISOString(),
    isOverdue: Boolean(p.scheduledAt && p.scheduledAt.getTime() <= snapshotMs),
  });

  const cronSecretConfigured =
    (process.env.CRON_SECRET?.trim().length ?? 0) >= MIN_CRON_SECRET_LENGTH;

  return (
    <div>
      <BlogAdminNav />
      <BlogCalendarClient
        scheduled={scheduled.map(mapRow)}
        drafts={drafts.map(mapRow)}
        recentlyPublished={recentlyPublished.map(mapRow)}
        canPublish={session.user.role === Role.ADMIN}
        schemaReady={schemaReady}
        cronSecretConfigured={cronSecretConfigured}
      />
    </div>
  );
}
