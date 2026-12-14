import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { FeatureCard } from "@/components/sections/FeatureCard";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio | WebSpark360",
  description: "Explore case studies and digital products built by WebSpark360.",
  openGraph: {
    title: "Portfolio | WebSpark360",
    description: "Case studies and digital products built by WebSpark360.",
  },
};

export default async function PortfolioPage() {
  const items = await prisma.portfolioItem.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <section className="bg-coolgray py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Work"
            title="Portfolio & Case Studies"
            description="Real products shipped for startups and growing businesses."
          />

          {items.length === 0 ? (
            <p className="mt-12 text-center text-slate-600">
              Case studies are being added soon. Contact us to see relevant work samples.
            </p>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {items.map((item) => (
                <FeatureCard
                  key={item.id}
                  title={item.title}
                  description={item.summary}
                  footer={
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">{item.client}</span>
                      <Link
                        href={`/portfolio/${item.slug}`}
                        className="inline-flex items-center text-sm font-semibold text-electric hover:underline"
                      >
                        View <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                    </div>
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>
      <CTA />
    </>
  );
}
