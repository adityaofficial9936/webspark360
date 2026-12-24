"use client";

import { useEffect, useRef, useState } from "react";
import { Briefcase, Users, Layers, CheckCircle2 } from "lucide-react";
import { IconTile } from "@/components/ui/IconTile";
import { useReducedMotion } from "@/hooks/useReducedMotion";

function CountUp({ target, suffix = "+" }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);
  const started = useRef(false);
  const ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return;

    let rafId = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          observer.disconnect();
          const start = performance.now();
          const duration = 900;
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setValue(Math.round(eased * target));
            if (p < 1) rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(ref.current);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [target, reducedMotion]);

  return (
    <span ref={ref}>
      {reducedMotion ? target : value}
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
        {items.map(({ icon, value, label }, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedIndex(isSelected ? null : idx)}
              className={`group/card flex cursor-pointer items-center gap-4 rounded-card border p-5 text-left transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-accent ${
                isSelected
                  ? "-translate-y-0.5 border-accent/50 bg-[#EEF4FF] ring-2 ring-accent/25 shadow-[0_0_24px_rgba(27,103,178,0.32),0_8px_24px_rgba(11,18,32,0.12)]"
                  : "border-border bg-bg-soft shadow-sm hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
              }`}
            >
              <IconTile
                icon={icon}
                size="md"
                animation="pulse"
                className={isSelected ? "!bg-accent !text-white" : undefined}
              />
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
