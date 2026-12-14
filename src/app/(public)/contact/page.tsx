import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { active, copy, websitePlans } from "@/lib/catalog";
import { ContactForm } from "@/components/forms/ContactForm";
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
  const service =
    selected?.service ||
    services.find((s) => s.title === requested || s.slug === requested)
      ?.title ||
    "";
  return (
    <div className="wrap grid items-start gap-10 py-12 lg:grid-cols-[1fr_2fr] lg:py-20">
      <header className="space-y-6">
        <h1 className="headline">Get a Free Quote</h1>
        <p className="text-lg">
          Tell us what you want to build. We’ll prepare a personalized quotation
          with deliverables, infrastructure costs and delivery milestones.
        </p>
        <div className="flex flex-col items-start border-t-2 border-ink pt-4 font-semibold">
          <a className="py-3 underline" href={"mailto:" + data.email}>
            {data.email}
          </a>
          <a
            className="py-3 underline"
            href={"tel:" + data.phone.replace(/[^+0-9]/g, "")}
          >
            {data.phone}
          </a>
          <p className="py-3">{data.address}</p>
        </div>
      </header>
      <ContactForm
        key={service + ":" + selected?.slug}
        services={services.map((s) => s.title)}
        plans={plans}
        initialPlan={selected?.slug || ""}
        initialService={service}
      />
    </div>
  );
}
