import { canonicalUrl } from "@/lib/site";
import { Cover } from "@/components/sections/Public";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } });
  if (!post?.isPublished) return { title: "Article Not Found | WebSpark360" };

  const url = canonicalUrl(`/blog/${encodeURIComponent(slug)}`);

  return {
    alternates: { canonical: url },
    title: post.seoTitle || `${post.title} | Blog | WebSpark360`,
    description: post.seoDescription || post.excerpt,
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      type: "article",
      siteName: "WebSpark360",
      locale: "en_IN",
      url,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } });
  if (!post || !post.isPublished) notFound();

  return (
    <>
      <article className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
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
