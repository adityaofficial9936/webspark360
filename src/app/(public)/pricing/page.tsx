import { servicePlans } from "@/lib/service-plans";
import { SERVICES } from "@/config/services";
import Link from "next/link";
import { Download, Check, ArrowRight } from "lucide-react";
import { catalog } from "@/lib/catalog";
import { money } from "@/lib/plan-utils";
import { Intro, meta } from "@/components/sections/Public";
import { PricingTabs } from "@/components/sections/PricingTabs";
import { PlanFinder } from "@/components/sections/PlanFinder";
import { Button } from "@/components/ui/button";
import { CTA } from "@/components/sections/CTA";
import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildPricingOfferCatalogSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

const PRICING_TITLE = "Service Pricing & Website Packages";
const PRICING_DESC =
  "Compare transparent INR website packages and starting prices for mobile apps, custom software, UI/UX design, SEO, e-commerce, automation, CRM, and cloud services.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Pricing", path: "/pricing" },
];

export function generateMetadata() {
  return meta(PRICING_TITLE, PRICING_DESC, "/pricing");
}

export default async function PricingPage() {
  const [data, specialized] = await Promise.all([catalog(), servicePlans()]);
  const offerCatalog = buildPricingOfferCatalogSchema({
    websitePlans: data.plans,
    specializedServices: specialized,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/pricing",
        name: `${PRICING_TITLE} | WebSpark360`,
        description: PRICING_DESC,
        type: "CollectionPage",
        breadcrumbPath: "/pricing",
        aboutId: ORG_ID,
        mainEntityId: offerCatalog["@id"],
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/pricing"),
      offerCatalog,
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <TrackOnMount event="pricing_view" section="pricing_page" />
      <Intro
        title="Plans and pricing"
        description="Compare website packages or explore starting prices for our other services."
        breadcrumbs={BREADCRUMBS}
      />
      <div className="wrap block-space">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-muted">
            Domain &amp; hosting billed directly by provider · 40/30/30 milestone schedule · Source code handover after full payment
          </p>
          <Link href="#service-plans" className="font-semibold text-accent hover:underline">
            View other service plans ↓
          </Link>
          <Button variant="secondary" asChild>
            <a href="/docs/WebSpark360_Website_Plans.pdf" download>
              <Download size={16} />
              Website plans PDF
            </a>
          </Button>
        </div>

        <section id="website-development" aria-labelledby="website-plans-heading" className="scroll-mt-28 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                WEBSITE PACKAGES
              </p>
              <h2 id="website-plans-heading" className="mt-1 font-heading text-2xl font-bold text-text sm:text-3xl">
                Website Development Plans
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
              <Link
                href="/services/website-development"
                className="text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                Website development details →
              </Link>
              <Link
                href="/work"
                className="text-text hover:text-accent hover:underline"
              >
                See live builds →
              </Link>
            </div>
          </div>

          <PricingTabs
            plans={data.plans}
            extras={data.extras}
            care={data.care}
          />
        </section>

        <div id="finder" className="scroll-mt-28">
          <PlanFinder />
        </div>

        <section id="service-plans" className="scroll-mt-28 space-y-6 pt-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              SERVICE PLANS
            </p>
            <h2 className="mt-2 section-title text-text">
              Beyond website development
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Choose a service to request a quote. Your final price depends on the features and scope you need.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {specialized.map((service) => {
              const cfg = SERVICES.find((s) => s.slug === service.slug);
              return (
              <div
                key={service.slug} id={service.slug}
                className="scroll-mt-28 flex h-full flex-col justify-between rounded-card border border-border bg-bg p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
              >
                <div>
                  <h3 className="font-heading text-lg font-bold text-text">
                    <Link href={`/services/${service.slug}`} className="hover:underline">{service.title}</Link>
                  </h3>
                  <p className="mt-1 text-xs text-muted">{service.shortDescription}</p>
                  <p className="mt-4 font-heading text-2xl font-bold tabular-nums text-accent">
                    <span className="text-sm font-medium text-muted">From </span>{money(service.startingPrice)}
                  </p>
                  {cfg?.scopeClarifier && (
                    <p className="mt-1.5 text-[11px] leading-snug text-muted">
                      {cfg.scopeClarifier}
                    </p>
                  )}
                  <ul className="mt-4 space-y-2 border-t border-border pt-3.5 text-xs text-text">
                    {service.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 space-y-2.5">
                  <Link
                    href={`/contact?service=${encodeURIComponent(service.title)}`}
                    aria-label={`Request a quote for ${service.title}`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-btn border border-border bg-bg-soft px-4 text-xs font-semibold text-text transition-colors hover:border-accent hover:bg-accent hover:text-white"
                  >
                    Request a quote
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex min-h-9 w-full items-center justify-center text-xs font-semibold text-accent hover:underline"
                  >
                    View {service.title} details →
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
        </section>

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
