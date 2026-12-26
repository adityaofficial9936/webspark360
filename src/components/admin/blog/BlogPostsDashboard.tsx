"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  Archive,
  CalendarClock,
  CheckCircle2,
  Copy,
  Eye,
  FileEdit,
  FilePlus2,
  Globe,
  Search,
  Trash2,
} from "lucide-react";
import {
  deleteBlogPostAction,
  duplicateBlogPostAction,
  transitionBlogPostStatusAction,
} from "@/actions/blog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { StatCard } from "@/components/admin/StatCard";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/input";
import { formatIstTimestamp, type BlogPostStatus } from "@/lib/blog-workflow";

export interface AdminBlogListRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: BlogPostStatus;
  isPublished: boolean;
  publishedAt: string | Date | null;
  scheduledAt: string | Date | null;
  updatedAt: string | Date;
  readingTimeMin: number;
  viewCount: number;
  ctaClickCount: number;
  primaryKeyword: string | null;
  noindex: boolean;
  isFeatured: boolean;
  author: { id: string; name: string; designation: string } | null;
  category: { id: string; name: string; slug: string } | null;
  _count: { revisions: number; tags: number };
}

interface BlogPostsDashboardProps {
  stats: {
    total: number;
    published: number;
    drafts: number;
    scheduled: number;
    archived: number;
    schemaReady: boolean;
  };
  posts: AdminBlogListRow[];
  totalFiltered: number;
  page: number;
  totalPages: number;
  filters: {
    q: string;
    status: string;
    categoryId: string;
    authorId: string;
  };
  categories: Array<{ id: string; name: string }>;
  authors: Array<{ id: string; name: string }>;
  canDelete: boolean;
  canPublish: boolean;
}

