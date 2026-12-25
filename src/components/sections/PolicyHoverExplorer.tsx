"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, CheckCircle2 } from "lucide-react";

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
  const [activeId, setActiveId] = useState<string | null>(sections[0]?.id ?? null);

  if (!sections.length) return null;

  return (
    <section className="wrap py-12 lg:py-16">
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left column: sticky section jump index (never hides content) */}
        <nav
          aria-label="Policy sections"
          className="divide-y divide-border overflow-hidden rounded-card border border-border bg-bg shadow-sm lg:sticky lg:top-28 lg:col-span-4"
        >
          {sections.map((section, idx) => {
            const isActive = section.id === activeId;
            const numLabel = section.number ?? String(idx + 1).padStart(2, "0");

            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                onMouseEnter={() => setActiveId(section.id)}
                onFocus={() => setActiveId(section.id)}
                onClick={() => setActiveId(section.id)}
                className={`flex min-h-14 w-full items-center gap-3 px-5 py-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
                  isActive
                    ? "bg-bg-soft text-accent"
                    : "bg-bg text-text hover:bg-bg-soft/70 hover:text-accent"
                }`}
              >
                <span
                  className={`font-mono text-xs font-semibold ${
                    isActive ? "text-accent" : "text-muted"
                  }`}
                >
                  {numLabel}
                </span>
                <span className="font-heading text-sm font-bold sm:text-base">
                  {section.title}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Right column: all approved legal clauses expanded by default & readable without hover */}
        <div className="space-y-5 lg:col-span-8">
          {sections.map((section, idx) => {
            const numLabel = section.number ?? String(idx + 1).padStart(2, "0");
            const isActive = section.id === activeId;

            return (
              <article
                key={section.id}
                id={section.id}
                onMouseEnter={() => setActiveId(section.id)}
                className={`scroll-mt-28 rounded-card border bg-bg p-6 shadow-sm transition-colors sm:p-7 ${
                  isActive ? "border-accent/45" : "border-border"
                }`}
              >
                <div className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
                  <span className="rounded-full bg-accent/10 px-3 py-1 font-mono text-xs font-semibold text-accent">
                    {numLabel}
                  </span>
                  <h2 className="font-heading text-xl font-bold text-text sm:text-2xl">
                    {section.title}
                  </h2>
                </div>

                <details open className="group mt-4">
                  <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                    <span>Section details</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-150 group-open:rotate-180"
                    />
                  </summary>

                  <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-text sm:text-base">
                    {section.clauses.map((clause) => (
                      <li key={clause} className="flex items-start gap-3">
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-1 h-4 w-4 shrink-0 text-accent"
                        />
                        <span>{clause}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </article>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-bg-soft p-6 text-sm text-muted">
            <span>
              {footerText}{" "}
              <a
                href="mailto:hello@webspark360.com"
                className="font-semibold text-accent underline underline-offset-2 hover:text-accent-hover"
              >
                hello@webspark360.com
              </a>
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {footerLink && (
                <Link
                  href={footerLink.href}
                  className="font-semibold text-accent underline underline-offset-2 hover:text-accent-hover"
                >
                  {footerLink.label}
                </Link>
              )}
              <Link
                href="/privacy-policy"
                className="font-medium text-text hover:text-accent hover:underline"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="font-medium text-text hover:text-accent hover:underline"
              >
                Terms
              </Link>
              <Link
                href="/refund-policy"
                className="font-medium text-text hover:text-accent hover:underline"
              >
                Refund Policy
              </Link>
              <Link
                href="/contact"
                className="font-medium text-text hover:text-accent hover:underline"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
