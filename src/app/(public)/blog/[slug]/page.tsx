import { Cover, meta } from "@/components/sections/Public";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CTA } from "@/components/sections/CTA";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } });
  if (!post?.isPublished) return { title: "Article Not Found | WebSpark360" };

  return meta(
    post.seoTitle || `${post.title} | Blog`,
    post.seoDescription || post.excerpt,
    `/blog/${encodeURIComponent(slug)}`,
    {
      type: "article",
      image: post.coverImage || "/opengraph-image",
      imageAlt: post.title,
    },
  );
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } });
  if (!post || !post.isPublished) notFound();

  const pagePath = `/blog/${encodeURIComponent(slug)}`;
  const breadcrumbs = [
    { label: "Home", path: "/" },
    { label: "Blog", path: "/blog" },
    { label: post.title, path: pagePath },
  ];
  const blogPosting = buildBlogPostingSchema({
    slug,
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    imagePath: post.coverImage,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
  });
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: pagePath,
        name: post.seoTitle || `${post.title} | Blog | WebSpark360`,
        description: post.seoDescription || post.excerpt,
        type: "WebPage",
        breadcrumbPath: pagePath,
        mainEntityId: blogPosting["@id"],
        primaryImagePath: post.coverImage || "/opengraph-image",
      }),
      blogPosting,
      buildBreadcrumbSchema(breadcrumbs, pagePath),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="bg-cream py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbs} className="mb-6" />
          <Cover src={post.coverImage} title={post.title} />
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">
            {post.title}
          </h1>
          {post.publishedAt && (
            <p className="mt-3 text-sm text-ink">
              Published {post.publishedAt.toLocaleDateString("en-IN")}
            </p>
          )}
          <div className="mt-8 whitespace-pre-line text-base leading-relaxed text-ink">
            {post.content}
          </div>
        </div>
      </article>
      <CTA />
    </>
  );
}
