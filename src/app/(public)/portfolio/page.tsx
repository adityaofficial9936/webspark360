import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Intro, meta } from "@/components/sections/Public";
import { CTA } from "@/components/sections/CTA";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listPublishedCaseStudies } from "@/lib/case-study-data";
import { PROVENANCE_LABELS, type CaseStudyProvenanceValue } from "@/lib/case-study-workflow";
import { canonicalUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const PORTFOLIO_DESC =
  "Explore verified WebSpark360 client work and detailed project case studies on /work.";

/**
 * Keeps /work as the single canonical indexable listing hub so /work and /portfolio
 * never compete in search results with duplicated listings.
 */
export function generateMetadata() {
  const base = meta("Portfolio & Case Studies", PORTFOLIO_DESC, "/portfolio", {
    index: false,
    follow: true,
  });
  return {
    ...base,
    alternates: { canonical: canonicalUrl("/work") },
  };
}

export default async function PortfolioPage() {
  const publishedCaseStudies = await listPublishedCaseStudies();

  return (
    <>
      <Intro
        title="Case Studies Directory"
        description="Explore all WebSpark360 client deliveries, technical showcases, and interactive product demos on our main Work hub."
        breadcrumbs={[
          { label: "Home", path: "/" },
          { label: "Our Work", path: "/work" },
          { label: "Portfolio", path: "/portfolio" },
        ]}
      />
      <section className="wrap block-space space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-bg-soft p-6">
          <div>
            <h2 className="font-heading text-xl font-bold text-text">
              Canonical Project Showcase lives at /work
            </h2>
            <p className="mt-1 text-sm text-muted">
              Browse live deployed websites, industry filters, and individual case studies cleanly in one place.
            </p>
          </div>
          <Button asChild>
            <Link href="/work">
              Open All Projects &amp; Case Studies
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {publishedCaseStudies.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publishedCaseStudies.map((cs) => (
              <Link
                key={cs.id}
                href={`/portfolio/${encodeURIComponent(cs.slug)}`}
                className="group block h-full"
              >
                <Card hoverable className="flex h-full flex-col justify-between">
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                      {PROVENANCE_LABELS[cs.provenance as CaseStudyProvenanceValue]}
                    </p>
                    <h3 className="mt-2 font-heading text-xl font-bold text-text group-hover:text-accent">
                      {cs.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-muted">
                      {cs.summary}
                    </p>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                    Read case study
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
      <CTA />
    </>
  );
}
