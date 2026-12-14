import { catalog, commonFeatures, tables } from "@/lib/catalog";
import { PricingCards } from "@/components/sections/PricingCards";
import { Intro, meta } from "@/components/sections/Public";
import { Button } from "@/components/ui/button";
import { NeoTable } from "@/components/ui/table";
import { CTA } from "@/components/sections/CTA";
import { Download } from "lucide-react";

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
  const included = commonFeatures(data.plans);
  return (
    <>
      <Intro
        title="Website plans"
        description="Compare one-time website costs, delivery and support. Choose a package to request a detailed quotation."
      />
      <div className="wrap block-space">
        {!!data.plans.length && (
          <>
            <Button variant="secondary" asChild>
              <a href="/docs/WebSpark360_Website_Plans.pdf" download>
                <Download size={18} />
                Download plans PDF
              </a>
            </Button>
            <PricingCards plans={data.plans} />
            {!!included.length && (
              <section className="rounded-card border-2 border-ink bg-sun p-6">
                <h2 className="text-2xl font-bold">Included in every plan</h2>
                <ul className="mt-4 grid list-inside list-disc gap-2 sm:grid-cols-2">
                  {included.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
        {tables(data).map((table) => (
          <section key={table.title} className="space-y-5 pt-7">
            <h2 className="section-title">{table.title}</h2>
            <NeoTable headers={table.headers} rows={table.rows} />
          </section>
        ))}
        {!!data.infrastructure.length && (
          <section className="pt-8">
            <h2 className="section-title">Hosting, domains and email</h2>
            <ul className="mt-5 list-disc space-y-2 pl-5">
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
