import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BlogAdminNav } from "@/components/admin/blog/BlogAdminNav";
import {
  AuthorsManagerClient,
  type AuthorAdminRow,
} from "@/components/admin/blog/AuthorsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogAuthorsPage() {
  const session = await requireRole([Role.ADMIN, Role.DEVELOPER]);

  let rows: AuthorAdminRow[] = [];
  let schemaReady = true;

  try {
    const authors = await prisma.blogAuthor.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { posts: true } } },
    });
    rows = authors.map((a) => ({
      id: a.id,
      name: a.name,
      slug: a.slug,
      designation: a.designation,
      bio: a.bio,
      avatarImage: a.avatarImage,
      expertise: a.expertise,
      schemaPersonId: a.schemaPersonId,
      socialLinks:
        a.socialLinks && typeof a.socialLinks === "object" && !Array.isArray(a.socialLinks)
          ? (a.socialLinks as Record<string, string>)
          : null,
      isActive: a.isActive,
      postCount: a._count.posts,
    }));
  } catch {
    schemaReady = false;
  }

  return (
    <div>
      <BlogAdminNav />
      <AuthorsManagerClient
        authors={rows}
        isAdmin={session.user.role === Role.ADMIN}
        schemaReady={schemaReady}
      />
    </div>
  );
}
