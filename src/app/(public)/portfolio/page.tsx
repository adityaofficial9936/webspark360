import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Intro, Stories, meta } from "@/components/sections/Public";
import { prisma } from "@/lib/prisma";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

const PORTFOLIO_DESC =
  "Explore case studies and digital products built by WebSpark360.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Portfolio", path: "/portfolio" },
];

export async function generateMetadata() {
  const count = await prisma.portfolioItem.count({ where: { isActive: true } });
  return meta("Portfolio & Case Studies", PORTFOLIO_DESC, "/portfolio", {
    index: count > 0,
    follow: true,
  });
}

export default async function PortfolioPage() {
  const items = await prisma.portfolioItem.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/portfolio",
        name: "Portfolio & Case Studies | WebSpark360",
        description: PORTFOLIO_DESC,
        type: "CollectionPage",
        breadcrumbPath: "/portfolio",
        aboutId: ORG_ID,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/portfolio"),
    ],
  };

  return (
    <>
      {items.length > 0 && <JsonLd data={jsonLd} />}
      <Intro title="Portfolio" breadcrumbs={BREADCRUMBS} />
      <div className="wrap block-space">
        {items.length ? (
          <Stories items={items} />
        ) : (
          <div className="space-y-4">
            <p className="text-muted">
              Ask us about work relevant to your project, or explore our live deployed builds.
            </p>
            <Link
              href="/work"
              className="inline-flex items-center gap-2 font-semibold text-accent hover:underline"
            >
              Explore shipped client work
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
      <CTA />
    </>
  );
}
