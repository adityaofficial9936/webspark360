import Link from "next/link";
import { Role } from "@prisma/client";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  MousePointerClick,
  Share2,
  Sparkles,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getAdminBlogAnalyticsData } from "@/lib/blog-data";
import { PHASE_13_PLATFORMS } from "@/lib/blog-social-bridge";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import { StatCard } from "@/components/admin/StatCard";

export const dynamic = "force-dynamic";

export default async function AdminBlogAnalyticsPage() {
  await requireRole([Role.ADMIN, Role.DEVELOPER]);
  const { posts, categories } = await getAdminBlogAnalyticsData();

  const totalViews = posts.reduce((sum, p) => sum + p.viewCount, 0);
  const totalCtas = posts.reduce((sum, p) => sum + p.ctaClickCount, 0);
  const publishedPosts = posts.filter((p) => p.status === "PUBLISHED");
  const indexableCategories = categories.filter((c) => c.isIndexable);

  return (
    <div>
      <BlogAdminNav />
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            SEO Analytics &amp; Attribution
          </h1>
          <p className="mt-1 text-sm text-muted">
            Privacy-safe article views, quotation CTA clicks, SEO health audit, and Phase 13 expansion architecture. Search Console impressions remain in Google Search Console &amp; GA4.
          </p>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Tracked Article Views"
            value={totalViews}
            subtitle="Deduplicated server-side views"
            icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Blog CTA Clicks"
            value={totalCtas}
            subtitle="Clicks toward quotes & services"
            icon={<MousePointerClick className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Published Posts"
            value={publishedPosts.length}
            subtitle={`${posts.length} total articles in studio`}
          />
          <StatCard
            title="Indexable Categories"
            value={`${indexableCategories.length}/${categories.length}`}
            subtitle="Auto-indexed at ≥ 3 published posts"
          />
        </section>

        {/* Per-Post Performance & SEO Health */}
        <section className="overflow-hidden rounded-card border border-border bg-white shadow-xs">
          <div className="border-b border-border px-4 py-3">
            <h2 className="font-heading text-base font-bold text-ink">
              Article Performance &amp; On-Page Health
            </h2>
          </div>
          {posts.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">
              Publish articles to inspect traffic counters, CTA conversions, and on-page metadata diagnostics here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-bg-soft text-xs font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3">Article</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Views</th>
                    <th className="px-4 py-3">CTA Clicks</th>
                    <th className="px-4 py-3">SEO Checks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {posts.map((p) => {
                    const issues: string[] = [];
                    if (!p.seoTitle) issues.push("No custom SEO title");
                    if (!p.seoDescription) issues.push("No meta description");
                    if (p.coverImage && !p.coverImageAlt) issues.push("Missing cover alt");
                    if (p.relatedServices.length === 0) issues.push("No linked service CTA");
                    return (
                      <tr key={p.id} className="hover:bg-bg-soft/40">
                        <td className="px-4 py-3">
                          <Link
                            href={`/admin/blog/${p.id}/edit`}
                            className="font-semibold text-ink hover:text-accent hover:underline"
                          >
                            {p.title}
                          </Link>
                          <p className="font-mono text-xs text-muted">
                            /blog/{p.slug} ({p.status})
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted">
                          {p.category?.name || "—"}
                        </td>
                        <td className="px-4 py-3 font-semibold text-ink">
                          {p.viewCount}
                        </td>
                        <td className="px-4 py-3 font-semibold text-accent">
                          {p.ctaClickCount}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {issues.length === 0 ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Complete
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-700">
                              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                              {issues.join(" · ")}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Phase 13 Future Integration Contracts */}
        <section
          id="phase-13-roadmap"
          className="scroll-mt-20 grid gap-6 lg:grid-cols-2"
        >
          <div className="rounded-card border border-border bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-accent" aria-hidden="true" />
                <h2 className="font-heading text-lg font-bold text-ink">
                  Social Media Publishing
                </h2>
              </div>
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                Planned · Phase 13
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Typed adapter contracts (<code className="font-mono text-xs">src/lib/blog-social-bridge.ts</code>) keep blog articles decoupled from OAuth tokens and publishing queues so published URLs can later syndicate with clean UTM links:
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PHASE_13_PLATFORMS.map((plat) => (
                <span
                  key={plat.id}
                  className="rounded-btn border border-border bg-bg-soft px-3 py-1 text-xs font-medium text-ink"
                >
                  {plat.label}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-border bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" aria-hidden="true" />
                <h2 className="font-heading text-lg font-bold text-ink">
                  AI Content Studio
                </h2>
              </div>
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                Planned · Phase 13
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Future workflow hooks for generating brief outlines, social caption variants, and multi-platform carousel/video scripts strictly from verified WebSpark360 pricing, deliverables, and published articles—always preserving human editorial review before publishing.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
