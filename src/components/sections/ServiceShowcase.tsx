import Link from "next/link";
import {
  ArrowRight,
  Check,
  Globe,
  Smartphone,
  Code2,
  Palette,
  TrendingUp,
  ShoppingCart,
  Bot,
  MessageSquare,
  Cloud,
} from "lucide-react";
import { ServiceImage } from "@/components/ui/ServiceImage";
import { IconTile } from "@/components/ui/IconTile";
import type { ServiceConfig, ServiceIconName } from "@/config/services";

const SHOWCASE_ICONS: Record<ServiceIconName, typeof Globe> = {
  Globe,
  Smartphone,
  Code2,
  Palette,
  TrendingUp,
  ShoppingCart,
  Bot,
  MessageSquare,
  Cloud,
};

export function ServiceShowcase({
  service,
  index,
  total,
  deliverables,
  startingPlanPriceFormatted,
}: {
  service: ServiceConfig;
  index: number;
  total: number;
  deliverables?: string[];
  startingPlanPriceFormatted?: string | null;
}) {
  const reversed = index % 2 === 1;
  const counter = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  const Icon = SHOWCASE_ICONS[service.icon] ?? Code2;

  return (
    <article
      id={service.slug}
      className="group/card scroll-mt-36 grid items-center gap-10 lg:grid-cols-12 lg:gap-12"
    >
      {/* Image column (always first on mobile, alternating on desktop) */}
      <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : "lg:order-1"}`}>
        <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-[32px] border border-border bg-[#EAF0FB] shadow-sm transition-[box-shadow] duration-300 hover:ring-2 hover:ring-primary/50 hover:shadow-[0_0_28px_rgba(27,103,178,0.25)]">
          <ServiceImage
            src={service.image}
            alt={service.imageAlt}
            title={service.title}
            icon={service.icon}
            priority={index === 0}
            sizes="(min-width: 1024px) 540px, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </div>

      {/* Text column */}
      <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : "lg:order-2"}`}>
        <div className="flex items-center gap-3">
          <IconTile
            icon={Icon}
            size="md"
            animation={service.slug === "custom-software" ? "spin-slow" : "lift"}
          />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            {counter}
          </p>
        </div>
        <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {service.title}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted">
          {service.description}
        </p>

        {/* 2-column checklist of 4 bullets */}
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {(deliverables ?? service.bullets).map((bullet, index) => (
            <li key={index} className="flex items-start gap-2.5 text-sm text-text">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                <Check className="h-3.5 w-3.5" />
              </span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        {/* TechTags row */}
        <div className="mt-6 flex flex-wrap gap-2">
          {service.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border bg-bg-soft px-3 py-1 font-mono text-[11px] font-medium text-muted"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-footer-bg px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-footer-bg/90"
          >
            Learn more
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/contact?service=${encodeURIComponent(service.title)}`}
            className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-accent hover:underline"
          >
            Get a quote →
          </Link>
        </div>

        {startingPlanPriceFormatted && (
          <p className="mt-3 text-xs text-muted">
            <Link href={service.slug === "website-development" ? "/pricing" : `/pricing#${service.slug}`} className="font-medium text-accent hover:underline">
              View pricing from {startingPlanPriceFormatted}
            </Link>
          </p>
        )}
      </div>
    </article>
  );
}
