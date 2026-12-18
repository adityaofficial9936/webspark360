"use client";

import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/sections/SectionHeading";

const STEPS = [
  {
    num: "01",
    title: "Discover",
    body: "Audit goals, users, and technical scope.",
    detail: "We align on business objectives, target audience, features, and clear milestones before writing a single line of code.",
  },
  {
    num: "02",
    title: "Design",
    body: "Wireframes, UI system, and architecture.",
    detail: "Interactive layouts, responsive design tokens, and a clean component architecture built for speed and conversions.",
  },
  {
    num: "03",
    title: "Develop",
    body: "Clean TypeScript, Next.js, and database builds.",
    detail: "Modular frontend and backend engineering with API integrations, QA testing, and real-time staging previews.",
  },
  {
    num: "04",
    title: "Deploy",
    body: "SSL, DNS, SEO, analytics, and ongoing care.",
    detail: "Production launch, performance checks, search indexing setup, and reliable post-launch support as you grow.",
  },
];

export function ProcessTimeline() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const update = () => {
      const el = trackRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;

      if (scrollable <= 0) {
        setProgress(0);
        setActiveIndex(0);
        return;
      }

      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);

      // Divide the scroll progress evenly across the 4 steps
      const nextIndex = Math.min(
        STEPS.length - 1,
        Math.floor(clamped * STEPS.length)
      );
      setActiveIndex(nextIndex);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  function scrollToStep(index: number) {
    const el = trackRef.current;
    if (!el || window.innerWidth < 1024 || reducedMotion) {
      setActiveIndex(index);
      setProgress(index / (STEPS.length - 1));
      return;
    }

    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const targetProgress = (index + 0.15) / STEPS.length;
    const trackTop = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({
      top: trackTop + scrollable * Math.min(1, targetProgress),
      behavior: "smooth",
    });
  }

  // Fill line smoothly across the 3 segments between step 01 and step 04
  const lineWidthPercent = reducedMotion ? 100 : Math.min(100, progress * 100);

  return (
    <div
      ref={trackRef}
      className={reducedMotion ? "relative" : "relative lg:h-[260vh]"}
    >
      <section
        className={
          reducedMotion
            ? "wrap block-space"
            : "lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:flex-col lg:justify-center"
        }
      >
        <div className="wrap py-14 lg:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading eyebrow="PROCESS" title="From idea to production" />
            <div className="hidden items-center gap-3 pb-1 lg:flex">
              <span className="font-mono text-xs font-semibold tracking-[0.14em] text-muted">
                STEP{" "}
                <span className="text-accent">
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>{" "}
                / 0{STEPS.length}
              </span>
              <span className="text-xs text-muted/80">Scroll to advance</span>
            </div>
          </div>

          <div className="relative mt-10">
            {/* Desktop connecting track line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-6 hidden h-[2px] rounded-full bg-border lg:block"
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-150 ease-out"
                style={{ width: `${lineWidthPercent}%` }}
              />
            </div>

            <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => {
                const isActive = reducedMotion ? false : index === activeIndex;
                const isCompleted = reducedMotion ? true : index < activeIndex;

                return (
                  <li key={step.num} className="relative z-10 flex flex-col">
                    <button
                      type="button"
                      onClick={() => scrollToStep(index)}
                      className="group flex flex-col items-start text-left focus-visible:outline-none lg:items-center lg:text-center"
                      aria-current={isActive ? "step" : undefined}
                    >
                      {/* Step circle badge */}
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-full border font-mono text-sm font-semibold transition-all duration-500 ease-out ${
                          isActive
                            ? "scale-110 border-accent bg-accent text-white ring-4 ring-accent/20 shadow-[0_0_24px_rgba(27,103,178,0.42)]"
                            : isCompleted
                              ? "border-accent bg-accent/10 text-accent shadow-sm"
                              : "border-border bg-bg text-muted group-hover:border-accent/50 group-hover:text-accent"
                        }`}
                      >
                        {step.num}
                      </span>

                      {/* Step content card */}
                      <div
                        className={`mt-5 w-full rounded-card border p-5 transition-all duration-500 ease-out ${
                          isActive
                            ? "-translate-y-1.5 border-accent/40 bg-bg shadow-[0_14px_34px_-12px_rgba(27,103,178,0.22)] ring-1 ring-accent/15"
                            : isCompleted
                              ? "border-border bg-bg shadow-sm"
                              : "border-border/80 bg-bg-soft/50 opacity-65 group-hover:opacity-100"
                        }`}
                      >
                        <h3
                          className={`font-heading text-[21px] font-bold transition-colors duration-300 ${
                            isActive ? "text-accent" : "text-text"
                          }`}
                        >
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-sm font-medium text-text/80">
                          {step.body}
                        </p>
                        <p
                          className={`mt-2.5 text-xs leading-relaxed text-muted transition-all duration-500 ${
                            isActive || reducedMotion
                              ? "opacity-100"
                              : "opacity-75"
                          }`}
                        >
                          {step.detail}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Subtle progress dots for quick glance / click */}
          <div className="mt-8 hidden items-center justify-center gap-2 lg:flex">
            {STEPS.map((step, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={step.num}
                  type="button"
                  aria-label={`Go to step ${step.num}: ${step.title}`}
                  onClick={() => scrollToStep(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-8 bg-accent"
                      : index < activeIndex
                        ? "w-3 bg-accent/40"
                        : "w-3 bg-border hover:bg-muted/50"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
