import { servicePlans } from "@/lib/service-plans";
import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { SERVICES, SERVICES_OVERVIEW } from "@/config/services";
import { websitePlans } from "@/lib/catalog";
import { money } from "@/lib/plan-utils";
import { canonicalUrl } from "@/lib/site";
import { ServiceImage } from "@/components/ui/ServiceImage";
import { ServiceStickyNav } from "@/components/sections/ServiceStickyNav";
import { ServiceShowcase } from "@/components/sections/ServiceShowcase";
import { Process, meta } from "@/components/sections/Public";
import { TrackedLink } from "@/components/analytics/TrackedLink";

export const dynamic = "force-dynamic";

export const metadata = {
  ...meta(
    "Services",
    "Nine core IT services from WebSpark360: websites, mobile apps, custom software, UI/UX, SEO, Shopify, AI automation, CRM & chatbots, and cloud.",
    "/services",
  ),
  openGraph: {
    title: "Services | WebSpark360",
    description: "Nine services, one team, from idea to launch and beyond.",
    type: "website",
    siteName: "WebSpark360",
    locale: "en_IN",
    url: canonicalUrl("/services"),
    images: [{ url: SERVICES_OVERVIEW.image, alt: SERVICES_OVERVIEW.imageAlt }],
  },
};

export default async function ServicesPage() {
  const [plans, specialized] = await Promise.all([websitePlans(), servicePlans()]);
  const lowestPlan = plans[0];
  const startingPrice = lowestPlan ? money(lowestPlan.price) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "WebSpark360 Services",
    itemListElement: SERVICES.map((s, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: s.title,
        description: s.description,
        url: `${origin}/services/${s.slug}`,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c"),
        }}
      />

      {/* 1. Page Header Banner */}
      <section className="wrap pt-8 pb-6">
        <div className="relative overflow-hidden rounded-[32px] border border-border bg-footer-bg p-8 text-white sm:p-12 lg:p-16">
          <ServiceImage
            src={SERVICES_OVERVIEW.image}
            alt={SERVICES_OVERVIEW.imageAlt}
            title="WebSpark360 Services"
            icon="Globe"
            priority
            sizes="(min-width: 1200px) 1200px, 100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B1220]/95 via-[#0B1220]/80 to-[#0B1220]/35"
          />
          <div className="relative z-10 max-w-2xl">
            <nav aria-label="Breadcrumb" className="text-xs text-white/70">
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-white">Services</span>
            </nav>
            <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
              OUR SERVICES
            </p>
            <h1 className="mt-3 max-w-[16ch] font-heading text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Everything you need to go digital
            </h1>
            <p className="mt-4 text-base text-white/80 sm:text-lg">
              Nine services, one team, from idea to launch and beyond.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                href="/#footer-contact"
                className="inline-flex min-h-11 items-center gap-2 rounded-btn bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-hover"
              >
                Get Free Quote
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-11 items-center rounded-btn border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                View plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Sticky Service Nav */}
      <ServiceStickyNav services={SERVICES} />

      {/* 3. Service Showcase Rows */}
      <section className="wrap py-16 lg:py-24">
        <div className="space-y-16 lg:space-y-24">
          {SERVICES.map((service, index) => (
            <ServiceShowcase
              key={service.slug}
              service={service}
              deliverables={specialized.find((plan) => plan.slug === service.slug)?.bullets}
              index={index}
              total={SERVICES.length}
              startingPlanPriceFormatted={
                service.slug === "website-development" && startingPrice
                  ? startingPrice
                  : money(specialized.find((plan) => plan.slug === service.slug)?.startingPrice ?? service.startingPrice)
              }
            />
          ))}
        </div>
      </section>

      {/* 4. Process Strip */}
      <div className="border-t border-border bg-bg-soft">
        <Process />
      </div>

      {/* 5. Plans Teaser */}
      <section className="border-y border-border bg-bg py-14">
        <div className="wrap flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl font-bold text-text sm:text-3xl">
              Simple, transparent plans
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              {startingPrice
                ? `Website packages starting from ${startingPrice} with clear deliverables and support.`
                : "Website packages with clear deliverables and post-launch support."}
            </p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-footer-bg px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-footer-bg/90"
          >
            View all plans
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 6. Final CTA */}
      <section className="wrap py-16">
        <div className="rounded-[32px] bg-footer-bg p-8 text-white sm:p-12 lg:p-14">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
                Have a project in mind?
              </h2>
              <p className="mt-3 text-base text-white/75">
                Tell us what you are building and our Noida team will prepare a clear roadmap and quotation.
              </p>
              <div className="mt-5 flex flex-wrap gap-6 text-sm text-white/80">
                <TrackedLink
                  event="email_click"
                  location="services_page"
                  href="mailto:hello@webspark360.com"
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <Mail className="h-4 w-4 text-primary" />
                  hello@webspark360.com
                </TrackedLink>
                <TrackedLink
                  event="phone_click"
                  location="services_page"
                  href="tel:+919936706276"
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <Phone className="h-4 w-4 text-primary" />
                  +91 99367 06276
                </TrackedLink>
              </div>
            </div>
            <div>
              <Link
                href="/#footer-contact"
                className="inline-flex min-h-11 items-center gap-2 rounded-btn bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-hover"
              >
                Get Free Quote
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
