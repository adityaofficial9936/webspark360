import { SERVICES } from "@/config/services";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { active, copy, websitePlans } from "@/lib/catalog";
import { ContactForm } from "@/components/forms/ContactForm";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { meta } from "@/components/sections/Public";

export function generateMetadata() {
  return {
    ...meta(
      "Get a Free Quote",
      "Share your goals, preferred plan and budget for a personalized project quotation.",
    ),
    alternates: { canonical: "/contact" },
  };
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
  const serviceTitles = Array.from(new Set([
    ...services.map((s) => s.title),
    ...SERVICES.map((s) => s.title),
  ]));
  const service =
    selected?.service ||
    services.find((s) => s.title === requested || s.slug === requested)
      ?.title ||
    SERVICES.find((s) => s.title === requested || s.slug === requested)?.title ||
    "";
  return (
    <div className="wrap grid items-start gap-10 py-12 lg:grid-cols-[1fr_2fr] lg:py-20">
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
  );
}
