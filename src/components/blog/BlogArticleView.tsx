import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Eye, Tag, UserCheck } from "lucide-react";
import { ArticleContent } from "@/components/blog/ArticleContent";
import {
  BlogShareBar,
  BlogTrackedCtaLink,
} from "@/components/blog/BlogClientWidgets";
import { GridBackground } from "@/components/sections/GridBackground";
import { CTA } from "@/components/sections/CTA";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getServiceBySlug, SERVICES } from "@/config/services";
import type { PublicBlogPost } from "@/lib/blog-data";
import { parseMarkdownArticle } from "@/lib/blog-markdown";
import { formatIstTimestamp } from "@/lib/blog-workflow";
import type { BreadcrumbEntry } from "@/lib/seo-schema";
import { canonicalUrl } from "@/lib/site";

export function BlogArticleView({
  post,
  relatedPosts,
  isPreview = false,
}: {
  post: PublicBlogPost;
  relatedPosts: PublicBlogPost[];
  isPreview?: boolean;
}) {
  const parsed = parseMarkdownArticle(post.content);
  const articleCanonical =
    post.canonicalOverride?.trim() ||
    canonicalUrl(`/blog/${encodeURIComponent(post.slug)}`);
  const readingTimeMin = post.readingTimeMin || parsed.readingTimeMin;

  const breadcrumbs: BreadcrumbEntry[] = [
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
    { label: post.title, path: `/blog/${encodeURIComponent(post.slug)}` },
  ];

  const primaryServiceSlug =
    post.relatedServices[0] ||
    post.category?.serviceSlug ||
    "website-development";
  const featuredService =
    getServiceBySlug(primaryServiceSlug) || SERVICES[0];

  const connectedServices = post.relatedServices
    .map((s) => getServiceBySlug(s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const authorSocials =
    post.author?.socialLinks &&
    typeof post.author.socialLinks === "object" &&
    !Array.isArray(post.author.socialLinks)
      ? (post.author.socialLinks as Record<string, string>)
      : null;

  return (
    <article>
      {isPreview && (
        <div className="border-b border-amber-300 bg-amber-50">
          <div className="wrap flex flex-wrap items-center justify-between gap-3 py-3 text-xs font-medium text-amber-950">
            <span className="inline-flex items-center gap-2">
              <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
              Staff Preview Mode — Current Status:{" "}
              <strong className="uppercase">{post.status}</strong> (Protected from public indexing)
            </span>
            <Link
              href={`/admin/blog/${post.id}/edit`}
              className="rounded-btn border border-amber-400 bg-white px-3 py-1 font-semibold text-amber-950 hover:bg-amber-100"
            >
              Return to Editor
            </Link>
          </div>
        </div>
      )}

      <GridBackground theme="light" className="border-b border-border">
        <header className="wrap py-10 sm:py-14">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {post.category ? (
                <Link
                  href={`/blog/category/${encodeURIComponent(post.category.slug)}`}
                  className="inline-flex items-center rounded-full bg-accent/10 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-accent hover:bg-accent/15"
                >
                  {post.category.name}
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-full bg-accent/10 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  WEBSPARK360 INSIGHTS
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {readingTimeMin} min read
              </span>
            </div>

            <h1 className="headline text-text">{post.title}</h1>
            <p className="text-base leading-relaxed text-muted sm:text-lg">
              {post.excerpt}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-muted">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-footer-bg text-xs font-bold text-white">
                  {(post.author?.name || "WS")
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                <div>
                  <p className="font-semibold text-text">
                    {post.author?.name || "WebSpark360 Engineering Team"}
                  </p>
                  <p className="text-[11px] text-muted">
                    {post.author?.designation || "Noida, Uttar Pradesh"}
                  </p>
                </div>
              </div>
              {post.publishedAt && (
                <span className="inline-flex items-center gap-1.5 border-l border-border pl-4">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Published {formatIstTimestamp(post.publishedAt)}
                </span>
              )}
            </div>
          </div>
        </header>
      </GridBackground>

      <div className="wrap block-space">
        {post.coverImage && (
          <figure className="mb-10 overflow-hidden rounded-card border border-border bg-bg-soft shadow-sm">
            <div className="relative aspect-[16/9] max-h-[520px] w-full bg-bg">
              <Image
                src={post.coverImage}
                alt={post.coverImageAlt || post.title}
                fill
                unoptimized={post.coverImage.startsWith("https:")}
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 1120px"
                className="object-cover"
              />
            </div>
            {post.coverImageCaption && (
              <figcaption className="border-t border-border px-4 py-2.5 text-center text-xs text-muted">
                {post.coverImageCaption}
              </figcaption>
            )}
          </figure>
        )}

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Sidebar: TOC & Relevant Service CTA */}
          <aside className="space-y-6 lg:order-2 lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              {parsed.toc.length > 0 && (
                <nav
                  aria-label="Table of contents"
                  className="rounded-card border border-border bg-bg-soft p-5"
                >
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-text">
                    Table of Contents
                  </p>
                  <ol className="mt-3 space-y-2 text-sm">
                    {parsed.toc.map((item) => (
                      <li
                        key={item.id}
                        className={item.level === 3 ? "pl-3.5 text-xs" : "font-medium"}
                      >
                        <a
                          href={`#${item.id}`}
                          className="text-muted transition-colors hover:text-accent"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              <div className="rounded-card border border-border bg-footer-bg p-6 text-white shadow-sm">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  WEBSPARK360 SERVICE
                </p>
                <h2 className="mt-2 font-heading text-xl font-bold text-white">
                  Need {featuredService.title}?
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-white/80">
                  {featuredService.shortDescription} Transparent scope and direct developer communication.
                </p>
                <p className="mt-3 font-heading text-lg font-bold text-white">
                  Starting from ₹{featuredService.startingPrice.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  {featuredService.scopeClarifier}
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  <Button asChild size="sm" className="w-full">
                    <BlogTrackedCtaLink
                      href={`/contact?service=${encodeURIComponent(featuredService.slug)}`}
                      slug={post.slug}
                      category={post.category?.slug}
                      destinationCategory={`contact_${featuredService.slug}`}
                    >
                      Get Free Quote
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </BlogTrackedCtaLink>
                  </Button>
                  <Button asChild variant="ghost-on-dark" size="sm" className="w-full">
                    <BlogTrackedCtaLink
                      href={`/services/${encodeURIComponent(featuredService.slug)}`}
                      slug={post.slug}
                      category={post.category?.slug}
                      destinationCategory={`service_${featuredService.slug}`}
                    >
                      Explore {featuredService.title}
                    </BlogTrackedCtaLink>
                  </Button>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Prose Body */}
          <div className="space-y-8 lg:order-1 lg:col-span-8">
            <ArticleContent blocks={parsed.blocks} />

            {post.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-6">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  Topics:
                </span>
                {post.tags.map(({ tag }) => (
                  <span
                    key={tag.id}
                    className="rounded-full border border-border bg-bg-soft px-3 py-1 text-xs font-medium text-text"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            )}

            <BlogShareBar
              title={post.title}
              slug={post.slug}
              category={post.category?.slug}
              canonicalUrl={articleCanonical}
            />

            {connectedServices.length > 0 && (
              <section
                aria-labelledby="related-services-heading"
                className="rounded-card border border-border bg-bg-soft p-5"
              >
                <h2
                  id="related-services-heading"
                  className="font-heading text-lg font-bold text-text"
                >
                  Related WebSpark360 Services
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {connectedServices.map((svc) => (
                    <BlogTrackedCtaLink
                      key={svc.slug}
                      href={`/services/${encodeURIComponent(svc.slug)}`}
                      slug={post.slug}
                      category={post.category?.slug}
                      destinationCategory={`service_${svc.slug}`}
                      className="flex items-center justify-between rounded-btn border border-border bg-white p-3.5 text-sm transition-colors hover:border-accent"
                    >
                      <div>
                        <p className="font-semibold text-text">{svc.title}</p>
                        <p className="text-xs text-muted">
                          From ₹{svc.startingPrice.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-accent" aria-hidden="true" />
                    </BlogTrackedCtaLink>
                  ))}
                </div>
              </section>
            )}

            {/* E-E-A-T Author Bio Box */}
            <section
              aria-labelledby="author-bio-heading"
              className="rounded-card border border-border bg-white p-6 shadow-xs"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-footer-bg text-sm font-bold text-white">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                    WRITTEN BY
                  </p>
                  <h2
                    id="author-bio-heading"
                    className="font-heading text-lg font-bold text-text"
                  >
                    {post.author?.name || "Aditya Yadav & WebSpark360 Team"}
                  </h2>
                  <p className="text-xs font-medium text-muted">
                    {post.author?.designation || "Engineering & Technical Advisory · WebSpark360"}
                  </p>
                  <p className="text-sm leading-relaxed text-muted">
                    {post.author?.bio ||
                      "Prepared by the WebSpark360 engineering team in Noida, India—sharing transparent technical guidance across Next.js websites, custom software, SEO architecture, and automation systems."}
                  </p>
                  {post.author && post.author.expertise.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.author.expertise.map((area) => (
                        <span
                          key={area}
                          className="rounded-full bg-bg-soft px-2.5 py-0.5 text-xs font-medium text-text"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-accent">
                    <Link href="/about" className="hover:underline">
                      About WebSpark360 →
                    </Link>
                    {authorSocials?.linkedin && (
                      <a
                        href={authorSocials.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        LinkedIn ↗
                      </a>
                    )}
                    {authorSocials?.youtube && (
                      <a
                        href={authorSocials.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        YouTube ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section
            aria-labelledby="related-articles-heading"
            className="mt-14 border-t border-border pt-12"
          >
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  KEEP READING
                </p>
                <h2
                  id="related-articles-heading"
                  className="mt-1 font-heading text-2xl font-bold text-text"
                >
                  Related Articles
                </h2>
              </div>
              <Link
                href="/blog"
                className="text-sm font-semibold text-accent hover:underline"
              >
                View all articles →
              </Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/blog/${encodeURIComponent(rel.slug)}`}
                  className="group block h-full"
                >
                  <Card hoverable className="flex h-full flex-col justify-between">
                    <div>
                      {rel.coverImage && (
                        <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-btn border border-border bg-bg-soft">
                          <Image
                            src={rel.coverImage}
                            alt={rel.coverImageAlt || rel.title}
                            fill
                            unoptimized={rel.coverImage.startsWith("https:")}
                            sizes="(max-width: 768px) 100vw, 360px"
                            loading="lazy"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                      )}
                      {rel.category && (
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                          {rel.category.name}
                        </p>
                      )}
                      <h3 className="mt-1.5 font-heading text-lg font-bold text-text group-hover:text-accent">
                        {rel.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-muted">
                        {rel.excerpt}
                      </p>
                    </div>
                    <p className="mt-4 text-xs font-medium text-muted">
                      {rel.readingTimeMin} min read
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <CTA />
    </article>
  );
}
