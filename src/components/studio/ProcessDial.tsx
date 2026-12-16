"use client";

import { useEffect, useRef, useState } from "react";
import { usePlayfulStudio } from "@/components/studio/PlayfulStudioProvider";

const STEPS = [
  {
    deg: 90,
    pill: "01 Spark",
    title: "Ignite the right direction.",
    desc: "We strip away fluff, map the sharpest angle, and define a single unforgettable hook before opening Figma.",
  },
  {
    deg: 180,
    pill: "02 Shape",
    title: "Shape with tactile precision.",
    desc: "Typography, spacing, and spring physics are prototyped live in the browser so you feel the rhythm early.",
  },
  {
    deg: 270,
    pill: "03 Build",
    title: "Build for 100/100 speed.",
    desc: "Clean modular code, zero-jank animations, and edge-cached delivery engineered to feel instantaneous.",
  },
  {
    deg: 360,
    pill: "04 Orbit",
    title: "Orbit & keep compounding.",
    desc: "Smooth launch, real-time telemetry, and ongoing design-engineering sprints to keep your product sharp.",
  },
] as const;

const IDEAS = [
  "A calm fintech app that celebrates every invoice paid with confetti.",
  "An editorial portfolio where every heading is a playable instrument.",
  "A climate dashboard so clear a 10-year-old understands it in 3 seconds.",
  "A zero-clutter AI copilot controlled entirely with tactile pills.",
];

export function ProcessDial() {
  const [step, setStep] = useState(0);
  const [displayedDeg, setDisplayedDeg] = useState(90);
  const displayedRef = useRef(90);

  const [ideaIdx, setIdeaIdx] = useState(0);
  const [radiusPx, setRadiusPx] = useState(24);
  const [auditScores, setAuditScores] = useState([100, 100, 100, 100]);
  const [auditFlashing, setAuditFlashing] = useState(false);

  const { emitSparks, playPop } = usePlayfulStudio();

  useEffect(() => {
    const target = STEPS[step].deg;
    const start = displayedRef.current;
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 380);
      const cur = Math.round(start + (target - start) * (1 - Math.pow(1 - p, 3)));
      setDisplayedDeg(cur);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        displayedRef.current = target;
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  const current = STEPS[step];
  const offset = 314.16 * (1 - current.deg / 360);

  function runAudit() {
    setAuditFlashing(true);
    setAuditScores([74, 74, 74, 74]);
    [0, 1, 2, 3].forEach((i) => {
      setTimeout(() => {
        setAuditScores((prev) => prev.map((v, idx) => (idx === i ? 100 : v)));
        playPop(520 + i * 70, 0.06);
        if (i === 3) setAuditFlashing(false);
      }, 180 + i * 110);
    });
  }

  return (
    <section id="process" className="hairline-t py-16 sm:py-24">
      <div className="container-swiss">
        <h2 className="mb-10 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
          How We Work
        </h2>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Giant Degree Readout + SVG Arc Dial + Step Pills */}
          <div className="space-y-8 lg:col-span-6">
            <div className="flex items-center gap-6 sm:gap-10">
              <div className="font-heading text-[clamp(4rem,10vw,6.8rem)] leading-none font-extrabold tracking-[-0.05em] text-ink tabular-nums">
                {String(displayedDeg).padStart(3, "0")}°
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep((s) => (s + 1) % 4);
                  playPop(560, 0.07);
                }}
                title="Click to rotate 360°"
                className="relative h-28 w-28 shrink-0 cursor-pointer select-none sm:h-32 sm:w-32"
              >
                <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="#EAE7E0"
                    strokeWidth="5"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="314.16"
                    strokeDashoffset={offset}
                    style={{
                      transition:
                        "stroke-dashoffset 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), stroke 0.25s ease",
                    }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] tracking-widest text-muted uppercase">
                  SPIN
                </span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {STEPS.map((s, idx) => (
                <button
                  key={s.pill}
                  type="button"
                  onClick={() => {
                    setStep(idx);
                    playPop(480 + idx * 60, 0.07);
                  }}
                  className={`pill px-4 py-2 font-mono text-xs ${
                    step === idx ? "pill-ink" : ""
                  }`}
                >
                  {s.pill}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Step Copy + Micro-Toy Squircle */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
                {current.title}
              </h2>
              <p className="mt-2.5 min-h-[3.25rem] text-sm leading-relaxed text-muted sm:text-base">
                {current.desc}
              </p>
            </div>

            <div className="flex h-[180px] flex-col justify-between rounded-[24px] bg-surface p-6">
              {step === 0 && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="eyebrow">MICRO-TOY · IDEA RANDOMIZER</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        setIdeaIdx((i) => (i + 1) % IDEAS.length);
                        const r = e.currentTarget.getBoundingClientRect();
                        emitSparks(r.left + r.width / 2, r.top + r.height / 2, 6);
                        playPop(620, 0.06);
                      }}
                      className="pill pill-ink px-3.5 py-1 text-xs"
                    >
                      Shuffle idea ✦
                    </button>
                  </div>
                  <p className="min-h-[3.25rem] text-sm font-semibold text-ink sm:text-base">
                    &ldquo;{IDEAS[ideaIdx]}&rdquo;
                  </p>
                </>
              )}

              {step === 1 && (
                <>
                  <span className="eyebrow block">
                    MICRO-TOY · SQUIRCLE MORPHER
                  </span>
                  <div className="flex items-center justify-between gap-5">
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between font-mono text-[11px] text-muted">
                        <span>Corner Radius</span>
                        <span>{radiusPx}px</span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={44}
                        value={radiusPx}
                        onChange={(e) => setRadiusPx(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                    <div
                      className="h-16 w-16 shrink-0 bg-ink transition-all duration-300"
                      style={{
                        borderRadius: `${radiusPx}px`,
                        transform: `scale(${0.92 + (radiusPx / 44) * 0.14})`,
                      }}
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="eyebrow">MICRO-TOY · LIGHTHOUSE AUDIT</span>
                    <button
                      type="button"
                      onClick={runAudit}
                      className="pill pill-ink px-3.5 py-1 text-xs"
                    >
                      Run Audit
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-3 text-center">
                    {["Perf", "A11y", "Best", "SEO"].map((lbl, i) => (
                      <div key={lbl} className="flex flex-col items-center">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-paper font-mono text-sm font-bold"
                          style={{
                            color: auditFlashing
                              ? "#78756E"
                              : auditScores[i] === 100
                              ? "var(--accent)"
                              : "#78756E",
                          }}
                        >
                          {auditScores[i]}
                        </div>
                        <span className="mt-1 font-mono text-[10px] text-muted">
                          {lbl}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <span className="eyebrow block">
                    MICRO-TOY · LIVE TELEMETRY
                  </span>
                  <div className="flex items-center gap-4 rounded-full bg-paper px-5 py-3.5">
                    <span className="relative flex h-3 w-3 shrink-0">
                      <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                      <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
                    </span>
                    <span className="font-mono text-xs font-medium text-ink sm:text-sm">
                      99.99% Uptime — Shipped &amp; Growing
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
