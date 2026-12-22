import Link from "next/link";
import Image from "next/image";
import { Role } from "@prisma/client";
import {
  ArrowUpRight,
  Check,
  PlusCircle,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { copy, websitePlans } from "@/lib/catalog";
import { servicePlans } from "@/lib/service-plans";
import { SERVICES } from "@/config/services";
import { WORK_PROJECTS } from "@/config/work";
import { Button } from "@/components/ui/button";

export default async function SalesPlansPitchPage() {
  await requireRole([Role.SALES, Role.ADMIN]);
  const [plans, specialized, site] = await Promise.all([
    websitePlans(),
    servicePlans(),
    copy(),
  ]);

  const specializedWithTags = specialized.map((sp) => {
    const meta = SERVICES.find((s) => s.slug === sp.slug);
    return { ...sp, tags: meta?.tags ?? [] };
  });

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Pitch Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-card border border-border bg-footer-bg p-5 text-white shadow-sm sm:p-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-sky-300">
            Client Presentation View
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
            {site.siteName} — Plans, Services &amp; Live Work
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-white/75">
            Show this screen directly to clients during meetings. Transparent packages for websites, mobile apps, custom software, AI automation, and more.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/sales/new-lead">
            <PlusCircle className="h-4 w-4" />
            Capture Client Requirement
          </Link>
        </Button>
      </div>

      {/* Company Credentials Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          { value: "3+ Years", label: "Freelancing & Delivery" },
          { value: "50+", label: "Projects Delivered" },
          { value: "30+", label: "Happy Customers" },
          { value: "100%", label: "Transparent Process" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-card border border-border bg-bg p-4 shadow-sm sm:p-5"
          >
            <p className="font-heading text-xl font-bold text-accent sm:text-2xl">
              {stat.value}
            </p>
            <p className="mt-1 text-xs font-medium text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Website Plans */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-heading text-xl font-bold text-text sm:text-2xl">
              Website Development Plans
            </h2>
            <p className="text-sm text-muted">
              40% advance · 30% on development completion · 30% before launch.
            </p>
          </div>
          <Link
            href="/pricing"
            target="_blank"
            className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
          >
            Open public pricing <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.slug}
              className={`flex flex-col rounded-card border p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6 ${
                plan.isPopular
                  ? "border-accent bg-footer-bg text-white ring-1 ring-accent/40"
                  : "border-border bg-bg text-text"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-lg font-bold sm:text-xl">
                  {plan.name}
                </h3>
                {plan.isPopular && (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                    Popular
                  </span>
                )}
              </div>
              <p
                className={`mt-1 text-xs ${
                  plan.isPopular ? "text-white/70" : "text-muted"
                }`}
              >
                {plan.bestFor}
              </p>

              <p className="mt-4 font-heading text-3xl font-extrabold tabular-nums">
                ₹{plan.price.toLocaleString("en-IN")}
                {plan.isStartingFrom ? "+" : ""}
              </p>
              <p
                className={`text-[11px] uppercase tracking-[0.12em] ${
                  plan.isPopular ? "text-sky-300" : "text-muted"
                }`}
              >
                {plan.isStartingFrom ? "Starting from" : "One-time package"}
              </p>

              <div
                className={`mt-4 grid grid-cols-3 gap-2 rounded-btn border p-2.5 text-center text-[11px] ${
                  plan.isPopular
                    ? "border-white/15 bg-white/5"
                    : "border-border bg-bg-soft"
                }`}
              >
                <div>
                  <strong className="block text-xs">
                    {plan.deliveryMin}–{plan.deliveryMax}
                    {plan.deliveryOpenEnded ? "+" : ""}d
                  </strong>
                  <span
                    className={plan.isPopular ? "text-white/60" : "text-muted"}
                  >
                    Delivery
                  </span>
                </div>
                <div>
                  <strong className="block text-xs">{plan.supportDays}d</strong>
                  <span
                    className={plan.isPopular ? "text-white/60" : "text-muted"}
                  >
                    Support
                  </span>
                </div>
                <div>
                  <strong className="block text-xs">
                    {plan.revisionRounds}x
                  </strong>
                  <span
                    className={plan.isPopular ? "text-white/60" : "text-muted"}
                  >
                    Revisions
                  </span>
                </div>
              </div>

              <ul className="mt-4 flex-1 space-y-2 text-xs">
                {plan.features.slice(0, 6).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        plan.isPopular ? "text-sky-300" : "text-accent"
                      }`}
                    />
                    <span
                      className={
                        plan.isPopular ? "text-white/85" : "text-text/85"
                      }
                    >
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                asChild
                size="sm"
                variant={plan.isPopular ? "default" : "outline"}
                className="mt-5 w-full"
              >
                <Link
                  href={`/sales/new-lead?plan=${encodeURIComponent(plan.slug)}&service=${encodeURIComponent("Website Development")}`}
                >
                  Log Lead for {plan.name}
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Specialized Service Plans (Apps, Custom Software, UI/UX, SEO, E-commerce, AI, CRM, Cloud) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-text sm:text-2xl">
            App, Software, AI &amp; Specialized Service Plans
          </h2>
          <p className="text-sm text-muted">
            Starting prices and key deliverables for all other services — tap any card to log a client requirement pre-filled.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {specializedWithTags.map((plan) => (
            <div
              key={plan.slug}
              className="flex h-full flex-col justify-between rounded-card border border-border bg-bg p-5 shadow-sm transition-all duration-150 hover:border-accent/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-base font-bold text-text sm:text-lg">
                    {plan.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {plan.shortDescription}
                </p>

                <div className="mt-4 rounded-btn border border-border bg-bg-soft px-3 py-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Starting From
                  </span>
                  <p className="font-heading text-2xl font-extrabold tabular-nums text-accent">
                    ₹{plan.startingPrice.toLocaleString("en-IN")}+
                  </p>
                </div>

                <ul className="mt-4 space-y-2 text-xs text-text/85">
                  {plan.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {plan.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {plan.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-bg-soft px-2 py-0.5 text-[10px] font-medium text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <Button asChild size="sm" variant="outline" className="mt-5 w-full">
                <Link
                  href={`/sales/new-lead?service=${encodeURIComponent(plan.title)}`}
                >
                  Log Lead for {plan.title}
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Live Work Showcase */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-heading text-xl font-bold text-text sm:text-2xl">
            Live Portfolio Projects to Show Clients
          </h2>
          <Link
            href="/work"
            target="_blank"
            className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
          >
            Open full /work page <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORK_PROJECTS.map((project) => (
            <a
              key={project.id}
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group overflow-hidden rounded-card border border-border bg-bg shadow-sm transition-all hover:border-accent/40 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-bg-soft">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                  {project.industry}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <h3 className="font-heading text-sm font-bold text-text sm:text-base">
                    {project.title}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-accent" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Company Contact Details Card */}
      <section className="rounded-card border border-border bg-bg p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-accent">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="font-heading text-lg font-bold text-text">
            {site.siteName} — Company Contact Details
          </h2>
        </div>
        <div className="mt-4 grid gap-4 text-sm text-text sm:grid-cols-3">
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 shrink-0 text-accent" />
            <span className="truncate">{site.email}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-accent" />
            <span>{site.phone}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-accent" />
            <span>{site.address}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
