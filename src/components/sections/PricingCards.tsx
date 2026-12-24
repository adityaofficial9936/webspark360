"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Clock, Shield, RotateCcw, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Catalog } from "@/lib/catalog";
import { money } from "@/lib/plan-utils";
import { trackSelectPlan } from "@/lib/analytics";

const CONCISE_FEATURES: Record<string, string[]> = {
  starter: [
    "1 page, up to 7 sections",
    "Responsive design",
    "Enquiry form",
    "WhatsApp and call links",
    "Basic SEO",
    "Mailbox setup: add-on",
  ],
  professional: [
    "Up to 5 pages",
    "Customized UI/UX",
    "Product and service showcase",
    "Image gallery and enquiry form",
    "Technical SEO, Analytics, Search Console",
    "Speed optimization, 1 mailbox",
  ],
  premium: [
    "Up to 10 pages",
    "Everything in Professional",
    "Database and admin dashboard",
    "CMS for products, services, blog",
    "Enquiry dashboard, email alerts",
    "Admin training, up to 3 mailboxes",
  ],
  elite: [
    "Everything in Premium",
    "Agreed CRM modules",
    "Role-based login, salesperson accounts",
    "Lead assignment and reporting",
    "Payment integration, custom workflows",
    "Up to 5 mailboxes",
  ],
};

