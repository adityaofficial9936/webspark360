import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { copy } from "@/lib/catalog";
import { Process, meta } from "@/components/sections/Public";
import { AboutScrollHero } from "@/components/sections/AboutScrollHero";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

const ABOUT_TITLE = "About WebSpark360 — IT Services & Digital Team";
const ABOUT_DESC =
  "Meet WebSpark360 in Noida, Uttar Pradesh—learn how our engineering team takes websites, mobile apps, and custom software from discovery to launch.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/about" },
];

export function generateMetadata() {
  return meta(ABOUT_TITLE, ABOUT_DESC, "/about");
}

export default async function About() {
  const data = await copy();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/about",
        name: ABOUT_TITLE,
        description: ABOUT_DESC,
        type: "AboutPage",
        breadcrumbPath: "/about",
        mainEntityId: ORG_ID,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/about"),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <AboutScrollHero
        siteName={data.siteName}
        address={data.address}
        breadcrumbs={BREADCRUMBS}
      />
      <Process />
      <section className="wrap py-12 lg:py-16">
        <div className="grid gap-6 rounded-card border border-border bg-bg-soft p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-2 lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              CAPABILITIES &amp; PROOF
            </p>
            <h2 className="font-heading text-2xl font-bold text-text sm:text-3xl">
              Explore our services &amp; live client work
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              See the nine core IT services we deliver from Noida—or browse shipped storefronts, booking platforms, and industrial websites on Our Work.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-6 lg:justify-end">
            <Link
              href="/services"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-btn bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Explore All 9 Services
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/work"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-btn border border-border bg-bg px-4 py-2 text-sm font-semibold text-text hover:border-accent hover:text-accent"
            >
              View Live Client Work
            </Link>
            <Link
              href="/services/website-development"
              className="inline-flex min-h-10 items-center px-3 py-2 text-sm font-semibold text-accent hover:underline"
            >
              Website Development
            </Link>
            <Link
              href="/services/custom-software"
              className="inline-flex min-h-10 items-center px-3 py-2 text-sm font-semibold text-accent hover:underline"
            >
              Custom Software &amp; CRM
            </Link>
          </div>
        </div>
      </section>
      <CTA />
    </>
  );
}
