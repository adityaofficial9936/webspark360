import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { getAdminBlogPostById, getAdminBlogWorkspaceContext } from "@/lib/blog-data";
import type { BlogPostStatus } from "@/lib/blog-workflow";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import { BlogPostEditor } from "@/components/admin/blog/BlogPostEditor";

export const dynamic = "force-dynamic";

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole([Role.ADMIN, Role.DEVELOPER]);
  const { id } = await params;
  const [post, ctx] = await Promise.all([
    getAdminBlogPostById(id),
    getAdminBlogWorkspaceContext(),
  ]);

  if (!post) notFound();
  const founder = ctx.authors.find((a) => a.slug === "aditya-yadav") || ctx.authors[0];

  return (
    <div>
      <BlogAdminNav />
      <BlogPostEditor
        initialPost={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage || "",
          coverImageAlt: post.coverImageAlt || "",
          coverImageCaption: post.coverImageCaption || "",
          ogImage: post.ogImage || "",
          seoTitle: post.seoTitle || "",
          seoDescription: post.seoDescription || "",
          canonicalOverride: post.canonicalOverride || "",
          noindex: post.noindex,
          primaryKeyword: post.primaryKeyword || "",
          status: post.status as BlogPostStatus,
          scheduledAt: post.scheduledAt ? post.scheduledAt.toISOString() : "",
          isFeatured: post.isFeatured,
          sortOrder: post.sortOrder,
          authorId: post.authorId || "",
          categoryId: post.categoryId || "",
          tagNames: post.tags.map((t) => t.tag.name),
          relatedServices: post.relatedServices,
          relatedPostIds: post.relatedPostIds,
          revisions: post.revisions.map((r) => ({
            id: r.id,
            title: r.title,
            slug: r.slug,
            status: r.status,
            savedByName: r.savedByName,
            note: r.note,
            createdAt: r.createdAt.toISOString(),
          })),
        }}
        authors={ctx.authors.map((a) => ({
          id: a.id,
          name: a.name,
          designation: a.designation,
        }))}
        categories={ctx.categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          serviceSlug: c.serviceSlug,
        }))}
        tags={ctx.tags.map((t) => ({ id: t.id, name: t.name, slug: t.slug }))}
        mediaAssets={ctx.mediaAssets.map((m) => ({
          id: m.id,
          url: m.url,
          altText: m.altText,
          caption: m.caption,
        }))}
        otherPosts={ctx.otherPosts}
        defaultAuthorId={founder?.id || ""}
        canPublish={session.user.role === Role.ADMIN}
      />
    </div>
  );
}
