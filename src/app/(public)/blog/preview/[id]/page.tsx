import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { BlogArticleView } from "@/components/blog/BlogArticleView";
import { requireRole } from "@/lib/auth";
import { getAdminBlogPostById, type PublicBlogPost } from "@/lib/blog-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft Preview | WebSpark360",
  robots: { index: false, follow: false },
};

export default async function BlogDraftPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole([Role.ADMIN, Role.DEVELOPER]);
  const { id } = await params;
  const post = await getAdminBlogPostById(id);
  if (!post) notFound();

  return (
    <BlogArticleView
      post={post as unknown as PublicBlogPost}
      relatedPosts={[]}
      isPreview
    />
  );
}
