import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { BlogManager } from "@/components/admin/BlogManager";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const posts = await prisma.post.findMany({ orderBy: { createdAt: "desc" } });
  return <BlogManager initialPosts={posts} />;
}
