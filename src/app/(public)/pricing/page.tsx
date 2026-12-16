import { Download } from "lucide-react";
import { catalog, tables } from "@/lib/catalog";
import { Intro, meta } from "@/components/sections/Public";
import { PricingTabs } from "@/components/sections/PricingTabs";
import { CompareTable } from "@/components/sections/CompareTable";
import { PlanFinder } from "@/components/sections/PlanFinder";
import { Button } from "@/components/ui/button";
import { CTA } from "@/components/sections/CTA";

export function generateMetadata() {
  return {
    ...meta(
      "Website pricing",
      "Compare website packages, delivery, support and optional monthly care.",
    ),
    alternates: { canonical: "/pricing" },
  };
}

export default async function PricingPage() {
  const data = await catalog();
  const [compareTable] = tables(data);

  return (
    <>
      <Intro
        title="Simple plans for every stage"
        description="Compare one-time website costs, delivery timelines, and support. Choose a package to request a personalized quotation."
      />
      <div className="wrap block-space">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-muted">
            Domain &amp; hosting billed directly by provider · 40/30/30 milestone schedule · Source code handover after full payment
          </p>
          <Button variant="secondary" asChild>
            <a href="/docs/WebSpark360_Website_Plans.pdf" download>
              <Download size={16} />
              Download plans PDF
            </a>
          </Button>
        </div>

        <PricingTabs
          plans={data.plans}
          extras={data.extras}
          care={data.care}
        />

        <div id="finder" className="scroll-mt-28">
          <PlanFinder />
        </div>

        {compareTable && (
          <section className="space-y-4 pt-4">
            <h2 className="section-title text-text">{compareTable.title}</h2>
            <CompareTable headers={compareTable.headers} rows={compareTable.rows} />
          </section>
        )}

        {!!data.infrastructure.length && (
          <section className="rounded-card border border-border bg-bg-soft p-6">
            <h2 className="font-heading text-xl font-bold text-text">
              Hosting, domains &amp; email
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
              {data.infrastructure.map((i) => (
                <li key={i.id}>{i.text}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <CTA />
    </>
  );
}