const STATUS_BADGE_MAP: Record<BlogPostStatus, { label: string; cls: string }> = {
  PUBLISHED: {
    label: "Published",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  SCHEDULED: {
    label: "Scheduled",
    cls: "border-sky-200 bg-sky-50 text-sky-800",
  },
  DRAFT: {
    label: "Draft",
    cls: "border-slate-200 bg-slate-100 text-slate-700",
  },
  ARCHIVED: {
    label: "Archived",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
  },
};

export function BlogPostsDashboard({
  stats,
  posts,
  totalFiltered,
  page,
  totalPages,
  filters,
  categories,
  authors,
  canDelete,
  canPublish,
}: BlogPostsDashboardProps) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(filters.q);
  const [statusFilter, setStatusFilter] = useState(filters.status);
  const [categoryFilter, setCategoryFilter] = useState(filters.categoryId);
  const [authorFilter, setAuthorFilter] = useState(filters.authorId);
  const [pending, startTransition] = useTransition();
  const [toastMsg, setToastMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminBlogListRow | null>(null);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        filters.q || filters.status || filters.categoryId || filters.authorId,
      ),
    [filters],
  );

  function pushFilters(nextPage = 1, override?: Partial<typeof filters>) {
    const q = override?.q !== undefined ? override.q : searchText;
    const status = override?.status !== undefined ? override.status : statusFilter;
    const categoryId =
      override?.categoryId !== undefined ? override.categoryId : categoryFilter;
    const authorId =
      override?.authorId !== undefined ? override.authorId : authorFilter;

    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (status) params.set("status", status);
    if (categoryId) params.set("categoryId", categoryId);
    if (authorId) params.set("authorId", authorId);
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    router.push(qs ? `/admin/blog?${qs}` : "/admin/blog");
  }

  function handleTransition(id: string, nextStatus: BlogPostStatus) {
    setErrorMsg("");
    startTransition(async () => {
      const res = await transitionBlogPostStatusAction(id, nextStatus);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg(`Post updated to ${nextStatus.toLowerCase()}.`);
      router.refresh();
    });
  }

  function handleDuplicate(id: string) {
    setErrorMsg("");
    startTransition(async () => {
      const res = await duplicateBlogPostAction(id);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Created editable draft copy.");
      if (res?.id) {
        router.push(`/admin/blog/${res.id}/edit`);
      } else {
        router.refresh();
      }
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setErrorMsg("");
    startTransition(async () => {
      const res = await deleteBlogPostAction(targetId);
      setDeleteTarget(null);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Article permanently deleted.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {!stats.schemaReady && (
        <div
          role="alert"
          className="rounded-card border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <p className="font-semibold">
            Database migration pending for extended Blog CMS fields
          </p>
          <p className="mt-1 text-xs leading-relaxed">
            Legacy post rows remain readable safely. Once approved, apply{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
              prisma/migrations/20261226000000_blog_cms/migration.sql
            </code>{" "}
            to enable categories, authors, scheduling, tags, and revisions.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
            Blog &amp; Content Studio
          </h1>
          <p className="mt-1 text-sm text-muted">
            Write buyer-focused technical guides, connect internal service pages,
            and monitor indexing readiness.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/blog" target="_blank" rel="noopener noreferrer">
              <Globe className="h-4 w-4" aria-hidden="true" />
              View Public Blog
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/blog/new">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Create New Post
            </Link>
          </Button>
        </div>
      </div>

      <section
        aria-label="Article summary counters"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          title="Total Articles"
          value={stats.total}
          subtitle={`${stats.archived} archived`}
          icon={<FileEdit className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Published"
          value={stats.published}
          subtitle="Live & indexed if noindex=false"
          icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Drafts"
          value={stats.drafts}
          subtitle="Protected from public crawling"
          icon={<FilePlus2 className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Scheduled"
          value={stats.scheduled}
          subtitle="Queued with UTC+IST timestamp"
          icon={<CalendarClock className="h-5 w-5" aria-hidden="true" />}
        />
      </section>

      <section className="rounded-card border border-border bg-white p-4 shadow-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushFilters(1);
          }}
          className="grid gap-3 md:grid-cols-12 md:items-end"
        >
          <div className="md:col-span-4">
            <Input
              label="Search posts"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Title, slug, or keyword..."
            />
          </div>
          <div className="md:col-span-2">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                pushFilters(1, { status: e.target.value });
              }}
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select
              label="Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                pushFilters(1, { categoryId: e.target.value });
              }}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select
              label="Author"
              value={authorFilter}
              onChange={(e) => {
                setAuthorFilter(e.target.value);
                pushFilters(1, { authorId: e.target.value });
              }}
            >
              <option value="">All Authors</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" size="sm" className="flex-1">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Filter
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchText("");
                  setStatusFilter("");
                  setCategoryFilter("");
                  setAuthorFilter("");
                  router.push("/admin/blog");
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </form>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-btn border border-danger/40 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
        >
          {errorMsg}
        </div>
      )}

      <section className="overflow-hidden rounded-card border border-border bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-ink">
            Articles ({totalFiltered})
          </p>
          <p className="text-xs text-muted">
            Page {page} of {totalPages}
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-heading text-lg font-bold text-ink">
              {hasActiveFilters ? "No matching articles found" : "No articles created yet"}
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              {hasActiveFilters
                ? "Try clearing filters or searching with another keyword."
                : "Start writing your first honest, buyer-focused article for WebSpark360. Public `/blog` automatically remains noindex until at least one article is published."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/admin/blog")}
                >
                  Clear Filters
                </Button>
              ) : (
                <Button asChild>
                  <Link href="/admin/blog/new">Write First Article</Link>
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-bg-soft text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Article</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Category &amp; Author</th>
                  <th className="px-4 py-3">Read / Views</th>
                  <th className="px-4 py-3">Updated (IST)</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {posts.map((post) => {
                  const statusCfg = STATUS_BADGE_MAP[post.status] ?? STATUS_BADGE_MAP.DRAFT;
                  return (
                    <tr key={post.id} className="hover:bg-bg-soft/50">
                      <td className="px-4 py-3.5 align-top">
                        <div className="max-w-sm space-y-1">
                          <Link
                            href={`/admin/blog/${post.id}/edit`}
                            className="font-semibold text-ink hover:text-accent hover:underline"
                          >
                            {post.title}
                          </Link>
                          <p className="font-mono text-xs text-muted">
                            /blog/{post.slug}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {post.isFeatured && (
                              <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                                Featured
                              </span>
                            )}
                            {post.noindex && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                noindex
                              </span>
                            )}
                            {post.primaryKeyword && (
                              <span className="rounded bg-bg-soft px-1.5 py-0.5 text-[10px] text-muted">
                                KW: {post.primaryKeyword}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusCfg.cls}`}
                        >
                          {statusCfg.label}
                        </span>
                        {post.status === "SCHEDULED" && post.scheduledAt && (
                          <p className="mt-1 text-[11px] text-muted">
                            {formatIstTimestamp(post.scheduledAt)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs">
                        <p className="font-medium text-ink">
                          {post.category?.name || "Uncategorized"}
                        </p>
                        <p className="mt-0.5 text-muted">
                          {post.author?.name || "Unassigned author"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-muted">
                        <p>{post.readingTimeMin} min read</p>
                        <p className="mt-0.5">
                          {post.viewCount} views · {post.ctaClickCount} CTAs
                        </p>
                        <p className="mt-0.5">{post._count.revisions} rev</p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-muted">
                        {formatIstTimestamp(post.updatedAt)}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Link
                            href={`/admin/blog/${post.id}/edit`}
                            className="inline-flex h-8 items-center gap-1 rounded-btn border border-border bg-white px-2.5 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                          >
                            <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Link>
                          <Link
                            href={`/blog/preview/${post.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-btn border border-border bg-white px-2.5 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                            title="Staff draft preview"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Preview
                          </Link>
                          {canPublish &&
                            (post.status === "PUBLISHED" ? (
                              <button
                                type="button"
                                disabled={pending}
                                onClick={() => handleTransition(post.id, "ARCHIVED")}
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-border bg-white px-2.5 text-xs font-medium text-amber-800 hover:border-amber-400 disabled:opacity-50"
                                title="Archive without breaking revision history"
                              >
                                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                                Archive
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={pending}
                                onClick={() => handleTransition(post.id, "PUBLISHED")}
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                              >
                                Publish
                              </button>
                            ))}
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => handleDuplicate(post.id)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-border bg-white px-2 text-xs text-muted hover:text-ink disabled:opacity-50"
                            title="Duplicate as Draft"
                            aria-label={`Duplicate ${post.title}`}
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          {canDelete && (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() => setDeleteTarget(post)}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-border bg-white px-2 text-xs text-danger hover:border-danger disabled:opacity-50"
                              title="Delete permanently"
                              aria-label={`Delete ${post.title}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => pushFilters(page - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => pushFilters(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete article permanently?"
          description={`Archive is preferred so internal history stays intact. Permanently delete "${deleteTarget.title}" (/blog/${deleteTarget.slug}) and notify IndexNow if it was public?`}
          loading={pending}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}

      {toastMsg && <Toast message={toastMsg} dismiss={() => setToastMsg("")} />}
    </div>
  );
}
