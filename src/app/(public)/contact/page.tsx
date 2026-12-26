import { Phone, MessageCircle, Mail, MapPin, UserRound } from "lucide-react";
import { LEGACY_SERVICE_SLUGS, SERVICES } from "@/config/services";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { active, copy, websitePlans } from "@/lib/catalog";
import { ContactForm } from "@/components/forms/ContactForm";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { SocialPlatformIcon } from "@/components/ui/SocialPlatformIcon";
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
            Have a project in mind? Connect with our team for quotations and customer support, or speak directly with our founder for partnerships.
          </p>
        </div>

        {/* Primary Visual Priority: Business & Sales Enquiries */}
        <div className="rounded-card border border-primary/55 bg-primary/15 p-4 sm:p-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-sky-300">
            BUSINESS &amp; SALES ENQUIRIES
          </p>
          <p className="mt-1.5 font-heading text-xl font-bold tabular-nums text-white">
            {data.contacts.businessPhone}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-white/80">
            Project discussions, quotations and customer support
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <TrackedLink
              event="phone_click"
              location="contact_page"
              contactType="business"
              href={data.contacts.businessTelHref}
              aria-label={`Call Business & Sales Enquiries at ${data.contacts.businessPhone}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-btn bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Phone aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Call us</span>
            </TrackedLink>
            {data.contacts.businessWhatsappHref && (
              <TrackedLink
                event="whatsapp_click"
                location="contact_page"
                contactType="business"
                href={data.contacts.businessWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with WebSpark360 Business on WhatsApp at ${data.contacts.businessPhone}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-btn border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MessageCircle aria-hidden="true" className="h-3.5 w-3.5 text-[#4ADE80]" />
                <span>WhatsApp</span>
              </TrackedLink>
            )}
          </div>
        </div>

        {/* Secondary Distinct Option: Founder Direct Contact */}
        {(data.contacts.founderTelHref || data.contacts.founderWhatsappHref) && (
          <div className="rounded-card border border-border-dark bg-white/5 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-white/70">
              <UserRound aria-hidden="true" className="h-3.5 w-3.5 text-coral-500" />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
                FOUNDER DIRECT CONTACT
              </p>
            </div>
            <p className="mt-1.5 text-sm font-semibold text-white">
              {data.contacts.founderName} ·{" "}
              <span className="font-normal text-white/75">
                {data.contacts.founderRole} — {data.siteName}
              </span>
            </p>
            {data.contacts.founderPhone && (
              <p className="mt-1 font-heading text-base font-bold tabular-nums text-white">
                {data.contacts.founderPhone}
              </p>
            )}
            <p className="mt-1 text-xs leading-relaxed text-white/70">
              Business partnerships, escalations and direct discussions
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {data.contacts.founderTelHref && (
                <TrackedLink
                  event="phone_click"
                  location="contact_page"
                  contactType="founder"
                  href={data.contacts.founderTelHref}
                  aria-label={`Contact Founder ${data.contacts.founderName} at ${data.contacts.founderPhone}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-btn border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-coral-500 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Phone aria-hidden="true" className="h-3.5 w-3.5 text-coral-500" />
                  <span>Contact founder</span>
                </TrackedLink>
              )}
              {data.contacts.founderWhatsappHref && (
                <TrackedLink
                  event="whatsapp_click"
                  location="contact_page"
                  contactType="founder"
                  href={data.contacts.founderWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Message Founder ${data.contacts.founderName} on WhatsApp`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-btn border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <MessageCircle aria-hidden="true" className="h-3.5 w-3.5 text-[#4ADE80]" />
                  <span>Founder WhatsApp</span>
                </TrackedLink>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col items-start space-y-2 border-t border-border-dark pt-4 font-mono text-xs sm:text-sm">
          <TrackedLink
            event="email_click"
            location="contact_page"
            className="inline-flex min-h-10 items-center gap-2 py-1 text-coral-500 hover:underline"
            href={`mailto:${data.email}`}
          >
            <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{data.email}</span>
          </TrackedLink>
          <TrackedLink
            event="email_click"
            location="contact_page"
            className="inline-flex min-h-10 items-center gap-2 py-1 text-white/85 hover:text-coral-500 hover:underline"
            href={`mailto:${data.supportEmail}`}
          >
            <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{data.supportEmail}</span>
          </TrackedLink>
          <TrackedLink
            event="email_click"
            location="contact_page"
            className="inline-flex min-h-10 items-center gap-2 py-1 text-white/85 hover:text-coral-500 hover:underline"
            href={`mailto:${data.techEmail}`}
          >
            <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{data.techEmail}</span>
          </TrackedLink>
          <p className="inline-flex items-center gap-2 pt-2 text-white/65">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{data.address}</span>
          </p>
          {data.brand.verifiedCompanyProfiles.length > 0 && (
            <div className="w-full pt-3">
              <p className="mb-2 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
                Official Company Profiles
              </p>
              <div className="flex flex-wrap gap-2">
                {data.brand.verifiedCompanyProfiles.map((prof) => (
                  <TrackedLink
                    key={prof.id}
                    event="social_click"
                    platform={prof.id}
                    location="contact_page"
                    href={prof.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WebSpark360 on ${prof.shortLabel}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-btn border border-white/15 bg-white/5 px-2.5 py-1.5 font-sans text-xs font-medium text-white/85 hover:border-primary hover:bg-white/10 hover:text-white"
                  >
                    <SocialPlatformIcon platform={prof.id} className="h-3.5 w-3.5" />
                    <span>{prof.shortLabel}</span>
                  </TrackedLink>
                ))}
              </div>
            </div>
          )}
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
