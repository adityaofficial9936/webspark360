import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { Intro, meta } from "@/components/sections/Public";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MIN_INDEXABLE_CATEGORY_POSTS } from "@/config/blog";
import { getServiceBySlug } from "@/config/services";
import { getPublicBlogCategoryBySlug, listPublicBlogPosts } from "@/lib/blog-data";
import { formatIstTimestamp, isCategoryIndexable } from "@/lib/blog-workflow";
import {
  ORG_ID,
  buildBlogCollectionItemListSchema,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const category = await getPublicBlogCategoryBySlug(slug);
  if (!category) {
    return meta("Category Not Found", "Blog category unavailable.", "/blog", {
      index: false,
      follow: true,
    });
  }

  const pageNum = Math.max(1, Number(query.page) || 1);
  const data = await listPublicBlogPosts({ categorySlug: slug, page: pageNum });
  const indexable =
    pageNum === 1 &&
    isCategoryIndexable(data.total, MIN_INDEXABLE_CATEGORY_POSTS);

  return meta(
    `${category.name} Guides & Articles`,
    category.description ||
      `Practical business guides and engineering insights on ${category.name} from WebSpark360.`,
    `/blog/category/${encodeURIComponent(category.slug)}`,
    {
      index: indexable,
      follow: true,
    },
  );
}

export default async function BlogCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const category = await getPublicBlogCategoryBySlug(slug);
  if (!category) notFound();

  const page = Math.max(1, Number(query.page) || 1);
  const data = await listPublicBlogPosts({
    categorySlug: slug,
    page,
    pageSize: 9,
  });

  const path = `/blog/category/${encodeURIComponent(category.slug)}`;
  const breadcrumbs = [
    { label: "Home", path: "/" },
    { label: "Blog", path: "/blog" },
    { label: category.name, path },
  ];
  const linkedService = category.serviceSlug
    ? getServiceBySlug(category.serviceSlug)
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path,
        name: `${category.name} Guides & Articles | WebSpark360`,
        description:
          category.description ||
          `Articles covering ${category.name} by WebSpark360.`,
        type: "CollectionPage",
        breadcrumbPath: path,
        aboutId: ORG_ID,
      }),
      buildBreadcrumbSchema(breadcrumbs, path),
      ...(data.items.length > 0
        ? [
            buildBlogCollectionItemListSchema(
              data.items.map((p) => ({
                slug: p.slug,
                title: p.title,
                description: p.excerpt,
                imagePath: p.coverImage,
                datePublished: p.publishedAt,
              })),
              path,
            ),
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Intro
        title={category.name}
        description={
          category.description ||
          `Technical guides and practical insights on ${category.name}.`
        }
        breadcrumbs={breadcrumbs}
      />

      <section className="wrap block-space space-y-10">
        {linkedService && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-card border border-border bg-bg-soft p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                RELATED WEBSPARK360 SERVICE
              </p>
              <h2 className="mt-1 font-heading text-lg font-bold text-text">
                {linkedService.title} — Starting from ₹
                {linkedService.startingPrice.toLocaleString("en-IN")}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {linkedService.shortDescription}
              </p>
            </div>
            <Button asChild size="sm">
              <Link href={`/services/${encodeURIComponent(linkedService.slug)}`}>
                View Service Details
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        )}

        {data.items.length === 0 ? (
          <Card variant="soft" className="py-12 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-accent" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-2xl font-bold text-text">
              Articles in {category.name} are being prepared
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
              No published guides in this topic yet. Explore our service overview or browse all WebSpark360 resources below.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href="/blog">Back to All Articles</Link>
              </Button>
              {linkedService && (
                <Button asChild variant="secondary">
                  <Link href={`/services/${encodeURIComponent(linkedService.slug)}`}>
                    {linkedService.title}
                  </Link>
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${encodeURIComponent(post.slug)}`}
                className="group block h-full"
              >
                <Card hoverable className="flex h-full flex-col justify-between">
                  <div>
                    {post.coverImage && (
                      <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-btn border border-border bg-bg-soft">
                        <Image
                          src={post.coverImage}
                          alt={post.coverImageAlt || post.title}
                          fill
                          unoptimized={post.coverImage.startsWith("https:")}
                          sizes="(max-width: 768px) 100vw, 360px"
                          loading="lazy"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {post.readingTimeMin} min read
                      </span>
                      {post.publishedAt && (
                        <span>· {formatIstTimestamp(post.publishedAt).split(",")[0]}</span>
                      )}
                    </div>
                    <h2 className="mt-2 font-heading text-xl font-bold text-text group-hover:text-accent">
                      {post.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-muted">
                      {post.excerpt}
                    </p>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                    Read article
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {data.totalPages > 1 && (
          <nav aria-label="Category pagination" className="flex justify-center gap-3">
            {page > 1 && (
              <Button asChild variant="outline" size="sm">
                <Link href={`${path}?page=${page - 1}`}>Previous</Link>
              </Button>
            )}
            {page < data.totalPages && (
              <Button asChild variant="outline" size="sm">
                <Link href={`${path}?page=${page + 1}`}>Next</Link>
              </Button>
            )}
          </nav>
        )}
      </section>

      <CTA />
    </>
  );
}
