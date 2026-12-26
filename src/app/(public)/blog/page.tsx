import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import { CTA } from "@/components/sections/CTA";
import { Intro, meta } from "@/components/sections/Public";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getPublishedPostCount,
  listPublicBlogPosts,
} from "@/lib/blog-data";
import { formatIstTimestamp } from "@/lib/blog-workflow";
import {
  ORG_ID,
  buildBlogCollectionItemListSchema,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

const BLOG_TITLE = "Blog — Web Development, Apps & Automation Guides";
const BLOG_DESC =
  "Practical technical articles, pricing breakdowns, and digital growth guides for Indian and international businesses by WebSpark360.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Blog", path: "/blog" },
];

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const [count, sp] = await Promise.all([
    getPublishedPostCount(),
    searchParams,
  ]);
  const hasFiltersOrPagination = Boolean(
    sp.q?.trim() || sp.category?.trim() || (Number(sp.page) || 1) > 1,
  );
  return meta(BLOG_TITLE, BLOG_DESC, "/blog", {
    index: count > 0 && !hasFiltersOrPagination,
    follow: true,
  });
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const query = await searchParams;
  const searchQuery = query.q?.trim() || "";
  const activeCategorySlug = query.category?.trim() || "";
  const page = Math.max(1, Number(query.page) || 1);

  const data = await listPublicBlogPosts({
    categorySlug: activeCategorySlug || undefined,
    searchQuery: searchQuery || undefined,
    page,
    pageSize: 9,
  });

  const featured =
    !searchQuery && !activeCategorySlug && page === 1
      ? data.featured
      : null;
  const gridItems = featured
    ? data.items.filter((p) => p.id !== featured.id)
    : data.items;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/blog",
        name: `${BLOG_TITLE} | WebSpark360`,
        description: BLOG_DESC,
        type: "CollectionPage",
        breadcrumbPath: "/blog",
        aboutId: ORG_ID,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/blog"),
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
              "/blog",
            ),
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Intro
        title="WebSpark360 Insights & Guides"
        description="Honest engineering breakdowns covering website budgets, custom software, SEO architecture, e-commerce storefronts, and practical business automation."
        breadcrumbs={BREADCRUMBS}
      />

      <section className="wrap block-space space-y-10">
        {/* Search + Category Filter Strip */}
        <div className="flex flex-col gap-5 rounded-card border border-border bg-bg-soft p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <nav aria-label="Blog categories" className="flex flex-wrap gap-2">
              <Link
                href="/blog"
                className={`inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  !activeCategorySlug
                    ? "border-accent bg-accent text-white"
                    : "border-border bg-white text-text hover:border-accent"
                }`}
              >
                All Articles
              </Link>
              {data.categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/blog/category/${encodeURIComponent(cat.slug)}`}
                  className={`inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors ${
                    activeCategorySlug === cat.slug
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-white text-text hover:border-accent"
                  }`}
                >
                  {cat.name}
                  {cat.publishedCount > 0 && (
                    <span className="ml-1.5 text-[10px] opacity-75">
                      ({cat.publishedCount})
                    </span>
                  )}
                </Link>
              ))}
            </nav>

            <search>
              <form action="/blog" method="get" className="flex gap-2">
                {activeCategorySlug && (
                  <input type="hidden" name="category" value={activeCategorySlug} />
                )}
                <label htmlFor="blog-search-input" className="sr-only">
                  Search blog articles
                </label>
                <input
                  id="blog-search-input"
                  type="search"
                  name="q"
                  defaultValue={searchQuery}
                  placeholder="Search articles..."
                  className="h-10 w-full min-w-[200px] rounded-btn border border-border bg-white px-3 text-sm text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <Button type="submit" size="sm">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">Search</span>
                </Button>
              </form>
            </search>
          </div>
        </div>

        {/* Featured Article Spotlight */}
        {featured && (
          <Link
            href={`/blog/${encodeURIComponent(featured.slug)}`}
            className="group block"
          >
            <div className="grid overflow-hidden rounded-card border border-border bg-footer-bg text-white shadow-md lg:grid-cols-12">
              {featured.coverImage && (
                <div className="relative aspect-[16/10] bg-ink lg:col-span-6 lg:aspect-auto lg:min-h-[320px]">
                  <Image
                    src={featured.coverImage}
                    alt={featured.coverImageAlt || featured.title}
                    fill
                    unoptimized={featured.coverImage.startsWith("https:")}
                    priority
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              )}
              <div
                className={`flex flex-col justify-center p-7 sm:p-10 ${
                  featured.coverImage ? "lg:col-span-6" : "lg:col-span-12"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                    FEATURED{featured.category ? ` · ${featured.category.name}` : ""}
                  </span>
                  <span className="text-xs text-white/75">
                    {featured.readingTimeMin} min read
                  </span>
                </div>
                <h2 className="mt-4 font-heading text-2xl font-bold text-white group-hover:text-sky-200 sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                  {featured.excerpt}
                </p>
                <div className="mt-6 flex items-center justify-between text-xs text-white/75">
                  <span>{featured.author?.name || "Aditya Yadav"}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    Read guide
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* Articles Grid or Honest Empty State */}
        {data.items.length === 0 ? (
          <Card variant="soft" className="mx-auto max-w-2xl py-12 text-center">
            <BookOpen className="mx-auto h-9 w-9 text-accent" aria-hidden="true" />
            <h2 className="mt-4 font-heading text-2xl font-bold text-text">
              {searchQuery ? `No articles matching "${searchQuery}"` : "Articles Coming Soon"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              {searchQuery
                ? "Try searching with another keyword or clear the search filter."
                : "We are preparing practical guides covering website budgets, custom software architecture, SEO, and workflow automation for business owners. This page automatically activates in search results once articles are published."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {searchQuery ? (
                <Button asChild>
                  <Link href="/blog">Clear Search</Link>
                </Button>
              ) : (
                <>
                  <Button asChild>
                    <Link href="/services">Explore Our Services</Link>
                  </Button>
                  <Button asChild variant="secondary">
                    <Link href="/pricing">View Website Plans</Link>
                  </Button>
                </>
              )}
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {gridItems.map((post) => (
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
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {post.category && (
                        <span className="font-mono font-semibold uppercase tracking-wider text-accent">
                          {post.category.name}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {post.readingTimeMin} min read
                      </span>
                    </div>
                    <h2 className="mt-2 font-heading text-xl font-bold text-text group-hover:text-accent">
                      {post.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-muted">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
                    <span>
                      {post.author?.name || "WebSpark360"}
                      {post.publishedAt
                        ? ` · ${formatIstTimestamp(post.publishedAt).split(",")[0]}`
                        : ""}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-accent">
                      Read
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {data.totalPages > 1 && (
          <nav aria-label="Blog pagination" className="flex items-center justify-center gap-3">
            {page > 1 && (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/blog?${new URLSearchParams({
                    ...(searchQuery ? { q: searchQuery } : {}),
                    page: String(page - 1),
                  }).toString()}`}
                >
                  Previous
                </Link>
              </Button>
            )}
            <span className="text-xs font-medium text-muted">
              Page {page} of {data.totalPages}
            </span>
            {page < data.totalPages && (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/blog?${new URLSearchParams({
                    ...(searchQuery ? { q: searchQuery } : {}),
                    page: String(page + 1),
                  }).toString()}`}
                >
                  Next
                </Link>
              </Button>
            )}
          </nav>
        )}
      </section>

      <CTA />
    </>
  );
}
