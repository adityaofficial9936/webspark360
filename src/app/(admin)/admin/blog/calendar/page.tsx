import Link from "next/link";
import { Role } from "@prisma/client";
import { CalendarDays, CheckCircle2, Clock } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { listAdminScheduledAndRecentPosts } from "@/lib/blog-data";
import { formatIstTimestamp } from "@/lib/blog-workflow";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminBlogCalendarPage() {
  await requireRole([Role.ADMIN, Role.DEVELOPER]);
  const { scheduled, recentlyPublished, schemaReady } =
    await listAdminScheduledAndRecentPosts();

  return (
    <div>
      <BlogAdminNav />
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold text-ink">
              Publishing Calendar
            </h1>
            <p className="mt-1 text-sm text-muted">
              Track upcoming scheduled articles (stored in UTC, shown in IST) and recent live publications.
            </p>
          </div>
          <Button asChild size="sm">
            <Link href="/admin/blog/new">Schedule New Article</Link>
          </Button>
        </div>

        <div className="rounded-card border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-950">
          <strong>Scheduling architecture note:</strong> Scheduled posts store a validated future UTC timestamp and remain protected from public routes until status becomes{" "}
          <code className="font-mono">PUBLISHED</code>. The server promotion utility (<code className="font-mono">promoteDueScheduledPosts</code>) is implemented cleanly in <code className="font-mono">src/lib/blog-data.ts</code>; automated background execution requires adding a secured Vercel Cron route when ready.
        </div>

        {!schemaReady && (
          <div className="rounded-card border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            Extended calendar columns are awaiting database migration (`20261226000000_blog_cms`).
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-card border border-border bg-white shadow-xs">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2 className="font-heading text-base font-bold text-ink">
                Scheduled Queue ({scheduled.length})
              </h2>
            </div>
            <div className="divide-y divide-border">
              {scheduled.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-4 px-4 py-3.5"
                >
                  <div>
                    <Link
                      href={`/admin/blog/${post.id}/edit`}
                      className="font-semibold text-ink hover:text-accent hover:underline"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">
                      {post.category?.name || "Uncategorized"} ·{" "}
                      {post.author?.name || "Unassigned"}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-semibold text-sky-800">
                      {formatIstTimestamp(post.scheduledAt)}
                    </p>
                    <p className="text-[11px] text-muted">IST</p>
                  </div>
                </div>
              ))}
              {scheduled.length === 0 && (
                <div className="p-8 text-center text-sm text-muted">
                  <CalendarDays className="mx-auto mb-2 h-6 w-6 text-muted/70" aria-hidden="true" />
                  No articles currently scheduled.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-card border border-border bg-white shadow-xs">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <h2 className="font-heading text-base font-bold text-ink">
                Recently Published ({recentlyPublished.length})
              </h2>
            </div>
            <div className="divide-y divide-border">
              {recentlyPublished.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-4 px-4 py-3.5"
                >
                  <div>
                    <Link
                      href={`/admin/blog/${post.id}/edit`}
                      className="font-semibold text-ink hover:text-accent hover:underline"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">
                      {post.category?.name || "Uncategorized"} ·{" "}
                      {post.author?.name || "WebSpark360"}
                    </p>
                  </div>
                  <div className="text-right text-xs text-muted">
                    {formatIstTimestamp(post.publishedAt)}
                  </div>
                </div>
              ))}
              {recentlyPublished.length === 0 && (
                <div className="p-8 text-center text-sm text-muted">
                  No published posts yet.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
