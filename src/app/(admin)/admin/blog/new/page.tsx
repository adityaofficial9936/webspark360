import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { getAdminBlogWorkspaceContext } from "@/lib/blog-data";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import { BlogPostEditor } from "@/components/admin/blog/BlogPostEditor";

export const dynamic = "force-dynamic";

export default async function NewBlogPostPage() {
  const session = await requireRole([Role.ADMIN, Role.DEVELOPER]);
  const ctx = await getAdminBlogWorkspaceContext();
  const founder = ctx.authors.find((a) => a.slug === "aditya-yadav") || ctx.authors[0];

  return (
    <div>
      <BlogAdminNav />
      <BlogPostEditor
        initialPost={null}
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
