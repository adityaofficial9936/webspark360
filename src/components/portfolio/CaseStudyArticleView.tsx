import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Quote,
  ShieldCheck,
} from "lucide-react";
import { ArticleContent } from "@/components/blog/ArticleContent";
import { CaseStudyTrackedLink } from "@/components/portfolio/CaseStudyClientWidgets";
import { CTA } from "@/components/sections/CTA";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getServiceBySlug, SERVICES } from "@/config/services";
import { parseMarkdownArticle } from "@/lib/blog-markdown";
import type { CaseStudyFullRecord } from "@/lib/case-study-data";
import {
  PROVENANCE_LABELS,
  type CaseStudyBeforeAfterItem,
  type CaseStudyProvenanceValue,
  type CaseStudyScreenshotItem,
} from "@/lib/case-study-workflow";
import { formatIstTimestamp } from "@/lib/blog-workflow";
import type { BreadcrumbEntry } from "@/lib/seo-schema";

export interface RelatedBlogSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  coverImageAlt: string | null;
  readingTimeMin: number;
}

export function CaseStudyArticleView({
  item,
  screenshots,
  beforeAfter,
  relatedPosts,
  isPreview = false,
}: {
  item: CaseStudyFullRecord;
  screenshots: CaseStudyScreenshotItem[];
  beforeAfter: CaseStudyBeforeAfterItem[];
  relatedPosts: RelatedBlogSummary[];
  isPreview?: boolean;
}) {
  const provenanceLabel =
    PROVENANCE_LABELS[item.provenance as CaseStudyProvenanceValue] ||
    "Client Project";
  const heroImage = item.featuredImage || item.images[0] || null;
  const heroAlt = item.featuredImageAlt || `${item.title} preview`;

  const primaryServiceSlug =
    item.relatedServices[0] || item.service?.slug || "website-development";
  const primaryService = getServiceBySlug(primaryServiceSlug) || SERVICES[0];

  const connectedServices = Array.from(
    new Set(
      [item.service?.slug, ...item.relatedServices].filter((s): s is string =>
        Boolean(s),
      ),
    ),
  )
    .map((s) => getServiceBySlug(s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const breadcrumbs: BreadcrumbEntry[] = [
    { label: "Home", path: "/" },
    { label: "Our Work", path: "/work" },
    { label: item.title, path: `/portfolio/${encodeURIComponent(item.slug)}` },
  ];

  const gallery =
    screenshots.length > 0
      ? screenshots
      : item.images
          .filter((url) => url !== heroImage)
          .map((url, idx) => ({
            url,
            altText: `${item.title} screenshot ${idx + 1}`,
            caption: null,
            sortOrder: idx,
            permissionConfirmed: item.clientPermissionApproved,
          }));

  const outcomesList =
    item.verifiedOutcomes.length > 0
      ? item.verifiedOutcomes
      : item.results
        ? item.results
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

  const narrativeSections = [
    { id: "requirements", title: "Client Requirements", md: item.requirements },
    { id: "challenges", title: "Business Challenges", md: item.challenges },
    { id: "solution", title: "Our Solution & Architecture", md: item.solution },
    { id: "approach", title: "Development Approach", md: item.approach },
  ].filter((sec): sec is { id: string; title: string; md: string } =>
    Boolean(sec.md?.trim()),
  );

  const showApprovedTestimonial = Boolean(
    item.testimonial && item.testimonial.isActive,
  );

  return (
    <article className="bg-bg">
      {isPreview && (
        <div className="border-b border-amber-300 bg-amber-50">
          <div className="wrap flex flex-wrap items-center justify-between gap-3 py-3 text-xs font-medium text-amber-950">
            <span className="inline-flex items-center gap-2">
              <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
              Staff Case Study Preview — Status:{" "}
              <strong className="uppercase">{item.status}</strong> ·{" "}
              {item.clientPermissionApproved
                ? "Client permission confirmed"
                : "Client approval pending"}{" "}
              (Protected from search indexing)
            </span>
            <Link
              href={`/admin/portfolio/${item.id}/edit`}
              className="rounded-btn border border-amber-400 bg-white px-3 py-1 font-semibold text-amber-950 hover:bg-amber-100"
            >
              Return to Editor
            </Link>
          </div>
        </div>
      )}

      {/* Navy Corporate Header */}
      <header className="relative overflow-hidden bg-footer-bg text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[10%] h-[360px] w-[360px] rounded-full bg-accent/20 blur-[120px]"
        />
        <div className="wrap relative z-10 py-12 sm:py-16">
          <Breadcrumbs items={breadcrumbs} tone="dark" className="mb-5" />

          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  item.provenance === "CLIENT_PROJECT"
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                    : "border-white/20 bg-white/10 text-sky-200"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {provenanceLabel}
              </span>
              {item.industry && (
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/85">
                  {item.industry}
                </span>
              )}
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-sky-300">
                {primaryService.title}
              </span>
            </div>

            <h1 className="headline text-white">{item.title}</h1>
            <p className="text-base leading-relaxed text-white/80 sm:text-lg">
              {item.summary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Button asChild size="lg">
                <CaseStudyTrackedLink
                  href={`/contact?service=${encodeURIComponent(primaryService.title)}`}
                  slug={item.slug}
                  industry={item.industry}
                  service={primaryService.slug}
                  destination="contact_hero"
                >
                  Request a Similar Project Quote
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </CaseStudyTrackedLink>
              </Button>
              {item.clientWebsite && (
                <Button asChild variant="ghost-on-dark" size="lg">
                  <CaseStudyTrackedLink
                    href={item.clientWebsite}
                    slug={item.slug}
                    industry={item.industry}
                    service={primaryService.slug}
                    destination="client_website"
                    external
                  >
                    Visit Live Website
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </CaseStudyTrackedLink>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="wrap block-space space-y-12">
        {heroImage && (
          <figure className="overflow-hidden rounded-card border border-border bg-bg-soft shadow-sm">
            <div className="relative aspect-[16/9] max-h-[540px] w-full bg-bg">
              <Image
                src={heroImage}
                alt={heroAlt}
                fill
                unoptimized={heroImage.startsWith("https:")}
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 1120px"
                className="object-cover object-top"
              />
            </div>
            {item.featuredImageCaption && (
              <figcaption className="border-t border-border px-4 py-2.5 text-center text-xs text-muted">
                {item.featuredImageCaption}
              </figcaption>
            )}
          </figure>
        )}

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Sidebar Metadata + Service CTA */}
          <aside className="space-y-6 lg:order-2 lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              <div className="rounded-card border border-border bg-bg-soft p-6">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Project Overview
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3 border-b border-border pb-2.5">
                    <dt className="text-muted">Client / Brand</dt>
                    <dd className="text-right font-semibold text-text">{item.client}</dd>
                  </div>
                  {item.industry && (
                    <div className="flex items-start justify-between gap-3 border-b border-border pb-2.5">
                      <dt className="text-muted">Industry</dt>
                      <dd className="text-right font-medium text-text">{item.industry}</dd>
                    </div>
                  )}
                  {item.projectType && (
                    <div className="flex items-start justify-between gap-3 border-b border-border pb-2.5">
                      <dt className="text-muted">Project Type</dt>
                      <dd className="text-right font-medium text-text">{item.projectType}</dd>
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-3 border-b border-border pb-2.5">
                    <dt className="text-muted">Classification</dt>
                    <dd className="text-right font-medium text-text">{provenanceLabel}</dd>
                  </div>
                  {item.projectDuration && (
                    <div className="flex items-start justify-between gap-3 border-b border-border pb-2.5">
                      <dt className="inline-flex items-center gap-1 text-muted">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Duration
                      </dt>
                      <dd className="text-right font-medium text-text">
                        {item.projectDuration}
                      </dd>
                    </div>
                  )}
                  {item.completedAt && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="inline-flex items-center gap-1 text-muted">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        Completed
                      </dt>
                      <dd className="text-right font-medium text-text">
                        {formatIstTimestamp(item.completedAt).split(",")[0]}
                      </dd>
                    </div>
                  )}
                </dl>

                {item.disclosureNote && (
                  <p className="mt-4 rounded-btn border border-border bg-white px-3 py-2 text-[11px] leading-relaxed text-muted">
                    {item.disclosureNote}
                  </p>
                )}

                {item.techStack.length > 0 && (
                  <div className="mt-5 border-t border-border pt-4">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Technology Stack
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-border bg-white px-2.5 py-0.5 text-xs font-medium text-text"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-card border border-border bg-footer-bg p-6 text-white shadow-sm">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  PLANNING SOMETHING SIMILAR?
                </p>
                <h2 className="mt-2 font-heading text-xl font-bold text-white">
                  {primaryService.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-white/80">
                  {primaryService.shortDescription} Scope documented transparently with clear INR milestones and full source ownership.
                </p>
                <p className="mt-3 font-heading text-lg font-bold text-white">
                  Starting from ₹{primaryService.startingPrice.toLocaleString("en-IN")}
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  <Button asChild size="sm" className="w-full">
                    <CaseStudyTrackedLink
                      href={`/contact?service=${encodeURIComponent(primaryService.title)}`}
                      slug={item.slug}
                      industry={item.industry}
                      service={primaryService.slug}
                      destination="sidebar_quote"
                    >
                      Get Free Quote
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </CaseStudyTrackedLink>
                  </Button>
                  <Button asChild variant="ghost-on-dark" size="sm" className="w-full">
                    <CaseStudyTrackedLink
                      href={`/services/${encodeURIComponent(primaryService.slug)}`}
                      slug={item.slug}
                      industry={item.industry}
                      service={primaryService.slug}
                      destination={`service_${primaryService.slug}`}
                    >
                      View {primaryService.title}
                    </CaseStudyTrackedLink>
                  </Button>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Case Study Narrative & Evidence */}
          <div className="space-y-10 lg:order-1 lg:col-span-8">
            {narrativeSections.map((sec) => {
              const parsed = parseMarkdownArticle(sec.md);
              return (
                <section
                  key={sec.id}
                  aria-labelledby={`cs-${sec.id}`}
                  className="space-y-3"
                >
                  <h2
                    id={`cs-${sec.id}`}
                    className="font-heading text-2xl font-bold text-text sm:text-3xl"
                  >
                    {sec.title}
                  </h2>
                  <ArticleContent blocks={parsed.blocks} />
                </section>
              );
            })}

            {item.implementedFeatures.length > 0 && (
              <section
                aria-labelledby="cs-features"
                className="rounded-card border border-border bg-bg-soft p-6"
              >
                <h2
                  id="cs-features"
                  className="font-heading text-xl font-bold text-text sm:text-2xl"
                >
                  Implemented Features &amp; Deliverables
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {item.implementedFeatures.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm font-medium text-text/90"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {outcomesList.length > 0 && (
              <section
                aria-labelledby="cs-outcomes"
                className="rounded-card border border-emerald-200 bg-emerald-50/50 p-6"
              >
                <h2
                  id="cs-outcomes"
                  className="font-heading text-xl font-bold text-text sm:text-2xl"
                >
                  Verified Project Outcomes
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {outcomesList.map((out) => (
                    <li
                      key={out}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-text"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Before & After Comparison (Rendered ONLY when verified evidence exists) */}
            {beforeAfter.length > 0 && (
              <section aria-labelledby="cs-before-after" className="space-y-4">
                <h2
                  id="cs-before-after"
                  className="font-heading text-2xl font-bold text-text"
                >
                  Before &amp; After Highlights
                </h2>
                <div className="space-y-6">
                  {beforeAfter.map((ba) => (
                    <div
                      key={ba.label}
                      className="rounded-card border border-border bg-bg-soft p-5"
                    >
                      <h3 className="font-heading text-base font-bold text-text">
                        {ba.label}
                      </h3>
                      <div className="mt-3 grid gap-4 sm:grid-cols-2">
                        {ba.beforeImage && (
                          <figure className="overflow-hidden rounded-btn border border-border bg-white">
                            <div className="relative aspect-[16/10] w-full">
                              <Image
                                src={ba.beforeImage}
                                alt={ba.beforeAlt || `${ba.label} before`}
                                fill
                                unoptimized={ba.beforeImage.startsWith("https:")}
                                loading="lazy"
                                className="object-cover"
                              />
                            </div>
                            <figcaption className="px-3 py-1.5 text-xs font-semibold text-muted">
                              Before
                            </figcaption>
                          </figure>
                        )}
                        {ba.afterImage && (
                          <figure className="overflow-hidden rounded-btn border border-border bg-white">
                            <div className="relative aspect-[16/10] w-full">
                              <Image
                                src={ba.afterImage}
                                alt={ba.afterAlt || `${ba.label} after`}
                                fill
                                unoptimized={ba.afterImage.startsWith("https:")}
                                loading="lazy"
                                className="object-cover"
                              />
                            </div>
                            <figcaption className="px-3 py-1.5 text-xs font-semibold text-accent">
                              After
                            </figcaption>
                          </figure>
                        )}
                      </div>
                      {ba.caption && (
                        <p className="mt-3 text-xs text-muted">{ba.caption}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Gallery */}
            {gallery.length > 0 && (
              <section aria-labelledby="cs-gallery" className="space-y-4">
                <h2
                  id="cs-gallery"
                  className="font-heading text-2xl font-bold text-text"
                >
                  Project Screenshots
                </h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  {gallery.map((shot) => (
                    <figure
                      key={shot.url}
                      className="overflow-hidden rounded-card border border-border bg-bg-soft"
                    >
                      <div className="relative aspect-[16/10] w-full bg-white">
                        <Image
                          src={shot.url}
                          alt={shot.altText}
                          fill
                          unoptimized={shot.url.startsWith("https:")}
                          sizes="(max-width: 768px) 100vw, 480px"
                          loading="lazy"
                          className="object-cover object-top"
                        />
                      </div>
                      {shot.caption && (
                        <figcaption className="border-t border-border px-4 py-2 text-xs text-muted">
                          {shot.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* Approved Client Testimonial (Strictly hidden when none exists / inactive) */}
            {showApprovedTestimonial && item.testimonial && (
              <section
                aria-labelledby="cs-testimonial"
                className="rounded-card border border-border bg-white p-6 shadow-xs"
              >
                <p
                  id="cs-testimonial"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-accent"
                >
                  <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                  Client Feedback
                </p>
                <blockquote className="mt-3 text-base italic leading-relaxed text-text">
                  &ldquo;{item.testimonial.text}&rdquo;
                </blockquote>
                <p className="mt-3 text-sm font-semibold text-text">
                  {item.testimonial.name}
                  <span className="font-normal text-muted">
                    {" "}
                    — {item.testimonial.role}, {item.testimonial.company}
                  </span>
                </p>
              </section>
            )}

            {/* Related Services */}
            {connectedServices.length > 0 && (
              <section aria-labelledby="cs-services" className="space-y-3">
                <h2
                  id="cs-services"
                  className="font-heading text-xl font-bold text-text"
                >
                  WebSpark360 Services Used
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {connectedServices.map((svc) => (
                    <CaseStudyTrackedLink
                      key={svc.slug}
                      href={`/services/${encodeURIComponent(svc.slug)}`}
                      slug={item.slug}
                      industry={item.industry}
                      service={svc.slug}
                      destination={`service_${svc.slug}`}
                      className="flex items-center justify-between rounded-btn border border-border bg-bg-soft p-4 text-sm transition-colors hover:border-accent"
                    >
                      <div>
                        <p className="font-semibold text-text">{svc.title}</p>
                        <p className="text-xs text-muted">
                          From ₹{svc.startingPrice.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-accent" aria-hidden="true" />
                    </CaseStudyTrackedLink>
                  ))}
                </div>
              </section>
            )}

            {/* Related Published Blog Articles */}
            {relatedPosts.length > 0 && (
              <section aria-labelledby="cs-articles" className="space-y-4">
                <h2
                  id="cs-articles"
                  className="font-heading text-xl font-bold text-text"
                >
                  Related Guides &amp; Articles
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/blog/${encodeURIComponent(post.slug)}`}
                      className="group block"
                    >
                      <Card hoverable>
                        <h3 className="font-heading text-base font-bold text-text group-hover:text-accent">
                          {post.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs text-muted">
                          {post.excerpt}
                        </p>
                        <p className="mt-2 text-[11px] font-semibold text-accent">
                          Read guide ({post.readingTimeMin} min) →
                        </p>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      <CTA />
    </article>
  );
}
