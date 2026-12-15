"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Clock, Shield, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Catalog } from "@/lib/catalog";
import { delivery, mailbox, money } from "@/lib/plan-utils";

function ScopeMeter({ level, dark }: { level: number; dark: boolean }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Scope level ${level} of 4`}>
      {[1, 2, 3, 4].map((bar) => (
        <span
          key={bar}
          className={`h-2 w-3.5 rounded-sm ${
            bar <= level
              ? "bg-accent"
              : dark
              ? "bg-white/20"
              : "bg-border"
          }`}
        />
      ))}
    </div>
  );
}

export function PlanCard({
  plan,
  index,
  highlighted = false,
}: {
  plan: Catalog["plans"][number];
  index: number;
  highlighted?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const dark = plan.isPopular;
  const scopeLevel = Math.min(4, Math.max(1, index + 1));

  const rawFeatures = plan.features.length
    ? plan.features
    : [plan.scope, `Mailbox: ${mailbox(plan.mailboxes)}`];
  const visibleFeatures = expanded ? rawFeatures : rawFeatures.slice(0, 5);
  const hasMore = rawFeatures.length > 5;

  return (
    <div
      className={`flex h-full flex-col rounded-card border p-6 transition-all duration-150 ${
        dark
          ? "border-white/15 bg-footer-bg text-white shadow-lg ring-2 ring-accent/30 lg:-translate-y-2"
          : highlighted
          ? "border-border bg-bg text-text shadow-md ring-2 ring-accent/40 hover:-translate-y-0.5"
          : "border-border bg-bg text-text shadow-sm hover:-translate-y-0.5 hover:shadow-md"
      }`}
    >
      {/* Top row: PLAN 0X + ScopeMeter */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
            dark ? "text-white/70" : "text-muted"
          }`}
        >
          PLAN 0{index + 1}
        </span>
        <ScopeMeter level={scopeLevel} dark={dark} />
      </div>

      {/* Popular badge */}
      <div className="mt-3 min-h-6">
        {plan.isPopular && (
          <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
            MOST POPULAR
          </span>
        )}
      </div>

      {/* Name & Tagline */}
      <h3 className={`mt-2 font-heading text-xl font-bold ${dark ? "text-white" : "text-text"}`}>
        {plan.name}
      </h3>
      <p className={`mt-1 min-h-10 text-sm ${dark ? "text-white/75" : "text-muted"}`}>
        {plan.bestFor}
      </p>

      {/* Price block with 1px hairline */}
      <div className={`my-5 border-y py-4 ${dark ? "border-white/10" : "border-border"}`}>
        <span
          className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${
            dark ? "bg-white/10 text-white/85" : "bg-bg-soft text-muted"
          }`}
        >
          {plan.isStartingFrom ? "STARTING FROM" : "ONE-TIME"}
        </span>
        <p className={`mt-2 font-heading text-3xl font-bold tabular-nums ${dark ? "text-white" : "text-text"}`}>
          {money(plan.price)}
          {plan.isStartingFrom ? "+" : ""}
        </p>
      </div>

      {/* 3 Equal SpecTiles */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: Clock, val: delivery(plan).replace(" working days", "d"), label: "DELIVERY" },
          { icon: Shield, val: `${plan.supportDays}d`, label: "SUPPORT" },
          { icon: RotateCcw, val: `${plan.revisionRounds}x`, label: "REVISIONS" },
        ].map(({ icon: Icon, val, label }) => (
          <div
            key={label}
            className={`rounded-btn border p-2.5 text-center ${
              dark ? "border-white/10 bg-white/5" : "border-border bg-bg-soft"
            }`}
          >
            <Icon className={`mx-auto h-3.5 w-3.5 ${dark ? "text-white/75" : "text-accent"}`} />
            <p className={`mt-1 text-xs font-bold ${dark ? "text-white" : "text-text"}`}>{val}</p>
            <p className={`font-mono text-[10px] uppercase ${dark ? "text-white/60" : "text-muted"}`}>
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* Checklist */}
      <ul className="mt-5 space-y-2.5 text-sm">
        {visibleFeatures.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-accent" : "text-accent"}`} />
            <span className={dark ? "text-white/85" : "text-text"}>{f}</span>
          </li>
        ))}
      </ul>

      {hasMore && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className={`mt-3 text-left text-xs font-semibold underline focus-visible:outline-2 focus-visible:outline-accent ${
            dark ? "text-white/80 hover:text-white" : "text-accent hover:text-accent-hover"
          }`}
        >
          {expanded ? "Show fewer features" : `Show all ${rawFeatures.length} features`}
        </button>
      )}

      {/* Pinned CTA */}
      <div className="mt-auto pt-6">
        <Button
          variant={dark ? "default" : "secondary"}
          asChild
          className="w-full"
        >
          <Link href={`/contact?plan=${encodeURIComponent(plan.slug)}`}>
            Get this plan
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function PlanCarousel({
  plans,
  highlightedSlug,
}: {
  plans: Catalog["plans"];
  highlightedSlug?: string | null;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const popularIdx = Math.max(0, plans.findIndex((p) => p.isPopular));
  const [active, setActive] = useState(popularIdx);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || window.innerWidth >= 768) return;
    const child = el.children[popularIdx] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft - 16, behavior: "auto" });
    }
  }, [popularIdx]);

  function scrollTo(idx: number) {
    const clamped = Math.max(0, Math.min(plans.length - 1, idx));
    setActive(clamped);
    const child = trackRef.current?.children[clamped] as HTMLElement | undefined;
    child?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  }

  return (
    <div aria-roledescription="carousel" aria-label="Website plans" className="pt-2">
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:items-stretch md:overflow-visible md:pb-0 xl:grid-cols-4"
      >
        {plans.map((plan, idx) => (
          <div key={plan.id} className="w-[85%] shrink-0 snap-start md:w-auto">
            <PlanCard
              plan={plan}
              index={idx}
              highlighted={highlightedSlug === plan.slug}
            />
          </div>
        ))}
      </div>

      {/* Mobile carousel dots & arrows */}
      <div className="mt-4 flex items-center justify-between md:hidden">
        <div className="flex gap-1.5">
          {plans.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={`View ${p.name}`}
              onClick={() => scrollTo(i)}
              className={`h-2 rounded-full transition-all ${
                i === active ? "w-6 bg-accent" : "w-2 bg-border"
              }`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous plan"
            onClick={() => scrollTo(active - 1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-btn border border-border bg-bg text-text"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next plan"
            onClick={() => scrollTo(active + 1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-btn border border-border bg-bg text-text"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function PricingCards({ plans }: { plans: Catalog["plans"] }) {
  return <PlanCarousel plans={plans} />;
}