function ScopeMeter({ level, dark }: { level: number; dark: boolean }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Scope level ${level} of 4`}>
      {[1, 2, 3, 4].map((bar) => (
        <span
          key={bar}
          className={`h-2 w-3.5 rounded-sm ${
            bar <= level
              ? "bg-primary"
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
  isActive = false,
  isPaused = false,
  reducedMotion = false,
  onActivate,
}: {
  plan: Catalog["plans"][number];
  index: number;
  isActive?: boolean;
  isPaused?: boolean;
  reducedMotion?: boolean;
  onActivate?: () => void;
}) {
  const dark = plan.isPopular;
  const scopeLevel = Math.min(4, Math.max(1, index + 1));

  const features = (CONCISE_FEATURES[plan.slug] ?? plan.features).slice(0, 6);
  const deliveryShort = `${plan.deliveryMin}-${plan.deliveryMax}${plan.deliveryOpenEnded ? "+" : ""}`;
  const deliveryTitle = `${plan.deliveryMin} to ${plan.deliveryMax}${plan.deliveryOpenEnded ? "+" : ""} working days`;

  const activeGlowStyle = isActive
    ? {
        boxShadow:
          "0 0 0 1px color-mix(in srgb, var(--primary) 70%, transparent), 0 0 28px color-mix(in srgb, var(--primary) 35%, transparent), 0 24px 64px -24px color-mix(in srgb, var(--primary) 55%, transparent)",
      }
    : undefined;

  return (
    <div
      onMouseEnter={onActivate}
      onFocusCapture={onActivate}
      className="relative flex h-full"
    >
      {/* Soft radial gradient halo behind active card */}
      {isActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 -z-10 rounded-[24px] opacity-50 blur-[40px]"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--primary) 45%, transparent), transparent 70%)",
          }}
        />
      )}

      <div
        style={activeGlowStyle}
        className={`relative flex h-full w-full flex-col gap-4 overflow-hidden rounded-[16px] border p-6 transition-[transform,opacity,box-shadow] duration-300 ease-out ${
          dark
            ? "border-white/15 bg-footer-bg text-white"
            : "border-border bg-bg text-text"
        } ${
          isActive
            ? `${reducedMotion ? "" : "scale-[1.03]"} opacity-100 z-10`
            : `${reducedMotion ? "" : "scale-[0.97]"} opacity-75 saturate-[0.85] shadow-sm`
        }`}
      >
        {/* Top 2px animated progress accent line on active card */}
        {isActive && (
          <div
            key={`bar-${plan.id}-${isPaused ? "paused" : "run"}`}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] origin-left bg-primary"
            style={
              reducedMotion || isPaused
                ? { transform: "scaleX(1)" }
                : { animation: "planProgress 3500ms linear forwards" }
            }
          />
        )}

        {/* 1. Row: PLAN 0X + ScopeMeter */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                dark ? "text-white/70" : "text-muted"
              }`}
            >
              PLAN 0{index + 1}
            </span>
            {plan.isPopular && (
              <span className="inline-flex items-center rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                MOST POPULAR
              </span>
            )}
          </div>
          <ScopeMeter level={scopeLevel} dark={dark} />
        </div>

        {/* 2. Plan name + one-line tagline */}
        <div>
          <h3 className={`font-heading text-xl font-bold ${dark ? "text-white" : "text-text"}`}>
            {plan.name}
          </h3>
          <p
            title={plan.bestFor}
            className={`mt-1 truncate text-sm ${dark ? "text-white/75" : "text-muted"}`}
          >
            {plan.bestFor}
          </p>
        </div>

        {/* 3. Price block */}
        <div className="flex flex-wrap items-baseline gap-2.5">
          <p
            className={`whitespace-nowrap font-heading text-3xl font-bold tabular-nums ${
              dark ? "text-white" : "text-text"
            }`}
          >
            {money(plan.price)}
            {plan.isStartingFrom ? "+" : ""}
          </p>
          <span
            className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${
              dark ? "bg-white/10 text-white/85" : "bg-bg-soft text-muted"
            }`}
          >
            {plan.isStartingFrom ? "STARTING FROM" : "ONE-TIME"}
          </span>
        </div>

        {/* 4. Three spec tiles in one row, height 64px */}
        <div className="grid grid-cols-3 gap-2">
          {[
            {
              icon: Clock,
              val: deliveryShort,
              label: "DAYS",
              title: deliveryTitle,
            },
            {
              icon: Shield,
              val: `${plan.supportDays}`,
              label: "DAYS SUPPORT",
              title: `${plan.supportDays} days of post-launch support`,
            },
            {
              icon: RotateCcw,
              val: `${plan.revisionRounds}x`,
              label: "REVISIONS",
              title: `${plan.revisionRounds} revision rounds included`,
            },
          ].map(({ icon: Icon, val, label, title }) => (
            <div
              key={label}
              title={title}
              aria-label={title}
              className={`flex h-16 flex-col items-center justify-center rounded-btn border px-1.5 text-center transition-colors duration-150 ${
                dark
                  ? "border-white/10 bg-white/5 hover:bg-white/10"
                  : "border-border bg-bg-soft hover:bg-primary/10"
              }`}
            >
              <div className="flex items-center gap-1">
                <Icon className={`h-3 w-3 shrink-0 ${dark ? "text-white/75" : "text-primary"}`} />
                <span
                  className={`whitespace-nowrap text-sm font-bold tabular-nums ${
                    dark ? "text-white" : "text-text"
                  }`}
                >
                  {val}
                </span>
              </div>
              <span
                className={`mt-1 whitespace-nowrap font-mono text-[9px] uppercase tracking-wide ${
                  dark ? "text-white/65" : "text-muted"
                }`}
              >
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* 5. Checklist with single hairline divider above */}
        <div className={`border-t pt-4 ${dark ? "border-white/10" : "border-border"}`}>
          <ul className="space-y-2 text-[14px] leading-snug">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className={dark ? "text-white/90" : "text-text"}>{f}</span>
              </li>
            ))}
          </ul>
          {plan.slug === "elite" && (
            <p className={`mt-2.5 text-xs ${dark ? "text-white/65" : "text-muted"}`}>
              Advanced integrations are scope-based.
            </p>
          )}
        </div>

        {/* 6. Full-width primary-style CTA pinned at bottom */}
        <div className="mt-auto pt-2">
          <Button variant="default" asChild className="w-full">
            <Link
              href={`/contact?plan=${encodeURIComponent(plan.slug)}`}
              onClick={() =>
                trackSelectPlan({
                  planSlug: plan.slug,
                  planName: plan.name,
                  billingType: plan.isStartingFrom ? "starting_from" : "one_time",
                  value: plan.price,
                })
              }
            >
              Get this plan
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function PlanStage({
  plans,
  highlightedSlug,
}: {
  plans: Catalog["plans"];
  highlightedSlug?: string | null;
}) {
  const popularIdx = Math.max(
    0,
    plans.findIndex((p) => (highlightedSlug ? p.slug === highlightedSlug : p.isPopular))
  );

  const [activeIndex, setActiveIndex] = useState(popularIdx);
  const [prevHighlightedSlug, setPrevHighlightedSlug] = useState(highlightedSlug);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (highlightedSlug !== prevHighlightedSlug) {
    setPrevHighlightedSlug(highlightedSlug);
    if (highlightedSlug) {
      const idx = plans.findIndex((p) => p.slug === highlightedSlug);
      if (idx >= 0) setActiveIndex(idx);
    }
  }

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const idx = plans.findIndex((p) => p.slug === hash);
      if (idx >= 0) setActiveIndex(idx);
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [plans]);

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const update = () => {
      setReducedMotion(mqMotion.matches);
      setIsMobile(mqMobile.matches);
    };
    update();
    mqMotion.addEventListener("change", update);
    mqMobile.addEventListener("change", update);
    return () => {
      mqMotion.removeEventListener("change", update);
      mqMobile.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mobile scroll-snap active tracking
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !isMobile) return;
    const children = Array.from(track.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = children.indexOf(entry.target as HTMLElement);
            if (idx >= 0) setActiveIndex(idx);
          }
        }
      },
      { root: track, threshold: 0.6 }
    );
    children.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [isMobile, plans.length]);

  // Initial mobile snap to popular plan
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !isMobile) return;
    const child = track.children[popularIdx] as HTMLElement | undefined;
    if (child) {
      track.scrollTo({ left: child.offsetLeft - 24, behavior: "auto" });
    }
  }, [isMobile, popularIdx]);

  const isPaused = isHovered || isFocused || !isVisible || !isTabVisible || isMobile || reducedMotion;

  useEffect(() => {
    if (isPaused || plans.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % plans.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused, plans.length]);

  function handlePointerEnter() {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    setIsHovered(true);
  }

  function handlePointerLeave() {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 1200);
  }

  function selectPlan(idx: number) {
    const clamped = (idx + plans.length) % plans.length;
    setActiveIndex(clamped);
    if (isMobile && trackRef.current) {
      const child = trackRef.current.children[clamped] as HTMLElement | undefined;
      child?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectPlan(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectPlan(activeIndex - 1);
    }
  }

  return (
    <div className="space-y-5">
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={handlePointerEnter}
        onMouseLeave={handlePointerLeave}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocused(false);
          }
        }}
        aria-roledescription="carousel"
        aria-label="Website plans stage"
        className="relative rounded-[24px] border border-border bg-bg-soft/70 p-6 outline-none focus-visible:ring-2 focus-visible:ring-primary"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, var(--border) 90%, transparent) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto py-3 md:grid md:grid-cols-2 md:items-stretch md:overflow-visible md:py-2 min-[1100px]:grid-cols-4"
        >
          {plans.map((plan, idx) => (
            <div
              key={plan.id}
              id={plan.slug}
              className="w-[82%] shrink-0 snap-center scroll-mt-28 md:w-auto"
            >
              <PlanCard
                plan={plan}
                index={idx}
                isActive={activeIndex === idx}
                isPaused={isPaused}
                reducedMotion={reducedMotion}
                onActivate={() => setActiveIndex(idx)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Segmented plan indicator */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Select a plan to highlight"
          className="inline-flex flex-wrap justify-center gap-1 rounded-[12px] border border-border bg-bg-soft p-1"
        >
          {plans.map((p, idx) => {
            const selected = activeIndex === idx;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectPlan(idx)}
                className={`min-h-10 rounded-[8px] px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                  selected
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted hover:text-text"
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const PLAN_IMAGES: Record<string, string> = {
  starter: "/images/plans/starter.webp",
  professional: "/images/plans/professional.svg",
  premium: "/images/plans/premium.svg",
  elite: "/images/plans/elite.webp",
};

export function PlanShowcase({ plans }: { plans: Catalog["plans"] }) {
  const [startIndex, setStartIndex] = useState(0);
  const visibleCount = 3;
  const maxStart = Math.max(0, plans.length - visibleCount);
  const safeStart = Math.min(startIndex, maxStart);
  const visiblePlans = plans.slice(safeStart, safeStart + visibleCount);

  const defaultSlug =
    visiblePlans.find((p) => p.isPopular)?.slug ?? visiblePlans[0]?.slug ?? null;
  const [activeSlug, setActiveSlug] = useState<string | null>(defaultSlug);

  function handleNext() {
    const next = safeStart >= maxStart ? 0 : safeStart + 1;
    setStartIndex(next);
    const nextSlice = plans.slice(next, next + visibleCount);
    setActiveSlug(nextSlice.find((p) => p.isPopular)?.slug ?? nextSlice[0]?.slug ?? null);
  }

  function handlePrev() {
    const prev = safeStart <= 0 ? maxStart : safeStart - 1;
    setStartIndex(prev);
    const prevSlice = plans.slice(prev, prev + visibleCount);
    setActiveSlug(prevSlice.find((p) => p.isPopular)?.slug ?? prevSlice[0]?.slug ?? null);
  }

  return (
    <div className="space-y-4">
      <div
        className="relative rounded-[24px] border border-border bg-bg-soft/60 p-6 sm:p-8"
        onMouseLeave={() => setActiveSlug(defaultSlug)}
      >
        {/* Middle-left previous button (shown when scrolled past the first 3) */}
        {plans.length > visibleCount && safeStart > 0 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous plans"
            className="absolute left-2 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg text-text shadow-md transition-all duration-200 hover:border-primary/40 hover:text-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-primary sm:-left-5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {/* Middle-right next button */}
        {plans.length > visibleCount && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next plans"
            className="absolute right-2 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg text-text shadow-md transition-all duration-200 hover:border-primary/40 hover:text-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-primary sm:-right-5"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:min-h-[570px] lg:grid-cols-3 lg:items-end">
          {visiblePlans.map((plan) => {
            const isActive = activeSlug === plan.slug;
            const imgSrc = PLAN_IMAGES[plan.slug] ?? "/images/plans/professional.svg";
            const bullets = (CONCISE_FEATURES[plan.slug] ?? plan.features).slice(0, 5);
            const deliveryShort = `${plan.deliveryMin}-${plan.deliveryMax}${plan.deliveryOpenEnded ? "+" : ""}d`;

            return (
              <div
                key={plan.id}
                onMouseEnter={() => setActiveSlug(plan.slug)}
                onFocusCapture={() => setActiveSlug(plan.slug)}
                className="group flex flex-col"
              >
                {/* Top visual banner — expands upward slowly on hover/active */}
                <div
                  className={`relative w-full overflow-hidden rounded-[18px] border border-border/70 bg-bg-soft transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive ? "h-56 lg:h-64" : "h-44 lg:h-48"
                  }`}
                >
                  <Image
                    src={imgSrc}
                    alt={`${plan.name} website development plan illustration`}
                    fill
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 46vw, 100vw"
                    loading="lazy"
                    unoptimized={imgSrc.endsWith(".svg")}
                    className={`object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? "scale-105" : "scale-100"
                    }`}
                  />
                  {plan.isPopular && (
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-footer-bg/90 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
                      MOST POPULAR
                    </span>
                  )}
                </div>

                {/* Overlapping white card with larger, clean plan details */}
                <div
                  className={`relative z-10 mx-3 -mt-10 flex flex-1 flex-col rounded-[18px] border bg-bg p-6 transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? "border-accent/40 shadow-lg"
                      : "border-border shadow-md"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-heading text-2xl font-bold text-text">{plan.name}</h3>
                    <span className="rounded bg-bg-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                      {plan.isStartingFrom ? "STARTING" : "ONE-TIME"}
                    </span>
                  </div>

                  <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-accent">
                    {money(plan.price)}
                    {plan.isStartingFrom ? "+" : ""}
                  </p>

                  <p className="mt-1.5 text-sm text-muted">{plan.bestFor}</p>

                  <div className="mt-3.5 flex flex-wrap gap-2 font-mono text-[11px] text-muted">
                    <span className="rounded bg-bg-soft px-2.5 py-1">{deliveryShort} delivery</span>
                    <span className="rounded bg-bg-soft px-2.5 py-1">{plan.supportDays}d support</span>
                    <span className="rounded bg-bg-soft px-2.5 py-1">{plan.revisionRounds}x rev</span>
                  </div>

                  <ul className="mt-4 space-y-2 border-t border-border pt-3.5 text-sm leading-relaxed text-text">
                    {bullets.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Revealed Get this plan link */}
                  <div
                    className={`overflow-hidden transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? "mt-4 max-h-10 opacity-100"
                        : "mt-4 max-h-10 opacity-100 lg:mt-0 lg:max-h-0 lg:opacity-0"
                    }`}
                  >
                    <Link
                      href={`/contact?plan=${encodeURIComponent(plan.slug)}`}
                      onClick={() =>
                        trackSelectPlan({
                          planSlug: plan.slug,
                          planName: plan.name,
                          billingType: plan.isStartingFrom ? "starting_from" : "one_time",
                          value: plan.price,
                        })
                      }
                      className="inline-flex items-center gap-1 text-sm font-semibold text-text underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                    >
                      Get this plan
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {plans.length > visibleCount && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: maxStart + 1 }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Show plans page ${idx + 1}`}
              onClick={() => {
                setStartIndex(idx);
                const slice = plans.slice(idx, idx + visibleCount);
                setActiveSlug(slice.find((p) => p.isPopular)?.slug ?? slice[0]?.slug ?? null);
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

export function PlanCarousel({
  plans,
  highlightedSlug,
}: {
  plans: Catalog["plans"];
  highlightedSlug?: string | null;
}) {
  return <PlanStage plans={plans} highlightedSlug={highlightedSlug} />;
}

export function PricingCards({ plans }: { plans: Catalog["plans"] }) {
  return <PlanShowcase plans={plans} />;
}
