"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { BreadcrumbEntry } from "@/lib/seo-schema";

interface AboutScrollHeroProps {
  siteName: string;
  address: string;
  breadcrumbs?: BreadcrumbEntry[];
}

const STORY_LINES = [
  "For the last 3 years, we have been freelancing and helping businesses grow online.",
  "We have developed more than 50+ projects across websites, mobile apps, and custom software.",
  "Trusted by 30+ happy customers who rely on our quality and support.",
  "Now, we are launching our official website and stepping forward as a startup.",
  "Every step is delivered with 100% transparency from scope to launch.",
];

const HIGHLIGHT_TOKENS = new Set([
  "3",
  "years,",
  "50+",
  "projects",
  "30+",
  "happy",
  "customers",
  "launching",
  "startup.",
  "100%",
  "transparency",
]);

export function AboutScrollHero({
  siteName,
  address,
  breadcrumbs,
}: AboutScrollHeroProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const reducedMotion = useReducedMotion();

  const lines = useMemo(
    () =>
      STORY_LINES.map((line) => line.split(" ")),
    []
  );

  const totalWords = useMemo(
    () => lines.reduce((sum, words) => sum + words.length, 0),
    [lines]
  );

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(1);
        return;
      }
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);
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

  const effectiveProgress = reducedMotion ? 1 : progress;
  let runningWordIndex = 0;

  return (
    <div
      ref={trackRef}
      className={reducedMotion ? "relative bg-footer-bg" : "relative h-[300vh] bg-footer-bg"}
    >
      <section className="sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden bg-footer-bg text-white">
        {/* Subtle ambient navy-blue glow in the background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-accent/15 blur-[120px]"
        />

        <div className="wrap relative z-10 py-24 sm:py-28">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <Breadcrumbs items={breadcrumbs} tone="dark" className="mb-5" />
          )}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h1 className="font-heading text-xl font-bold tracking-tight text-white sm:text-2xl">
                About {siteName}
              </h1>
              <p className="mt-1 text-sm text-white/60">{address}</p>
            </div>
            <p className="font-mono text-xs tracking-[0.12em] text-white/50">
              {Math.round(effectiveProgress * 100)}% READ · SCROLL DOWN
            </p>
          </div>

          <div className="space-y-7 sm:space-y-9">
            {lines.map((words, lineIndex) => (
              <p
                key={lineIndex}
                className="font-heading text-[clamp(26px,3.8vw,50px)] font-bold leading-[1.18] tracking-[-0.025em]"
              >
                {words.map((word, wordIndex) => {
                  const globalIdx = runningWordIndex++;
                  const start = globalIdx / totalWords;
                  const end = (globalIdx + 1) / totalWords;
                  const wordProgress = reducedMotion
                    ? 1
                    : Math.max(0, Math.min(1, (effectiveProgress - start) / (end - start)));

                  const opacity = 0.16 + wordProgress * 0.84;
                  const isHighlight = HIGHLIGHT_TOKENS.has(word);
                  const activeGlow =
                    isHighlight && wordProgress > 0.65
                      ? "0 0 24px rgba(59, 130, 246, 0.45)"
                      : "none";

                  return (
                    <span
                      key={`${lineIndex}-${wordIndex}`}
                      className="inline-block mr-[0.26em] transition-[opacity,color,text-shadow] duration-200 ease-out"
                      style={{
                        opacity,
                        color:
                          isHighlight && wordProgress > 0.55
                            ? "#FFFFFF"
                            : "#FFFFFF",
                        textShadow: activeGlow,
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>

          {/* Subtle bottom progress bar */}
          <div className="mt-12 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-100 ease-out"
              style={{ width: `${effectiveProgress * 100}%` }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
