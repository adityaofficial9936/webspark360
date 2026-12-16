"use client";

import { useEffect, useState } from "react";
import { Globe, Smartphone, BarChart3 } from "lucide-react";

const TARGETS = [
  {
    id: "website",
    label: "Website",
    sub: "Fast, SEO-ready build",
    icon: Globe,
    cursorPos: { top: "24%", left: "34%" },
  },
  {
    id: "iphone",
    label: "iPhone App",
    sub: "iOS & Android native UX",
    icon: Smartphone,
    cursorPos: { top: "48%", left: "66%" },
  },
  {
    id: "crm",
    label: "CRM",
    sub: "Leads & 24/7 automation",
    icon: BarChart3,
    cursorPos: { top: "74%", left: "40%" },
  },
] as const;

export function Hero3DGlassStage() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [clicking, setClicking] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let clickTimeout: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      if (document.hidden) return;
      setActiveIdx((prev) => (prev + 1) % TARGETS.length);
      clickTimeout = setTimeout(() => {
        setClicking(true);
        setTimeout(() => setClicking(false), 380);
      }, 650);
    }, 2200);

    return () => {
      clearInterval(interval);
      if (clickTimeout) clearTimeout(clickTimeout);
    };
  }, [reducedMotion]);

  const current = TARGETS[activeIdx];

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[300px] w-full max-w-[440px] select-none [perspective:1000px]"
    >
      {/* Subtle ambient glass glow (no heavy blue flood) */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-white/[0.04] blur-3xl" />

      {/* 3D Glass Stage */}
      <div className="relative flex h-full w-full flex-col justify-center gap-3.5 [transform:rotateY(-8deg)_rotateX(4deg)]">
        {TARGETS.map((item, idx) => {
          const Icon = item.icon;
          const isActive = idx === activeIdx;
          const offsetClass =
            idx === 0 ? "mr-8" : idx === 1 ? "ml-10" : "mr-4";

          return (
            <div
              key={item.id}
              className={`relative flex items-center justify-between rounded-2xl border px-4 py-3.5 backdrop-blur-md transition-all duration-500 ease-out ${offsetClass} ${
                isActive
                  ? "translate-z-6 scale-[1.03] border-white/35 bg-white/[0.12] shadow-[0_18px_40px_-15px_rgba(0,0,0,0.45)]"
                  : "border-white/12 bg-white/[0.05] opacity-75 shadow-[0_10px_25px_-15px_rgba(0,0,0,0.35)]"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-300 ${
                    isActive
                      ? "border-white/30 bg-white/15 text-white"
                      : "border-white/10 bg-white/[0.06] text-white/70"
                  }`}
                >
                  <Icon className="h-5 w-5 stroke-[1.75]" />
                </span>
                <div>
                  <p className="font-heading text-sm font-bold text-white">
                    {item.label}
                  </p>
                  <p className="text-xs text-white/65">{item.sub}</p>
                </div>
              </div>

              {/* Minimal glass status indicator */}
              <span
                className={`h-2 w-2 rounded-full transition-all duration-300 ${
                  isActive ? "bg-[#E8694A] shadow-[0_0_8px_#E8694A]" : "bg-white/20"
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Animated Coral Cursor + Click Spark */}
      {!reducedMotion && (
        <div
          className="pointer-events-none absolute z-20 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            top: current.cursorPos.top,
            left: current.cursorPos.left,
            transform: clicking ? "scale(0.88)" : "scale(1)",
          }}
        >
          {/* Click spark lines */}
          <svg
            viewBox="0 0 40 40"
            className={`absolute -left-3 -top-3 h-8 w-8 transition-opacity duration-200 ${
              clicking ? "opacity-100" : "opacity-0"
            }`}
            fill="none"
          >
            <path d="M14 4V9" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M6 8L10 11" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M4 16H9" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M22 7L19 11" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </svg>

          {/* Coral cursor arrow matching brand motif */}
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
            fill="none"
          >
            <path
              d="M4.5 3.5L18.5 10.5L12 12.5L9.5 19L4.5 3.5Z"
              fill="#E8694A"
              stroke="#0B1220"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
