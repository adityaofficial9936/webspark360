"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface MegaPanelItem {
  title: string;
  description: string;
  href: string;
  badge?: string;
  meta?: string;
}

interface MegaPanelProps {
  id: string;
  eyebrow: string;
  exploreLabel: string;
  exploreHref: string;
  items: MegaPanelItem[];
  columns?: 2 | 3;
  maxWidthPx?: number;
  footerNote?: {
    text: string;
    href: string;
  };
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export function MegaPanel({
  id,
  eyebrow,
  exploreLabel,
  exploreHref,
  items,
  columns = 3,
  maxWidthPx,
  footerNote,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: MegaPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!panelRef.current) return;
    const links = Array.from(
      panelRef.current.querySelectorAll<HTMLAnchorElement>("a[href]")
    );
    if (!links.length) return;
    const currentIdx = links.indexOf(document.activeElement as HTMLAnchorElement);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = currentIdx < 0 ? 0 : (currentIdx + 1) % links.length;
      links[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = currentIdx <= 0 ? links.length - 1 : currentIdx - 1;
      links[prev]?.focus();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = currentIdx < 0 ? 0 : (currentIdx + 1) % links.length;
      links[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = currentIdx <= 0 ? links.length - 1 : currentIdx - 1;
      links[prev]?.focus();
    }
  }

  const resolvedMax = maxWidthPx ?? (columns === 2 ? 720 : 1120);
  const widthStyle = `min(${resolvedMax}px, calc(100vw - 48px))`;

  return (
    <div
      id={id}
      ref={panelRef}
      role="region"
      aria-label={eyebrow}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onKeyDown={handleKeyDown}
      style={{ width: widthStyle }}
      className="fixed left-1/2 top-[72px] z-50 hidden -translate-x-1/2 pt-2 lg:block"
    >
      {/* Invisible hover bridge between nav trigger and panel */}
      <div aria-hidden="true" className="absolute -top-3 inset-x-0 h-3" />

      <div className="rounded-[20px] border border-border bg-bg p-7 text-text shadow-lg animate-in fade-in slide-in-from-top-1.5 duration-150 motion-reduce:animate-none">
        {/* Header row */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            {eyebrow}
          </p>
          <Link
            href={exploreHref}
            onClick={onClose}
            className="group inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span>{exploreLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" />
          </Link>
        </div>

        {/* Grid */}
        <div
          className={`grid gap-3 ${
            columns === 2 ? "grid-cols-2" : "grid-cols-3"
          }`}
        >
          {items.map((item) => (
            <Link
              key={`${item.href}-${item.title}`}
              href={item.href}
              onClick={onClose}
              className="group block rounded-[12px] border border-transparent px-5 py-4 transition-colors duration-150 hover:border-border hover:bg-bg-soft focus-visible:border-border focus-visible:bg-bg-soft focus-visible:outline-none"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-[16px] font-medium leading-snug text-text transition-colors group-hover:text-primary group-focus-visible:text-primary">
                    {item.title}
                  </span>
                  {item.badge && (
                    <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                      {item.badge}
                    </span>
                  )}
                </div>
                {item.meta && (
                  <span className="shrink-0 whitespace-nowrap text-sm font-medium tabular-nums text-muted">
                    {item.meta}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm leading-snug text-muted">
                {item.description}
              </p>
            </Link>
          ))}
        </div>

        {footerNote && (
          <div className="mt-5 border-t border-border pt-4 text-center">
            <Link
              href={footerNote.href}
              onClick={onClose}
              className="text-xs font-medium text-muted underline-offset-2 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
            >
              {footerNote.text}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
