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
  const item = await prisma.portfolioItem.findUnique({ where: { slug } });
  if (!item) return { title: "Project Not Found | WebSpark360" };

  return {
    title: `${item.title} | Portfolio | WebSpark360`,
    description: item.summary,
    openGraph: {
      title: `${item.title} | WebSpark360`,
      description: item.summary,
    },
  };
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await prisma.portfolioItem.findUnique({
    where: { slug },
    include: { service: true },
  });
  if (!item) notFound();

  return (
    <>
      <section className="bg-navy py-16 text-white sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange">
            Case Study • {item.client}
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{item.title}</h1>
          {item.service && (
            <p className="mt-3 text-sm text-slate-300">Service: {item.service.title}</p>
          )}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-navy">Summary</h2>
            <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-700">
              {item.summary}
            </p>
          </div>
          {item.results && (
            <div>
              <h2 className="text-2xl font-bold text-navy">Results</h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-700">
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
