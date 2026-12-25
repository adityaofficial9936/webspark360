"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Store,
  Factory,
  Compass,
  Stethoscope,
  GraduationCap,
  Truck,
  Building2,
  Utensils,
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

const EXPLORER_ICONS = {
  Store,
  Factory,
  Compass,
  Stethoscope,
  GraduationCap,
  Truck,
  Building2,
  Utensils,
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

export type ExplorerIconKey = keyof typeof EXPLORER_ICONS;

export interface SplitHoverItem {
  id: string;
  title: string;
  description: string;
  href: string;
  ctaLabel?: string;
  icon: ExplorerIconKey;
}

export function SplitHoverExplorer({
  items,
  defaultCtaLabel = "View Solutions",
}: {
  items: SplitHoverItem[];
  defaultCtaLabel?: string;
  ariaLabel?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const current = activeIndex !== null ? items[activeIndex] ?? null : null;
  const CurrentIcon = current ? EXPLORER_ICONS[current.icon] ?? Globe : null;

  return (
    <div
      className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12"
      onMouseLeave={() => setActiveIndex(null)}
    >
      {/* Left column: native <details> items render full descriptions & links in initial SSR HTML */}
      <div className="divide-y divide-border lg:col-span-6">
        {items.map((item, idx) => {
          const Icon = EXPLORER_ICONS[item.icon] ?? Globe;
          const isActive = activeIndex === idx;
          const linkText = item.ctaLabel ?? `${defaultCtaLabel} for ${item.title}`;

          return (
            <details
              key={item.id}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocusCapture={() => setActiveIndex(idx)}
              className="group"
            >
              <summary
                className={`flex min-h-14 w-full cursor-pointer list-none items-center justify-between gap-3 border-l-2 px-4 py-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden ${
                  isActive
                    ? "border-l-accent bg-bg text-text shadow-xs"
                    : "border-l-transparent text-muted hover:border-l-accent/50 hover:text-text"
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <Icon
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                      isActive ? "text-accent" : "text-muted"
                    }`}
                  />
                  <span
                    className={`font-heading text-base font-bold transition-colors duration-200 ${
                      isActive ? "text-text" : "text-text/80 group-hover:text-text"
                    }`}
                  >
                    {item.title}
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180 ${
                    isActive ? "text-accent" : "text-muted"
                  }`}
                />
              </summary>

              {/* Accessible, Find-in-Page & SSR-rendered description + contextual service link */}
              <div className="mb-4 ml-4 rounded-card border border-border bg-bg p-5 shadow-xs">
                <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-btn bg-accent/10 text-accent lg:hidden">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </div>
                <p className="text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
                <Link
                  href={item.href}
                  className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent underline underline-offset-4 transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {linkText}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </details>
          );
        })}
      </div>

      {/* Right column: desktop hover/focus spotlight stage (fades clean when idle for 3D backdrop) */}
      <div
        className="hidden min-h-[260px] items-center lg:sticky lg:top-28 lg:col-span-6 lg:flex"
        aria-hidden={!current}
      >
        <div
          className={`relative w-full overflow-hidden rounded-[20px] border border-border bg-bg p-8 shadow-md transition-all duration-300 ease-out ${
            current
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          {current && CurrentIcon && (
            <>
              <CurrentIcon
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -top-4 h-36 w-36 text-accent/[0.07]"
                strokeWidth={1.25}
              />

              <div className="relative z-10">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-[12px] bg-accent text-white shadow-sm">
                  <CurrentIcon aria-hidden="true" className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <h3 className="mt-5 font-heading text-2xl font-bold text-text">
                  {current.title}
                </h3>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                  {current.description}
                </p>
                <div className="mt-6">
                  <Link
                    href={current.href}
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent underline underline-offset-4 transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {current.ctaLabel ?? `${defaultCtaLabel} for ${current.title}`}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
