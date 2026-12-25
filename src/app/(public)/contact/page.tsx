import { LEGACY_SERVICE_SLUGS, SERVICES } from "@/config/services";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { active, copy, websitePlans } from "@/lib/catalog";
import { ContactForm } from "@/components/forms/ContactForm";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { meta } from "@/components/sections/Public";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

const CONTACT_TITLE = "Get a Free Project Quote";
const CONTACT_DESC =
  "Share your goals, preferred plan, and timeline with WebSpark360 for a personalized website, app, software, or AI quotation.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Contact", path: "/contact" },
];

export function generateMetadata() {
  return meta(CONTACT_TITLE, CONTACT_DESC, "/contact");
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [query, services, packages, data] = await Promise.all([
    searchParams,
    prisma.service.findMany({
      ...active,
      select: { id: true, title: true, slug: true },
    }),
    websitePlans(),
    copy(),
  ]);
  const param = z.string().trim().max(120).catch("");
  const plans = packages.map((p) => ({
    name: p.name,
    slug: p.slug,
    service: services.find((s) => s.id === p.serviceId)?.title || "",
  }));
  const selected = plans.find((p) => p.slug === param.parse(query.plan));
  const requested = param.parse(query.service);
  const canonicalDbTitles = services
    .filter((s) => !LEGACY_SERVICE_SLUGS.has(s.slug))
    .map((s) => s.title);
  const serviceTitles = Array.from(new Set([
    ...SERVICES.map((s) => s.title),
    ...canonicalDbTitles,
  ]));
  const service =
    selected?.service ||
    services.find((s) => s.title === requested || s.slug === requested)
      ?.title ||
    SERVICES.find((s) => s.title === requested || s.slug === requested)?.title ||
    "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/contact",
        name: `${CONTACT_TITLE} | WebSpark360`,
        description: CONTACT_DESC,
        type: "ContactPage",
        breadcrumbPath: "/contact",
        mainEntityId: ORG_ID,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/contact"),
    ],
  };

  return (
    <div className="wrap py-10 lg:py-16">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={BREADCRUMBS} className="mb-6" />
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_2fr]">
      <aside className="space-y-6 rounded-card border border-border-dark bg-ink-950 p-6 text-white shadow-lg sm:p-8">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-coral-500">
            CONTACT &amp; QUOTE
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-white sm:text-4xl">
            Get a Free Quote
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            Tell us what you want to build. We&apos;ll prepare a personalized quotation
            with deliverables, infrastructure costs, and delivery milestones.
          </p>
        </div>
        <div className="flex flex-col items-start space-y-2 border-t border-border-dark pt-4 font-mono text-xs sm:text-sm">
          <TrackedLink
            event="email_click"
            location="contact_page"
            className="py-2 text-coral-500 hover:underline"
            href={"mailto:" + data.email}
          >
            {data.email}
          </TrackedLink>
          <TrackedLink
            event="email_click"
            location="contact_page"
            className="py-2 text-white/85 hover:text-coral-500 hover:underline"
            href="mailto:support@webspark360.com"
          >
            support@webspark360.com
          </TrackedLink>
          <TrackedLink
            event="email_click"
            location="contact_page"
            className="py-2 text-white/85 hover:text-coral-500 hover:underline"
            href="mailto:tech@webspark360.com"
          >
            tech@webspark360.com
          </TrackedLink>
          <TrackedLink
            event="phone_click"
            location="contact_page"
            className="py-2 text-white/85 hover:text-coral-500 hover:underline"
            href={"tel:" + data.phone.replace(/[^+0-9]/g, "")}
          >
            {data.phone}
          </TrackedLink>
          <p className="pt-2 text-white/60">{data.address}</p>
        </div>
      </aside>
      <ContactForm
        key={service + ":" + selected?.slug}
        services={serviceTitles}
        plans={plans}
        initialPlan={selected?.slug || ""}
        initialService={service}
      />
      </div>
    </div>
  );
}
