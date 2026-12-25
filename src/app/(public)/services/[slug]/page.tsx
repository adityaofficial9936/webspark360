import { servicePlans } from "@/lib/service-plans";
import { copy, money, websitePlans } from "@/lib/catalog";
import { getCanonicalLegacySlugsFor, getServiceBySlug } from "@/config/services";
import { Process, meta } from "@/components/sections/Public";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GridBackground } from "@/components/sections/GridBackground";
import { ServiceImage } from "@/components/ui/ServiceImage";
import { FAQ } from "@/components/sections/FAQ";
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { dbService, cfgService } = await findServiceRecord(slug);
  if (!dbService?.isActive && !cfgService) {
    return { title: "Service Not Found | WebSpark360" };
  }

  const title = dbService?.seoTitle || dbService?.title || cfgService?.title || "Service";
  const description =
    dbService?.seoDescription ||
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

  const plan = (await servicePlans()).find((p) => p.slug === slug || p.title === dbService?.title);
  const service = dbService?.isActive
    ? dbService
    : {
        title: cfgService!.title,
        shortDescription: cfgService!.shortDescription,
        content: `${cfgService!.description}\n\nKey deliverables:\n${cfgService!.bullets.map((b) => `• ${b}`).join("\n")}`,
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
  const visibleDescription = plan?.shortDescription ?? service.shortDescription;
  const faqSchema = website ? buildFaqSchema(data.faq, pagePath) : null;
  const serviceNode = buildServiceSchema({
    slug,
    name: service.title,
    description: visibleDescription,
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
        name: `${service.title} | WebSpark360`,
        description: visibleDescription,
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
      <GridBackground theme="light" className="border-b border-border">
        <header className="wrap py-12 lg:py-14">
          <Breadcrumbs items={breadcrumbs} className="mb-6" />
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <h1 className="headline text-ink">{service.title}</h1>
              <p className="max-w-2xl text-lg text-ink/85">{visibleDescription}</p>
              <div className="flex flex-wrap items-center gap-5">
                <Button asChild>
                  <Link
                    href={`/contact?service=${encodeURIComponent(service.title)}`}
                  >
                    Get Free Quote
                  </Link>
                </Button>
                {website && (
                  <Button variant="secondary" asChild>
                    <Link href="/pricing">View Plans</Link>
                  </Button>
                )}
                {price != null && (
                  <Badge variant="sun">Starting at {money(price)}</Badge>
                )}
              </div>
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
      <section className="wrap space-y-6 pt-14">
        <h2 className="section-title">What we build</h2>
        <p className="max-w-3xl whitespace-pre-line">{!dbService?.isActive && plan ? cfgService?.description : service.content}</p>
        {plan && (
          <div className="mt-6">
            <h2 className="text-xl font-semibold">Plan deliverables</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {plan.bullets.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
          </div>
        )}
        {website && (
          <div className="grid gap-6 md:grid-cols-2">
            {[
              ["Why visitors leave", data.websiteProblem],
              ["How we help", data.websiteSolution],
            ].map(([title, text]) => (
              <article
                key={title}
                className="rounded-card border-2 border-ink bg-white p-6 shadow-hard"
              >
                <h3 className="mb-3 text-2xl font-bold">{title}</h3>
                {text}
              </article>
            ))}
          </div>
        )}
      </section>
      {website && (
        <>
          <Process />
          <section className="mx-auto max-w-3xl space-y-6 px-5">
            <h2 className="section-title">Technologies</h2>
            <div className="flex flex-wrap gap-2">
              {data.websiteTech
                .split(/[,•|]/)
                .map((t) => t.trim())
                .filter(Boolean)
                .map((tech) => (
                  <Badge key={tech} variant="white">
                    {tech}
                  </Badge>
                ))}
            </div>
            <h2 id="faq" className="scroll-mt-28 section-title pt-6">
              Common questions
            </h2>
            <FAQ items={data.faq} />
          </section>
        </>
      )}
      <CTA />
    </>
  );
}
