import Link from "next/link";
import { ArrowRight, Code2, ShieldCheck, FileCheck2, Building2, Phone, MessageCircle } from "lucide-react";
import { z } from "zod";
import { copy } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { Process, meta } from "@/components/sections/Public";
import { AboutScrollHero } from "@/components/sections/AboutScrollHero";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import {
  FOUNDER_ID,
  ORG_ID,
  buildBreadcrumbSchema,
  buildFounderPersonSchema,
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
  const [data, founderAuthor] = await Promise.all([
    copy(),
    prisma.blogAuthor
      .findFirst({
        where: {
          isActive: true,
          OR: [{ schemaPersonId: FOUNDER_ID }, { slug: "aditya-yadav" }],
        },
        select: { socialLinks: true, bio: true },
      })
      .catch(() => null),
  ]);

  const founderSocials = z
    .object({
      linkedin: z.string().optional(),
      youtube: z.string().optional(),
      x: z.string().optional(),
      instagram: z.string().optional(),
    })
    .catch({})
    .parse(founderAuthor?.socialLinks);
  const founderSameAs = [
    founderSocials.linkedin,
    founderSocials.youtube,
    founderSocials.x,
    founderSocials.instagram,
  ].filter((u): u is string => Boolean(u && u.startsWith("https://")));

  const founderProfileLinks = (
    [
      founderSocials.linkedin
        ? { platform: "linkedin", label: "LinkedIn", url: founderSocials.linkedin }
        : null,
      founderSocials.youtube
        ? { platform: "youtube", label: "YouTube", url: founderSocials.youtube }
        : null,
      founderSocials.x
        ? { platform: "x", label: "X", url: founderSocials.x }
        : null,
      founderSocials.instagram
        ? { platform: "instagram", label: "Instagram", url: founderSocials.instagram }
        : null,
    ] as const
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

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
      buildFounderPersonSchema({
        name: data.founderName,
        jobTitle: data.founderRole,
        address: data.address,
        telephone: data.contacts.founderPhoneE164,
        email: data.email,
        sameAs: founderSameAs,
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
      <section
        id="engineering-standards"
        aria-labelledby="standards-heading"
        className="wrap scroll-mt-24 pt-12 lg:pt-16"
      >
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            LEADERSHIP &amp; OPERATING PRINCIPLES
          </p>
          <h2 id="standards-heading" className="section-title text-text">
            How we operate &amp; protect client ownership
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Founded by <strong className="font-semibold text-text">Aditya Yadav</strong> in Noida, Uttar Pradesh, WebSpark360 builds on three years of independent delivery—running on written scope documents, transparent INR milestones, and clear technical handover.
          </p>
        </div>

        <div className="mt-6 rounded-card border border-border bg-bg-soft p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                FOUNDER &amp; CEO
              </p>
              <h3 className="mt-1 font-heading text-xl font-bold text-text">
                {data.founderName}
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
                Leading WebSpark360 from Noida, Uttar Pradesh, India—helping startups and growing businesses transition from manual workflows to reliable websites, custom software, and automation systems. Direct contact open for business partnerships and founder discussions.
              </p>
              {founderProfileLinks.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Founder Profiles:
                  </span>
                  {founderProfileLinks.map((prof) => (
                    <TrackedLink
                      key={prof.platform}
                      event="social_click"
                      platform={prof.platform}
                      location="about_founder"
                      href={prof.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center rounded-btn border border-border bg-white px-2.5 py-1 font-semibold text-text hover:border-accent hover:text-accent"
                    >
                      {prof.label}
                    </TrackedLink>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2 text-xs text-muted sm:text-right">
              <p className="font-semibold text-text">{data.address}</p>
              <div>
                <TrackedLink
                  event="email_click"
                  location="about_page"
                  href={`mailto:${data.email}`}
                  className="inline-block font-semibold text-accent hover:underline"
                >
                  {data.email}
                </TrackedLink>
              </div>
              {data.contacts.founderTelHref && (
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <TrackedLink
                    event="phone_click"
                    location="about_page"
                    contactType="founder"
                    href={data.contacts.founderTelHref}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-btn border border-border bg-bg px-3 py-1.5 font-semibold tabular-nums text-text hover:border-accent hover:text-accent"
                  >
                    <Phone aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                    <span>Founder Direct: {data.contacts.founderPhone}</span>
                  </TrackedLink>
                  {data.contacts.founderWhatsappHref && (
                    <TrackedLink
                      event="whatsapp_click"
                      location="about_page"
                      contactType="founder"
                      href={data.contacts.founderWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-btn border border-border bg-bg px-3 py-1.5 font-semibold text-text hover:border-accent hover:text-accent"
                    >
                      <MessageCircle aria-hidden="true" className="h-3.5 w-3.5 text-[#16A34A]" />
                      <span>WhatsApp</span>
                    </TrackedLink>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {[
            {
              icon: Building2,
              title: "Built in Noida, serving India & remote teams",
              body: "Operating from Noida, Uttar Pradesh, India with 3+ years of delivery experience across 50+ projects and 30+ customers in engineering, retail, coaching, wellness, and B2B operations.",
            },
            {
              icon: FileCheck2,
              title: "40 / 30 / 30 milestones & itemized quotes",
              body: "Every project starts with a written scope and 15-day quotation specifying pages or modules, 2–4 consolidated revision rounds, package bug-fix support (30–90 days), and timelines starting after advance and asset handover.",
            },
            {
              icon: ShieldCheck,
              title: "Client domain, hosting & source-code handover",
              body: "Domain registrations and hosting remain provider costs paid by the client; third-party plugins, APIs, and stock assets retain their own license terms, and website source code is handed over after full applicable payment.",
            },
            {
              icon: Code2,
              title: "Verified modern production engineering",
              body: "Active delivery built on Next.js, React, TypeScript, Tailwind CSS, Node.js, PostgreSQL, Prisma, and Razorpay integrations—clearly separating live core stacks from per-scope third-party integrations.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-card border border-border bg-bg p-6 shadow-sm"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-btn bg-accent/10 text-accent">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-heading text-lg font-bold text-text">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-bg-soft px-6 py-4 text-xs text-muted sm:text-sm">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Business &amp; Sales Enquiries:</span>
            <TrackedLink
              event="email_click"
              location="about_page"
              href={`mailto:${data.email}`}
              className="font-semibold text-accent hover:underline"
            >
              {data.email}
            </TrackedLink>
            {data.contacts.businessTelHref ? (
              <>
                <span aria-hidden="true">·</span>
                <TrackedLink
                  event="phone_click"
                  location="about_page"
                  contactType="business"
                  href={data.contacts.businessTelHref}
                  className="font-semibold tabular-nums text-text hover:text-accent hover:underline"
                >
                  {data.contacts.businessPhone}
                </TrackedLink>
              </>
            ) : null}
          </p>
          <Link href="/terms" className="font-semibold text-accent hover:underline">
            Review Milestone &amp; Ownership Terms →
          </Link>
        </div>
      </section>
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
