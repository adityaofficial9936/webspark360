import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import {
  getAdminBlogStats,
  getAdminBlogWorkspaceContext,
  listAdminBlogPosts,
} from "@/lib/blog-data";
import type { BlogPostStatus } from "@/lib/blog-workflow";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import {
  BlogPostsDashboard,
  type AdminBlogListRow,
} from "@/components/admin/blog/BlogPostsDashboard";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    categoryId?: string;
    authorId?: string;
    page?: string;
  }>;
}) {
  const [session, query, stats, listData, context] = await Promise.all([
    requireRole([Role.ADMIN, Role.DEVELOPER]),
    searchParams,
    getAdminBlogStats(),
    searchParams.then((sp) =>
      listAdminBlogPosts({
        q: sp.q,
        status: sp.status,
        categoryId: sp.categoryId,
        authorId: sp.authorId,
        page: Number(sp.page) || 1,
        pageSize: 15,
      }),
    ),
    getAdminBlogWorkspaceContext(),
  ]);

  const rows: AdminBlogListRow[] = listData.items.map((item) => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    status: item.status as BlogPostStatus,
    isPublished: item.isPublished,
    publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
    scheduledAt: item.scheduledAt ? item.scheduledAt.toISOString() : null,
    updatedAt: item.updatedAt.toISOString(),
    readingTimeMin: item.readingTimeMin,
    viewCount: item.viewCount,
    ctaClickCount: item.ctaClickCount,
    primaryKeyword: item.primaryKeyword,
    noindex: item.noindex,
    isFeatured: item.isFeatured,
    author: item.author,
    category: item.category,
    _count: item._count,
  }));

  return (
    <div>
      <BlogAdminNav />
      <BlogPostsDashboard
        stats={stats}
        posts={rows}
        totalFiltered={listData.total}
        page={listData.page}
        totalPages={listData.totalPages}
        filters={{
          q: query.q || "",
          status: query.status || "",
          categoryId: query.categoryId || "",
          authorId: query.authorId || "",
        }}
        categories={context.categories.map((c) => ({ id: c.id, name: c.name }))}
        authors={context.authors.map((a) => ({ id: a.id, name: a.name }))}
        canDelete={session.user.role === Role.ADMIN}
        canPublish={session.user.role === Role.ADMIN}
      />
    </div>
  );
}
