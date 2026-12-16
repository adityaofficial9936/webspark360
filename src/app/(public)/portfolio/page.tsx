import { Intro, Stories } from "@/components/sections/Public";
import { prisma } from "@/lib/prisma";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return {
    ...{
      title: "Portfolio | WebSpark360",
      description:
        "Explore case studies and digital products built by WebSpark360.",
      openGraph: {
        title: "Portfolio | WebSpark360",
        description: "Case studies and digital products built by WebSpark360.",
      },
    },
    alternates: { canonical: "/portfolio" },
  };
}

export default async function PortfolioPage() {
  const items = await prisma.portfolioItem
    .findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    })
    .catch(() => []);

  return (
    <>
      <Intro title="Portfolio" />
      <div className="wrap block-space">
        {items.length ? (
          <Stories items={items} />
        ) : (
          <p>Ask us about work relevant to your project.</p>
        )}
      </div>
      <CTA />
    </>
  );
}
