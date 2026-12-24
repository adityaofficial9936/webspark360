import { canonicalUrl } from "@/lib/site";
import { servicePlans } from "@/lib/service-plans";
import { copy, money, websitePlans } from "@/lib/catalog";
import { getServiceBySlug } from "@/config/services";
import { Process } from "@/components/sections/Public";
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

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dbService = await prisma.service.findUnique({ where: { slug } });
  const cfgService = getServiceBySlug(slug);
  if (!dbService?.isActive && !cfgService) {
    return { title: "Service Not Found | WebSpark360" };
  }

  const title = dbService?.seoTitle || `${dbService?.title || cfgService?.title} | WebSpark360`;
  const description =
    dbService?.seoDescription || dbService?.shortDescription || cfgService?.description || "";

  const url = canonicalUrl(`/services/${encodeURIComponent(slug)}`);

  return {
    alternates: { canonical: url },
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "WebSpark360",
      locale: "en_IN",
      url,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dbService = await prisma.service.findUnique({ where: { slug } });
  const cfgService = getServiceBySlug(slug);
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
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.shortDescription,
    provider: {
      "@type": "Organization",
      "@id": "https://" + data.primaryDomain + "/#business",
      name: data.siteName,
    },
  };
  return (
    <>
      <TrackOnMount
        event="view_service"
        serviceSlug={slug}
        serviceName={service.title}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />
      <GridBackground theme="light" className="border-b border-border">
        <header className="wrap grid items-center gap-10 py-14 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <h1 className="headline text-ink">{service.title}</h1>
            <p className="max-w-2xl text-lg text-ink/85">{plan?.shortDescription ?? service.shortDescription}</p>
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
                src={cfgService?.image || `/images/services/${slug}.webp`}
                alt={cfgService?.imageAlt || service.title}
                title={service.title}
                icon={cfgService?.icon || "Code2"}
                priority
                sizes="(min-width: 1024px) 540px, 100vw"
                className="object-cover"
              />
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
            <h2 className="section-title pt-6">Common questions</h2>
            <FAQ items={data.faq} />
          </section>
        </>
      )}
      <CTA />
    </>
  );
}
