"use client";

import { useEffect, useRef, useState } from "react";
import { Briefcase, Users, Layers, CheckCircle2 } from "lucide-react";

function CountUp({ target, suffix = "+" }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);
  const started = useRef(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const duration = 900;
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setValue(Math.round(eased * target));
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

export function StatsRow({
  projects = 50,
  customers = 30,
}: {
  projects?: number;
  customers?: number;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const items = [
    { icon: Briefcase, value: <CountUp target={projects} suffix="+" />, label: "Projects Delivered" },
    { icon: Users, value: <CountUp target={customers} suffix="+" />, label: "Happy Customers" },
    { icon: Layers, value: <CountUp target={8} suffix="" />, label: "Core IT Services" },
    { icon: CheckCircle2, value: <CountUp target={100} suffix="%" />, label: "End-to-End Delivery" },
  ];

  return (
    <section className="border-b border-border bg-bg py-8">
      <div className="wrap grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        {items.map(({ icon: Icon, value, label }, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedIndex(isSelected ? null : idx)}
              className={`flex cursor-pointer items-center gap-4 rounded-card border p-5 text-left transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-accent ${
                isSelected
                  ? "-translate-y-0.5 border-accent/50 bg-[#EEF4FF] ring-2 ring-accent/25 shadow-[0_0_24px_rgba(27,103,178,0.32),0_8px_24px_rgba(11,18,32,0.12)]"
                  : "border-border bg-bg-soft shadow-sm hover:border-accent/30 hover:shadow-md"
              }`}
            >
              <div
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                  isSelected
                    ? "bg-accent text-white shadow-[0_0_12px_rgba(27,103,178,0.45)]"
                    : "bg-accent/10 text-accent"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-text sm:text-3xl">{value}</p>
                <p className="text-xs font-medium text-muted sm:text-sm">{label}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
