import { servicePlans } from "@/lib/service-plans";
import { copy, money, websitePlans } from "@/lib/catalog";
import {
  SERVICES,
  getCanonicalLegacySlugsFor,
  getServiceBySlug,
} from "@/config/services";
import { getServicePageContent } from "@/config/service-pages";
import { WORK_PROJECTS } from "@/config/work";
import { meta } from "@/components/sections/Public";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { GridBackground } from "@/components/sections/GridBackground";
import { ServiceImage } from "@/components/ui/ServiceImage";
import { ServiceProcessSteps } from "@/components/sections/ServiceProcessSteps";
import { FAQ, type FAQItem } from "@/components/sections/FAQ";
import { CTA } from "@/components/sections/CTA";
import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildServiceSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

async function findServiceRecord(slug: string) {
  const cfgService = getServiceBySlug(slug);
  const direct = await prisma.service.findUnique({ where: { slug } });
  if (direct?.isActive) return { dbService: direct, cfgService };

  const legacySlugs = getCanonicalLegacySlugsFor(slug);
  if (legacySlugs.length > 0 || cfgService) {
    const fallback = await prisma.service.findFirst({
      where: {
        isActive: true,
        OR: [
          ...(legacySlugs.length > 0 ? [{ slug: { in: legacySlugs } }] : []),
          ...(cfgService ? [{ title: cfgService.title }] : []),
        ],
      },
      orderBy: { sortOrder: "asc" },
    });
    if (fallback) return { dbService: fallback, cfgService };
  }

  return { dbService: direct, cfgService };
}

