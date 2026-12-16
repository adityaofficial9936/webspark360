"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, CheckCircle2 } from "lucide-react";

export interface PolicySectionItem {
  id: string;
  number?: string;
  title: string;
  clauses: string[];
}

export function PolicyHoverExplorer({
  sections,
  footerText = "Questions about this policy?",
  footerLink,
}: {
  sections: PolicySectionItem[];
  footerText?: string;
  footerLink?: { label: string; href: string };
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const current = activeIndex !== null ? sections[activeIndex] ?? null : null;

  if (!sections.length) return null;

  return (
    <section className="wrap py-12 lg:py-16">
      <div
        className="grid items-start gap-8 lg:grid-cols-12"
        onMouseLeave={() => setActiveIndex(null)}
      >
        {/* Left column: hover / focus / click list */}
        <div
          role="tablist"
          aria-label="Policy sections"
          className="divide-y divide-border overflow-hidden rounded-card border border-border bg-bg shadow-sm lg:col-span-5"
        >
          {sections.map((section, idx) => {
            const isActive = idx === activeIndex;
            const numLabel = section.number ?? String(idx + 1).padStart(2, "0");

            return (
              <div key={section.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(isActive ? null : idx)}
                  className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-accent ${
                    isActive
                      ? "bg-bg-soft text-accent"
                      : "bg-bg text-text hover:bg-bg-soft/70 hover:text-accent"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`font-mono text-xs font-semibold ${
                        isActive ? "text-accent" : "text-muted"
                      }`}
                    >
                      {numLabel}
                    </span>
                    <span className="font-heading text-base font-bold">
                      {section.title}
                    </span>
                  </span>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                      isActive ? "translate-x-0.5 text-accent" : "text-muted"
                    }`}
                  />
                </button>

                {/* Mobile inline detail expansion */}
                {isActive && (
                  <div className="border-t border-border bg-bg-soft/50 px-5 py-4 lg:hidden">
                    <ul className="space-y-2.5 text-sm leading-relaxed text-text">
                      {section.clauses.map((clause) => (
                        <li key={clause} className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                          <span>{clause}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right column: disappears when not hovering (reserved stage for 3D background) */}
        <div className="hidden min-h-[260px] lg:col-span-7 lg:block">
          <div
            role="tabpanel"
            className={`rounded-card border border-border bg-bg p-8 shadow-sm transition-all duration-300 ease-out ${
              current
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-2 opacity-0"
            }`}
          >
            {current && activeIndex !== null && (
              <>
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <span className="rounded-full bg-accent/10 px-3 py-1 font-mono text-xs font-semibold text-accent">
                    {current.number ?? String(activeIndex + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-heading text-2xl font-bold text-text">
                    {current.title}
                  </h2>
                </div>

                <ul className="mt-6 space-y-4 text-base leading-relaxed text-text">
                  {current.clauses.map((clause) => (
                    <li key={clause} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-accent" />
                      <span>{clause}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 text-sm text-muted">
                  <span>
                    {footerText}{" "}
                    <a
                      href="mailto:hello@webspark360.com"
                      className="font-semibold text-accent underline underline-offset-2"
                    >
                      hello@webspark360.com
                    </a>
                  </span>
                  {footerLink && (
                    <Link
                      href={footerLink.href}
                      className="font-semibold text-accent underline underline-offset-2"
                    >
                      {footerLink.label}
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile footer note */}
      <div className="mt-8 border-t border-border pt-6 text-sm text-muted lg:hidden">
        {footerText}{" "}
        <a
          href="mailto:hello@webspark360.com"
          className="font-semibold text-accent underline underline-offset-2"
        >
          hello@webspark360.com
        </a>
        {footerLink && (
          <>
            {" · "}
            <Link
              href={footerLink.href}
              className="font-semibold text-accent underline underline-offset-2"
            >
              {footerLink.label}
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
