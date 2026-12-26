import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { getAdminBlogWorkspaceContext } from "@/lib/blog-data";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import { CategoriesTagsClient } from "@/components/admin/blog/CategoriesTagsClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogCategoriesPage() {
  const [session, ctx] = await Promise.all([
    requireRole([Role.ADMIN, Role.DEVELOPER]),
    getAdminBlogWorkspaceContext(),
  ]);

  return (
    <div>
      <BlogAdminNav />
      <CategoriesTagsClient
        categories={ctx.categories}
        tags={ctx.tags}
        canDeleteTags={session.user.role === Role.ADMIN}
        canManageCategories={session.user.role === Role.ADMIN}
        schemaReady={ctx.schemaReady}
      />
    </div>
  );
}
