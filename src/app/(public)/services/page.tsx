import { servicePlans } from "@/lib/service-plans";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import { SERVICES, SERVICES_OVERVIEW } from "@/config/services";
import { copy, websitePlans } from "@/lib/catalog";
import { money } from "@/lib/plan-utils";
import { ServiceImage } from "@/components/ui/ServiceImage";
import { ServiceStickyNav } from "@/components/sections/ServiceStickyNav";
import { ServiceShowcase } from "@/components/sections/ServiceShowcase";
import { Process, meta } from "@/components/sections/Public";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildServicesListSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

const SERVICES_PAGE_DESC =
  "Nine core IT services from WebSpark360: websites, mobile apps, custom software, UI/UX, SEO, Shopify, AI automation, CRM & chatbots, and cloud.";

export const metadata = meta(
  "IT Services & Software Solutions",
  SERVICES_PAGE_DESC,
  "/services",
  {
    image: SERVICES_OVERVIEW.image,
    imageAlt: SERVICES_OVERVIEW.imageAlt,
  },
);

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Services", path: "/services" },
];

export default async function ServicesPage() {
  const [plans, specialized, siteData] = await Promise.all([
    websitePlans(),
    servicePlans(),
    copy(),
  ]);
  const lowestPlan = plans[0];
  const startingPrice = lowestPlan ? money(lowestPlan.price) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/services",
        name: "IT Services & Software Solutions | WebSpark360",
        description: SERVICES_PAGE_DESC,
        type: "CollectionPage",
        breadcrumbPath: "/services",
        aboutId: ORG_ID,
        primaryImagePath: SERVICES_OVERVIEW.image,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/services"),
      buildServicesListSchema(
        SERVICES.map((s) => {
          const matched = specialized.find((p) => p.slug === s.slug);
          const dynamicStart =
            s.slug === "website-development" && lowestPlan
              ? lowestPlan.price
              : matched?.startingPrice ?? s.startingPrice;
          return {
            slug: s.slug,
            name: s.title,
            description: s.description,
            imagePath: s.image,
            startingPrice: dynamicStart,
          };
        }),
        siteData.siteName,
      ),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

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
            <Breadcrumbs items={BREADCRUMBS} tone="dark" />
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
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/pricing"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-footer-bg px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-footer-bg/90"
            >
              View all plans
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/work"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-bg-soft px-5 py-3 text-sm font-semibold text-text transition-colors hover:border-accent hover:text-accent"
            >
              See live client work
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center px-3 py-2 text-sm font-semibold text-accent hover:underline"
            >
              About our team →
            </Link>
          </div>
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
                  href={`mailto:${siteData.email}`}
                  className="inline-flex min-h-10 items-center gap-2 hover:text-white"
                >
                  <Mail className="h-4 w-4 text-primary" />
                  {siteData.email}
                </TrackedLink>
                <TrackedLink
                  event="phone_click"
                  location="services_page"
                  contactType="business"
                  href={siteData.contacts.businessTelHref}
                  className="inline-flex min-h-10 items-center gap-2 font-semibold text-white hover:text-primary"
                >
                  <Phone className="h-4 w-4 text-primary" />
                  {siteData.contacts.businessPhone}
                </TrackedLink>
                {siteData.contacts.businessWhatsappHref && (
                  <TrackedLink
                    event="whatsapp_click"
                    location="services_page"
                    contactType="business"
                    href={siteData.contacts.businessWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4 text-[#4ADE80]" />
                    WhatsApp Business
                  </TrackedLink>
                )}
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
