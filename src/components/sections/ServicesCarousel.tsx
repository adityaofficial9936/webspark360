"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Code2,
  Palette,
  Smartphone,
  Cloud,
  Bot,
  ShoppingCart,
  Users,
  MessagesSquare,
  MessageSquare,
  TrendingUp,
  Globe,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ServiceImage } from "@/components/ui/ServiceImage";
import { IconTile } from "@/components/ui/IconTile";
import type { ServiceIconName } from "@/config/services";

const ICONS = {
  Globe,
  Code2,
  Palette,
  Smartphone,
  Cloud,
  Bot,
  ShoppingCart,
  Users,
  MessagesSquare,
  MessageSquare,
  TrendingUp,
};

export interface ServiceCardItem {
  slug: string;
  title: string;
  shortDescription: string;
  icon?: string | null;
  image?: string;
  imageAlt?: string;
}

export function ServicesCarousel({ items }: { items: ServiceCardItem[] }) {
  const [startIndex, setStartIndex] = useState(0);
  const visibleCount = 4;
  const maxStart = Math.max(0, items.length - visibleCount);
  const safeStart = Math.min(startIndex, maxStart);
  const visibleItems = items.slice(safeStart, safeStart + visibleCount);

  const [activeSlug, setActiveSlug] = useState<string | null>(
    visibleItems[0]?.slug ?? null
  );

  function handleNext() {
    const next = safeStart >= maxStart ? 0 : safeStart + 1;
    setStartIndex(next);
    setActiveSlug(items[next]?.slug ?? null);
  }

  function handlePrev() {
    const prev = safeStart <= 0 ? maxStart : safeStart - 1;
    setStartIndex(prev);
    setActiveSlug(items[prev]?.slug ?? null);
  }

  return (
    <div className="space-y-4">
      <div
        className="relative rounded-[24px] border border-border bg-bg-soft/60 p-6 sm:p-8"
        onMouseLeave={() => setActiveSlug(visibleItems[0]?.slug ?? null)}
      >
        {items.length > visibleCount && safeStart > 0 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous services"
            className="absolute left-2 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg text-text shadow-md transition-all duration-200 hover:border-primary/40 hover:text-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-primary sm:-left-5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {items.length > visibleCount && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next services"
            className="absolute right-2 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg text-text shadow-md transition-all duration-200 hover:border-primary/40 hover:text-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-primary sm:-right-5"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:min-h-[380px] lg:grid-cols-4 lg:items-end">
          {visibleItems.map(({ slug, title, shortDescription, icon, image, imageAlt }, idx) => {
            const Icon =
              icon && Object.hasOwn(ICONS, icon)
                ? ICONS[icon as keyof typeof ICONS]
                : Code2;
            const iconName = (
              icon && Object.hasOwn(ICONS, icon) ? icon : "Code2"
            ) as ServiceIconName;
            const resolvedImg = image || `/images/services/${slug}.webp`;
            const isActive = activeSlug === slug;

            return (
              <Link
                key={slug}
                href={`/services/${slug}`}
                onMouseEnter={() => setActiveSlug(slug)}
                onFocusCapture={() => setActiveSlug(slug)}
                className="group group/card flex h-full flex-col"
              >
                <div
                  className={`relative w-full overflow-hidden rounded-[22px] border border-border/80 bg-[#EAF0FB] transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive ? "h-52 lg:h-56" : "h-40 lg:h-44"
                  }`}
                >
                  <ServiceImage
                    src={resolvedImg}
                    alt={imageAlt || title}
                    title={title}
                    icon={iconName}
                    priority={idx === 0 && safeStart === 0}
                    sizes="(min-width: 1024px) 260px, (min-width: 640px) 45vw, 100vw"
                    className={`object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? "scale-105" : "scale-100"
                    }`}
                  />
                </div>
                <div
                  className={`relative z-10 mx-2.5 -mt-[72px] flex flex-1 flex-col justify-between rounded-[16px] border bg-bg p-5 transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? "border-accent/40 shadow-lg"
                      : "border-border shadow-md"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <IconTile
                        icon={Icon}
                        size="sm"
                        animation={slug === "custom-software" ? "spin-slow" : "lift"}
                      />
                      <h3 className="font-heading text-base font-bold text-text">
                        {title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm text-muted">{shortDescription}</p>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                    Learn more{" "}
                    <span className="transition-transform duration-150 group-hover:translate-x-1">
                      →
                    </span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {items.length > visibleCount && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: maxStart + 1 }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Show services page ${idx + 1}`}
              onClick={() => {
                setStartIndex(idx);
                setActiveSlug(items[idx]?.slug ?? null);
              }}
              className={`h-2 rounded-full transition-all duration-200 ${
                safeStart === idx ? "w-6 bg-primary" : "w-2 bg-border hover:bg-muted"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
