"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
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
  ariaLabel = "Interactive directory",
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
      className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
      onMouseLeave={() => setActiveIndex(null)}
    >
      {/* Left column: clean list with hairline dividers */}
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="divide-y divide-border lg:col-span-6"
      >
        {items.map((item, idx) => {
          const Icon = EXPLORER_ICONS[item.icon] ?? Globe;
          const isActive = activeIndex === idx;

          return (
            <div key={item.id}>
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(isActive ? null : idx)}
                className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 border-l-2 px-4 py-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
                  isActive
                    ? "border-l-accent bg-bg text-text shadow-xs"
                    : "border-l-transparent text-muted hover:border-l-accent/50 hover:text-text"
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                      isActive ? "text-accent" : "text-muted"
                    }`}
                  />
                  <span
                    className={`font-heading text-base font-bold transition-colors duration-200 ${
                      isActive ? "text-text" : "text-muted"
                    }`}
                  >
                    {item.title}
                  </span>
                </span>
                <ArrowRight
                  className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                    isActive
                      ? "translate-x-0 text-accent opacity-100"
                      : "-translate-x-1 opacity-0"
                  }`}
                />
              </button>

              {/* Mobile inline card when tapped */}
              {isActive && (
                <div className="my-2 rounded-card border border-border bg-bg p-5 shadow-sm lg:hidden">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-btn bg-accent text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-heading text-lg font-bold text-text">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                  <Link
                    href={item.href}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline underline-offset-4"
                  >
                    {item.ctaLabel ?? defaultCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Right column: disappears when not hovering (reserved stage for 3D background) */}
      <div className="hidden min-h-[260px] items-center lg:col-span-6 lg:flex">
        <div
          className={`relative w-full overflow-hidden rounded-[20px] border border-border bg-bg p-8 shadow-md transition-all duration-300 ease-out ${
            current
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          {current && CurrentIcon && (
            <>
              {/* Faint watermark icon top-right */}
              <CurrentIcon
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -top-4 h-36 w-36 text-accent/[0.07]"
                strokeWidth={1.25}
              />

              <div className="relative z-10">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-[12px] bg-accent text-white shadow-sm">
                  <CurrentIcon className="h-6 w-6" strokeWidth={1.75} />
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
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline underline-offset-4 transition-colors hover:text-accent-hover"
                  >
                    {current.ctaLabel ?? defaultCtaLabel}
                    <ArrowRight className="h-4 w-4" />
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
