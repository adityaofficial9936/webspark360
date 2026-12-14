"use client";

import { useEffect, useRef, useState } from "react";

function CountUp({ target, suffix = "+" }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(target);
  const started = useRef(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const duration = 350;
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            setValue(Math.round(p * target));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

export function StatsStrip({
  projectsCount,
  customersCount,
}: {
  projectsCount: number;
  customersCount: number;
}) {
  return (
    <section className="border-y-2 border-ink bg-sun py-12 text-ink">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 text-center sm:grid-cols-2 sm:px-6 lg:px-8">
        <div>
          <p className="font-heading text-5xl font-bold text-ink">
            <CountUp target={projectsCount} />
          </p>
          <p className="mt-2 font-mono text-xs font-bold uppercase tracking-widest text-ink/85">
            Projects Delivered
          </p>
        </div>
        <div>
          <p className="font-heading text-5xl font-bold text-ink">
            <CountUp target={customersCount} />
          </p>
          <p className="mt-2 font-mono text-xs font-bold uppercase tracking-widest text-ink/85">
            Happy Customers
          </p>
        </div>
      </div>
    </section>
  );
}
