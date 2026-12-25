import Link from "next/link";
import { Cover, meta } from "@/components/sections/Public";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CTA } from "@/components/sections/CTA";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { LEGACY_SERVICE_REDIRECT_MAP } from "@/config/services";
import {
  ORG_ID,
  absoluteSeoUrl,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await prisma.portfolioItem.findUnique({
    where: { slug, isActive: true },
  });
  if (!item) return { title: "Project Not Found | WebSpark360" };

  return meta(
    `${item.title} | Portfolio`,
    item.summary,
    `/portfolio/${encodeURIComponent(slug)}`,
    {
      type: "article",
      image: item.images[0] || "/opengraph-image",
      imageAlt: item.title,
    },
  );
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await prisma.portfolioItem.findUnique({
    where: { slug, isActive: true },
    include: { service: true },
  });
  if (!item) notFound();

  const pagePath = `/portfolio/${encodeURIComponent(slug)}`;
  const breadcrumbs = [
    { label: "Home", path: "/" },
    { label: "Portfolio", path: "/portfolio" },
    { label: item.title, path: pagePath },
  ];
  const canonicalServiceSlug = item.service
    ? LEGACY_SERVICE_REDIRECT_MAP[item.service.slug] || item.service.slug
    : null;
  const creativeWorkId = `${absoluteSeoUrl(pagePath)}#project`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: pagePath,
        name: `${item.title} | Portfolio | WebSpark360`,
        description: item.summary,
        type: "WebPage",
        breadcrumbPath: pagePath,
        mainEntityId: creativeWorkId,
        primaryImagePath: item.images[0] || "/opengraph-image",
      }),
      {
        "@type": "CreativeWork",
        "@id": creativeWorkId,
        name: item.title,
        description: item.summary,
        creator: { "@id": ORG_ID },
        ...(item.images[0] ? { image: absoluteSeoUrl(item.images[0]) } : {}),
      },
      buildBreadcrumbSchema(breadcrumbs, pagePath),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="bg-sun py-12 text-ink sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />
          <p className="text-xs font-semibold uppercase tracking-wider text-ink">
            Case Study • {item.client}
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{item.title}</h1>
          {item.service && canonicalServiceSlug && (
            <p className="mt-3 text-sm text-ink">
              Service:{" "}
              <Link
                href={`/services/${canonicalServiceSlug}`}
                className="font-semibold underline underline-offset-4 hover:text-accent"
              >
                {item.service.title}
              </Link>
            </p>
          )}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          {item.images.map((src) => (
            <Cover key={src} src={src} title={item.title} />
          ))}
          <div>
            <h2 className="text-2xl font-bold text-ink">Summary</h2>
            <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-ink">
              {item.summary}
            </p>
          </div>
          {item.results && (
            <div>
              <h2 className="text-2xl font-bold text-ink">Results</h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-ink">
                {item.results}
              </p>
            </div>
          )}
        </div>
      </section>

      <CTA />
    </>
  );
}
