import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { getAdminBlogWorkspaceContext } from "@/lib/blog-data";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import { MediaLibraryClient } from "@/components/admin/blog/MediaLibraryClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogMediaPage() {
  const [session, ctx] = await Promise.all([
    requireRole([Role.ADMIN, Role.DEVELOPER]),
    getAdminBlogWorkspaceContext(),
  ]);

  return (
    <div>
      <BlogAdminNav />
      <MediaLibraryClient
        assets={ctx.mediaAssets.map((a) => ({
          id: a.id,
          url: a.url,
          altText: a.altText,
          caption: a.caption,
          source: a.source,
          sizeBytes: a.sizeBytes,
          mimeType: a.mimeType,
        }))}
        canDelete={session.user.role === Role.ADMIN}
        schemaReady={ctx.schemaReady}
      />
    </div>
  );
}
