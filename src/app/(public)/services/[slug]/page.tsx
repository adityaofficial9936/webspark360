import { copy, money, websitePlans } from "@/lib/catalog";
import { Process } from "@/components/sections/Public";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GridBackground } from "@/components/sections/GridBackground";
import { FAQ } from "@/components/sections/FAQ";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service?.isActive) return { title: "Service Not Found | WebSpark360" };

  return {
    alternates: { canonical: `/services/${encodeURIComponent(slug)}` },
    title: service.seoTitle || `${service.title} | WebSpark360`,
    description: service.seoDescription || service.shortDescription,
    openGraph: {
      title: service.seoTitle || `${service.title} | WebSpark360`,
      description: service.seoDescription || service.shortDescription,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service || !service.isActive) notFound();

  const website = slug === "website-development";
  const data = await copy();
  const plans = website ? await websitePlans() : [];
  const price = plans.length
    ? Math.min(...plans.map((p) => p.price))
    : service.startingPrice;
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />
      <GridBackground theme="light" className="border-b-2 border-ink">
        <header className="wrap space-y-6 py-16">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-coral-dark">
            {"// SERVICE"}
          </p>
          <h1 className="headline text-ink">{service.title}</h1>
          <p className="max-w-2xl text-lg text-ink/85">{service.shortDescription}</p>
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
        </header>
      </GridBackground>
      <section className="wrap space-y-6 pt-14">
        <h2 className="section-title">What we build</h2>
        <p className="max-w-3xl whitespace-pre-line">{service.content}</p>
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
