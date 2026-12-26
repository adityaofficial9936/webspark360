import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { CaseStudyArticleView } from "@/components/portfolio/CaseStudyArticleView";
import { requireRole } from "@/lib/auth";
import {
  getAdminCaseStudyById,
  getRelatedPublishedPostsForIds,
  parseBeforeAfterJson,
  parseScreenshotsJson,
} from "@/lib/case-study-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Case Study Preview | WebSpark360",
  robots: { index: false, follow: false },
};

export default async function CaseStudyPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole([Role.ADMIN, Role.DEVELOPER]);
  const { id } = await params;
  const item = await getAdminCaseStudyById(id);
  if (!item) notFound();

  const relatedPosts = await getRelatedPublishedPostsForIds(item.relatedPostIds);

  return (
    <CaseStudyArticleView
      item={item}
      screenshots={parseScreenshotsJson(item.screenshots)}
      beforeAfter={parseBeforeAfterJson(item.beforeAfter)}
      relatedPosts={relatedPosts}
      isPreview
    />
  );
}
