import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyArticleView } from "@/components/portfolio/CaseStudyArticleView";
import { CaseStudyTrackView } from "@/components/portfolio/CaseStudyClientWidgets";
import { meta } from "@/components/sections/Public";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getPublishedCaseStudyBySlug,
  getRelatedPublishedPostsForIds,
  parseBeforeAfterJson,
  parseScreenshotsJson,
} from "@/lib/case-study-data";
import {
  absoluteSeoUrl,
  buildBreadcrumbSchema,
  buildCaseStudySchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedCaseStudyBySlug(slug);
  if (!item) {
    return meta("Case Study Not Found", "Project case study unavailable.", "/work", {
      index: false,
      follow: true,
    });
  }

  return meta(
    item.seoTitle || `${item.title} — Client Case Study`,
    item.seoDescription || item.summary,
    `/portfolio/${encodeURIComponent(item.slug)}`,
    {
      type: "article",
      image: item.ogImage || item.featuredImage || item.images[0] || "/opengraph-image",
      imageAlt: item.featuredImageAlt || item.seoTitle || item.title,
      index: !item.noindex,
      follow: true,
    },
  );
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getPublishedCaseStudyBySlug(slug);
  if (!item) notFound();

  const relatedPosts = await getRelatedPublishedPostsForIds(item.relatedPostIds);
  const pagePath = `/portfolio/${encodeURIComponent(item.slug)}`;
  const breadcrumbs = [
    { label: "Home", path: "/" },
    { label: "Our Work", path: "/work" },
    { label: item.title, path: pagePath },
  ];
  const caseStudyId = `${absoluteSeoUrl(pagePath)}#case-study`;
  const primaryServiceSlug = item.relatedServices[0] || item.service?.slug || "website-development";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: pagePath,
        name: `${item.seoTitle || item.title} | WebSpark360`,
        description: item.seoDescription || item.summary,
        type: "WebPage",
        breadcrumbPath: pagePath,
        mainEntityId: caseStudyId,
        primaryImagePath:
          item.ogImage || item.featuredImage || item.images[0] || "/opengraph-image",
      }),
      buildCaseStudySchema({
        slug: item.slug,
        name: item.title,
        description: item.seoDescription || item.summary,
        imagePath:
          item.ogImage || item.featuredImage || item.images[0] || "/opengraph-image",
        industry: item.industry,
        keywords: item.techStack,
        datePublished: item.publishedAt,
        dateModified: item.updatedAt,
        clientWebsite: item.clientWebsite,
      }),
      buildBreadcrumbSchema(breadcrumbs, pagePath),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <CaseStudyTrackView
        slug={item.slug}
        industry={item.industry}
        service={primaryServiceSlug}
      />
      <CaseStudyArticleView
        item={item}
        screenshots={parseScreenshotsJson(item.screenshots)}
        beforeAfter={parseBeforeAfterJson(item.beforeAfter)}
        relatedPosts={relatedPosts}
      />
    </>
  );
}
