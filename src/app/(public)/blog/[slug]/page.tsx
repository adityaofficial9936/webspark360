import { notFound } from "next/navigation";
import { BlogArticleView } from "@/components/blog/BlogArticleView";
import { BlogTrackView } from "@/components/blog/BlogClientWidgets";
import { meta } from "@/components/sections/Public";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getPublishedPostBySlug,
  getRelatedPublishedPosts,
} from "@/lib/blog-data";
import { parseMarkdownArticle } from "@/lib/blog-markdown";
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
}) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) {
    return meta("Article Not Found", "This article is unavailable.", "/blog", {
      index: false,
      follow: true,
    });
  }

  const baseMeta = meta(
    post.seoTitle || post.title,
    post.seoDescription || post.excerpt,
    `/blog/${encodeURIComponent(post.slug)}`,
    {
      type: "article",
      image: post.ogImage || post.coverImage || "/opengraph-image",
      imageAlt: post.coverImageAlt || post.seoTitle || post.title,
      index: !post.noindex,
      follow: true,
    },
  );

  if (post.canonicalOverride?.trim()) {
    return {
      ...baseMeta,
      alternates: { canonical: post.canonicalOverride.trim() },
    };
  }
  return baseMeta;
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();

  const [relatedPosts, parsed] = await Promise.all([
    getRelatedPublishedPosts(post, 3),
    Promise.resolve(parseMarkdownArticle(post.content)),
  ]);

  const postPath = `/blog/${encodeURIComponent(post.slug)}`;
  const breadcrumbs = [
    { label: "Home", path: "/" },
    { label: "Blog", path: "/blog" },
    ...(post.category
      ? [
          {
            label: post.category.name,
            path: `/blog/category/${encodeURIComponent(post.category.slug)}`,
          },
        ]
      : []),
    { label: post.title, path: postPath },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: postPath,
        name: `${post.seoTitle || post.title} | WebSpark360`,
        description: post.seoDescription || post.excerpt,
        breadcrumbPath: postPath,
        primaryImagePath: post.ogImage || post.coverImage || "/opengraph-image",
      }),
      buildBreadcrumbSchema(breadcrumbs, postPath),
      buildBlogPostingSchema({
        slug: post.slug,
        headline: post.title,
        description: post.seoDescription || post.excerpt,
        imagePath: post.ogImage || post.coverImage || "/opengraph-image",
        canonicalUrlOverride: post.canonicalOverride,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        authorName: post.author?.name,
        authorPersonId: post.author?.schemaPersonId,
        articleSection: post.category?.name,
        wordCount: parsed.wordCount,
        readingTimeMin: post.readingTimeMin || parsed.readingTimeMin,
      }),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <BlogTrackView slug={post.slug} category={post.category?.slug} />
      <BlogArticleView post={post} relatedPosts={relatedPosts} />
    </>
  );
}
