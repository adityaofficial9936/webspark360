"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Catalog } from "@/lib/catalog";
import { money } from "@/lib/plan-utils";
import { PlanCarousel } from "@/components/sections/PricingCards";
import { trackSelectPlan } from "@/lib/analytics";

export function PricingTabs({
  plans,
  extras,
  care,
  highlightedSlug,
}: {
  plans: Catalog["plans"];
  extras: Catalog["extras"];
  care: Catalog["care"];
  highlightedSlug?: string | null;
}) {
  const [tab, setTab] = useState<"plans" | "addons" | "care">("plans");

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash === "add-ons") setTab("addons");
      else if (hash === "care-plans") setTab("care");
      else if (["starter", "professional", "premium", "elite"].includes(hash)) {
        setTab("plans");
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  return (
    <div id="add-ons" className="scroll-mt-28 space-y-8">
      <div id="care-plans" className="inline-flex scroll-mt-28 rounded-card border border-border bg-bg-soft p-1">
        {[
          { id: "plans", label: "Website plans" },
          { id: "addons", label: "Add-ons" },
          { id: "care", label: "Care plans" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`min-h-10 rounded-btn px-4 text-sm font-semibold transition-colors ${
              tab === item.id ? "bg-accent text-white shadow-sm" : "text-muted hover:text-text"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "plans" && (
        <PlanCarousel plans={plans} highlightedSlug={highlightedSlug} />
      )}

      {tab === "addons" && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {extras.map((extra) => (
            <div
              key={extra.id}
              className="flex flex-col justify-between rounded-card border border-border bg-bg p-5 shadow-sm"
            >
              <div>
                <h3 className="font-heading text-lg font-bold text-text">{extra.name}</h3>
                <p className="mt-1 font-heading text-2xl font-bold text-accent">
                  {money(extra.price)}
                  {extra.unit ? <span className="text-xs font-normal text-muted"> {extra.unit}</span> : null}
                </p>
              </div>
              <Button asChild variant="secondary" size="sm" className="mt-5 w-full">
                <Link
                  href={`/contact?service=${encodeURIComponent(extra.name)}`}
                  onClick={() =>
                    trackSelectPlan({
                      planSlug: extra.id,
                      planName: extra.name,
                      billingType: "addon",
                      value: extra.price,
                    })
                  }
                >
                  Add to quote
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}

      {tab === "care" && (
        <div className="grid gap-6 md:grid-cols-3">
          {care.map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between rounded-card border border-border bg-bg p-6 shadow-sm"
            >
              <div>
                <span className="font-mono text-xs font-semibold uppercase text-accent">
                  MONTHLY CARE
                </span>
                <h3 className="mt-2 font-heading text-xl font-bold text-text">{c.name}</h3>
                <p className="mt-2 font-heading text-3xl font-bold text-text">
                  {money(c.price)}
                  <span className="text-sm font-normal text-muted">/mo</span>
                </p>
                <p className="mt-3 text-sm text-muted">{c.features.join(", ")}</p>
              </div>
              <Button asChild variant="secondary" className="mt-6 w-full">
                <Link
                  href={`/contact?service=${encodeURIComponent(c.name)}`}
                  onClick={() =>
                    trackSelectPlan({
                      planSlug: c.id,
                      planName: c.name,
                      billingType: "monthly_care",
                      value: c.price,
                    })
                  }
                >
                  Add to quote
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
