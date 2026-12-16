"use client";

import { useEffect, useState } from "react";
import type { ServiceConfig } from "@/config/services";

export function ServiceStickyNav({ services }: { services: ServiceConfig[] }) {
  const [activeSlug, setActiveSlug] = useState<string>(services[0]?.slug ?? "");

  useEffect(() => {
    const sections = services
      .map((s) => document.getElementById(s.slug))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSlug(entry.target.id);
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
    );

    sections.forEach((sec) => io.observe(sec));
    return () => io.disconnect();
  }, [services]);

  function scrollToService(slug: string) {
    const el = document.getElementById(slug);
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    setActiveSlug(slug);
  }

  return (
    <div className="sticky top-[80px] z-30 border-b border-border bg-bg/95 backdrop-blur">
      <div className="wrap py-3">
        <nav
          aria-label="Service sections"
          className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          <span className="shrink-0 snap-start rounded-full border border-border bg-bg-soft px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
            All
          </span>
          {services.map((service) => {
            const isActive = activeSlug === service.slug;
            return (
              <button
                key={service.slug}
                type="button"
                onClick={() => scrollToService(service.slug)}
                className={`min-h-10 shrink-0 snap-start rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-bg text-text hover:border-primary/40 hover:text-primary"
                }`}
              >
                {service.title}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