function mergeUniqueFaqs(primary: FAQItem[], secondary: FAQItem[]): FAQItem[] {
  const seen = new Set<string>();
  const combined: FAQItem[] = [];
  for (const item of [...primary, ...secondary]) {
    const key = item.question.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    combined.push(item);
  }
  return combined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { dbService, cfgService } = await findServiceRecord(slug);
  const richContent = getServicePageContent(slug);
  if (!dbService?.isActive && !cfgService) {
    return { title: "Service Not Found | WebSpark360" };
  }

  const title =
    dbService?.seoTitle ||
    richContent?.seoTitle ||
    dbService?.title ||
    cfgService?.title ||
    "Service";
  const description =
    dbService?.seoDescription ||
    richContent?.seoDescription ||
    cfgService?.description ||
    dbService?.shortDescription ||
    "";
  const image = cfgService?.image || dbService?.image || `/images/services/${slug}.webp`;

  return meta(title, description, `/services/${encodeURIComponent(slug)}`, {
    image,
    imageAlt: cfgService?.imageAlt || `${dbService?.title || cfgService?.title} — WebSpark360`,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { dbService, cfgService } = await findServiceRecord(slug);
  if ((!dbService || !dbService.isActive) && !cfgService) notFound();

  const plan = (await servicePlans()).find(
    (p) => p.slug === slug || p.title === dbService?.title,
  );
  const rich = getServicePageContent(slug);
  const service = dbService?.isActive
    ? dbService
    : {
        title: cfgService!.title,
        shortDescription: cfgService!.shortDescription,
        content: cfgService!.description,
        startingPrice: null as number | null,
      };

  const website = slug === "website-development";
  const data = await copy();
  const plans = website ? await websitePlans() : [];
  const price = plans.length
    ? Math.min(...plans.map((p) => p.price))
    : plan?.startingPrice ?? service.startingPrice ?? cfgService?.startingPrice ?? null;
  const imagePath = cfgService?.image || `/images/services/${slug}.webp`;
  const pagePath = `/services/${encodeURIComponent(slug)}`;

  const breadcrumbs = [
    { label: "Home", path: "/" },
    { label: "Services", path: "/services" },
    { label: service.title, path: pagePath },
  ];

  const heroDescription =
    rich?.heroLead || plan?.shortDescription || service.shortDescription;
  const deliverables = plan?.bullets ?? cfgService?.bullets ?? [];
  const mergedFaqs = rich
    ? website
      ? mergeUniqueFaqs(data.faq, rich.faqs)
      : rich.faqs
    : website
      ? data.faq
      : [];

  const matchedProjects = rich
    ? rich.verifiedProjectIds
        .map((id) => WORK_PROJECTS.find((p) => p.id === id))
        .filter((p): p is (typeof WORK_PROJECTS)[number] => Boolean(p))
    : [];

  const faqSchema = buildFaqSchema(mergedFaqs, pagePath);
  const serviceNode = buildServiceSchema({
    slug,
    name: service.title,
    description: dbService?.seoDescription || rich?.seoDescription || heroDescription,
    serviceType: service.title,
    imagePath,
    startingPrice: price,
    isStartingFrom: true,
    providerName: data.siteName,
  });

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: pagePath,
        name: `${dbService?.seoTitle || rich?.seoTitle || service.title} | WebSpark360`,
        description: dbService?.seoDescription || rich?.seoDescription || heroDescription,
        type: "WebPage",
        breadcrumbPath: pagePath,
        mainEntityId: serviceNode["@id"],
        primaryImagePath: imagePath,
      }),
      serviceNode,
      buildBreadcrumbSchema(breadcrumbs, pagePath),
      ...(faqSchema ? [faqSchema] : []),
    ],
  };

  return (
    <>
      <TrackOnMount
        event="view_service"
        serviceSlug={slug}
        serviceName={service.title}
      />
      <JsonLd data={schema} />

      {/* 1. Hero Header */}
      <GridBackground theme="light" className="border-b border-border">
        <header className="wrap py-12 lg:py-16">
          <Breadcrumbs items={breadcrumbs} className="mb-6" />
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                {rich?.eyebrow || `WEBSPARK360 · ${service.title.toUpperCase()}`}
              </p>
              <h1 className="headline text-ink">{rich?.h1 || service.title}</h1>
              <p className="max-w-2xl text-base leading-relaxed text-ink/85 sm:text-lg">
                {heroDescription}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Button asChild size="lg">
                  <Link href={`/contact?service=${encodeURIComponent(service.title)}`}>
                    Get Free Quote
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="secondary" size="lg" asChild>
                  <Link href={website ? "/pricing#website-development" : `/pricing#${slug}`}>
                    View Pricing
                  </Link>
                </Button>
                {price != null && (
                  <Badge variant="sun">From {money(price)}</Badge>
                )}
              </div>
              {price != null && cfgService?.scopeClarifier && (
                <p className="text-xs text-muted">
                  {cfgService.scopeClarifier}
                </p>
              )}
            </div>
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] border border-border bg-[#EAF0FB] shadow-sm">
                <ServiceImage
                  src={imagePath}
                  alt={cfgService?.imageAlt || service.title}
                  title={service.title}
                  icon={cfgService?.icon || "Code2"}
                  priority
                  sizes="(min-width: 1024px) 540px, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </header>
      </GridBackground>

      {/* 2. Overview & Project Types */}
      {rich && (
        <section className="wrap py-14 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                OVERVIEW
              </p>
              <h2 className="section-title text-text">{rich.introHeading}</h2>
              {rich.introParagraphs.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-relaxed text-muted sm:text-base">
                  {paragraph}
                </p>
              ))}
              {dbService?.isActive &&
                dbService.content &&
                !rich.introParagraphs.includes(dbService.content) &&
                dbService.content.trim().length > 140 && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
                    {dbService.content}
                  </p>
                )}
            </div>

            <div className="lg:col-span-7">
              <h3 className="font-heading text-lg font-bold text-text">
                {rich.projectTypesHeading}
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {rich.projectTypes.map((item) => (
                  <Card key={item.title} variant="soft" className="p-5">
                    <h4 className="font-heading text-base font-bold text-text">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {item.summary}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Business Problems & Solutions */}
      {rich && (
        <section className="border-y border-border bg-bg-soft py-14 lg:py-16">
          <div className="wrap">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                CHALLENGES WE SOLVE
              </p>
              <h2 className="mt-2 section-title text-text">
                {rich.problemsHeading}
              </h2>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {rich.problems.map((pair) => (
                <Card key={pair.problem} className="flex flex-col justify-between p-6">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Common Friction
                    </p>
                    <h3 className="mt-2 font-heading text-base font-bold text-text">
                      {pair.problem}
                    </h3>
                  </div>
                  <div className="mt-4 border-t border-border pt-4">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                      How WebSpark360 Helps
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {pair.solution}
                    </p>
                  </div>
                </Card>
              ))}
            </div>

            {website && (
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <Card variant="white" className="p-6">
                  <h3 className="font-heading text-lg font-bold text-text">
                    Why visitors leave early
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {data.websiteProblem}
                  </p>
                </Card>
                <Card variant="white" className="p-6">
                  <h3 className="font-heading text-lg font-bold text-text">
                    Our practical structure
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {data.websiteSolution}
                  </p>
                </Card>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. Key Deliverables & Benefits */}
      <section className="wrap py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              WHAT IS INCLUDED
            </p>
            <h2 className="mt-2 section-title text-text">
              Deliverables &amp; quality standards
            </h2>
            {deliverables.length > 0 && (
              <ul className="mt-6 space-y-3">
                {deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-text sm:text-base">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {rich && (
              <div className="mt-6 rounded-card border border-border bg-bg-soft p-5">
                <div className="flex items-center gap-2 font-heading text-sm font-bold text-text">
                  <ShieldCheck className="h-4 w-4 text-accent" />
                  <span>Security &amp; ownership baseline</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {rich.securityNote}
                </p>
              </div>
            )}
          </div>

          {rich && (
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                WHY WEBSPARK360
              </p>
              <h2 className="mt-2 section-title text-text">
                Built for clarity &amp; handover
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {rich.whyChoose.map((benefit) => (
                  <Card key={benefit.title} hoverable className="p-5">
                    <CheckCircle2 className="h-5 w-5 text-accent" />
                    <h3 className="mt-3 font-heading text-base font-bold text-text">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {benefit.detail}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Service-Specific Delivery Process */}
      {rich && (
        <ServiceProcessSteps
          heading={rich.processHeading}
          steps={rich.processSteps}
        />
      )}

      {/* 6. Supported Technology Stack & Demonstrated Experience */}
      {rich && (
        <section className="wrap py-14 lg:py-16">
          <div className="grid gap-8 rounded-card border border-border bg-bg p-6 shadow-sm sm:p-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                TECHNOLOGY STACK
              </p>
              <h2 className="font-heading text-2xl font-bold text-text sm:text-3xl">
                Tools &amp; engineering capabilities
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                {website && data.websiteTech ? data.websiteTech : rich.stackNote}
              </p>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-text">
                  Scope-Dependent Capabilities &amp; Stack
                </h3>
                <p className="mt-1 text-xs text-muted">
                  Includes our verified production technologies alongside integrations scoped and confirmed per project.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {rich.supportedTechnologies.map((tech) => (
                    <Badge key={tech} variant="default" className="normal-case tracking-normal">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-text">
                  Verified Production Experience
                </h3>
                <ul className="mt-3 space-y-2">
                  {rich.demonstratedExperience.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-muted">
                      <Layers className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. Verified Client Projects (rendered only where genuinely applicable) */}
      {matchedProjects.length > 0 && (
        <section className="border-y border-border bg-bg-soft py-14 lg:py-16">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                  RELEVANT CLIENT WORK
                </p>
                <h2 className="mt-2 section-title text-text">
                  Live shipped builds to explore
                </h2>
              </div>
              <Link
                href="/work"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                View all client work
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {matchedProjects.map((project) => (
                <Card key={project.id} hoverable className="flex flex-col justify-between p-5">
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-btn border border-border bg-bg-soft">
                      <Image
                        src={project.image}
                        alt={project.imageAlt}
                        fill
                        sizes="(min-width: 1024px) 360px, (min-width: 768px) 45vw, 100vw"
                        loading="lazy"
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                        {project.industry}
                      </p>
                      <span className="rounded-full border border-border bg-bg-soft px-2 py-0.5 text-[10px] font-medium text-muted">
                        {project.engagementType}
                      </span>
                    </div>
                    <h3 className="mt-1 font-heading text-lg font-bold text-text">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {project.summary}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
                    >
                      {project.engagementType === "Live Client Website"
                        ? "Visit Live Site"
                        : "View Live Showcase"}
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <Link
                      href={`/contact?service=${encodeURIComponent(service.title)}`}
                      className="text-xs font-semibold text-muted hover:text-text"
                    >
                      Request Similar →
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Transparent Pricing & Conversion Panel */}
      {rich && (
        <section className="wrap py-14 lg:py-16">
          <div className="grid items-center gap-8 rounded-[24px] bg-footer-bg p-7 text-white sm:p-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                TRANSPARENT PRICING &amp; SCOPE
              </p>
              <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
                {price != null
                  ? `${service.title} starting from ${money(price)}`
                  : `${service.title} with itemized milestone quoting`}
              </h2>
              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                {rich.pricingScopeNote}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Button asChild size="lg">
                <Link href={`/contact?service=${encodeURIComponent(service.title)}`}>
                  Request Scoped Quote
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="ghost-on-dark" size="lg" asChild>
                <Link href={website ? "/pricing#website-development" : `/pricing#${slug}`}>
                  Compare Pricing
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* 9. Service-Specific FAQs (SSR HTML matches FAQPage JSON-LD 1:1) */}
      {mergedFaqs.length > 0 && (
        <section className="wrap pb-14 lg:pb-16">
          <div className="mx-auto max-w-3xl space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                FREQUENT QUESTIONS
              </p>
              <h2 id="faq" className="mt-2 scroll-mt-28 section-title text-text">
                {service.title} FAQs
              </h2>
            </div>
            <FAQ items={mergedFaqs} />
          </div>
        </section>
      )}

      {/* 10. Complementary Services (Contextual Internal Linking) */}
      {rich && rich.relatedServices.length > 0 && (
        <section className="border-t border-border bg-bg-soft py-14 lg:py-16">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                  RELATED SERVICES
                </p>
                <h2 className="mt-2 section-title text-text">
                  Often paired with {service.title}
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                Explore all 9 services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {rich.relatedServices.map((rel) => {
                const target = SERVICES.find((s) => s.slug === rel.slug);
                if (!target) return null;
                return (
                  <Link
                    key={target.slug}
                    href={`/services/${target.slug}`}
                    className="group block h-full"
                  >
                    <Card hoverable className="flex h-full flex-col justify-between p-6">
                      <div>
                        <p className="font-mono text-xs font-semibold text-accent">
                          From {money(target.startingPrice)}
                        </p>
                        <h3 className="mt-2 font-heading text-lg font-bold text-text group-hover:text-accent">
                          {target.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {rel.reason}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                        Explore {target.title}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <CTA />
    </>
  );
}
