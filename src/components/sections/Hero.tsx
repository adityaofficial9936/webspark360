"use client";

import { useRef, useState } from "react";
import {
  ACCENT_MOODS,
  usePlayfulStudio,
} from "@/components/studio/PlayfulStudioProvider";

const FAST_WORDS = ["fast", "60fps", "0.2s", "100/100"];
const STICKER_LABELS = ["✦", "boing", "360°", "ship"];

type Sticker = {
  id: number;
  label: string;
  x: number;
  y: number;
  rot: number;
  dark: boolean;
};

export function Hero({ email = "hello@webspark360.com" }: { email?: string }) {
  const {
    incrementSparks,
    playPop,
    emitSparks,
    showToast,
    accentIdx,
    setAccentByIndex,
  } = usePlayfulStudio();

  const [fastIdx, setFastIdx] = useState(0);
  const [zipKey, setZipKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [stickers, setStickers] = useState<Sticker[]>([]);

  const zoneRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    id: number;
    ox: number;
    oy: number;
  } | null>(null);
  const nextStickerId = useRef(1);

  function handleFastClick() {
    const next = (fastIdx + 1) % FAST_WORDS.length;
    setFastIdx(next);
    setZipKey((k) => k + 1);
    playPop(540 + next * 70, 0.07);
    incrementSparks(1);
  }

  function handlePlayfulClick(e: React.MouseEvent<HTMLButtonElement>) {
    const zone = zoneRef.current;
    if (!zone) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const zoneRect = zone.getBoundingClientRect();
    playPop(460, 0.09);
    incrementSparks(1);

    setStickers((prev) => {
      if (prev.length >= 8) return prev;
      const added: Sticker[] = [];
      for (let i = 0; i < 2; i++) {
        if (prev.length + added.length >= 8) break;
        const sx =
          rect.left - zoneRect.left + rect.width / 2 + (Math.random() - 0.5) * 90;
        const sy =
          rect.top - zoneRect.top - 10 + (Math.random() - 0.5) * 40;
        added.push({
          id: nextStickerId.current++,
          label: STICKER_LABELS[Math.floor(Math.random() * STICKER_LABELS.length)],
          x: Math.max(12, Math.min(zoneRect.width - 72, sx)),
          y: Math.max(12, Math.min(zoneRect.height - 40, sy)),
          rot: (Math.random() - 0.5) * 18,
          dark: i % 2 === 0,
        });
      }
      return [...prev, ...added];
    });
  }

  function handleSparkClick(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setAccentByIndex(accentIdx + 1);
    emitSparks(r.left + r.width / 2, r.top + r.height / 2, 16);
    incrementSparks(1);
    playPop(780, 0.09);
  }

  function handleCopyEmail(e: React.MouseEvent<HTMLButtonElement>) {
    navigator.clipboard?.writeText(email).catch(() => {});
    setCopied(true);
    const r = e.currentTarget.getBoundingClientRect();
    emitSparks(r.left + r.width / 2, r.top + r.height / 2, 8);
    playPop(720, 0.08);
    showToast(`Copied ${email}`);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="relative overflow-hidden">
      <div
        ref={zoneRef}
        className="container-swiss relative pt-10 pb-16 sm:pt-14 sm:pb-24"
      >
        {/* Draggable Stickers spawned by [playful] */}
        {stickers.map((s) => (
          <div
            key={s.id}
            onPointerDown={(ev) => {
              ev.currentTarget.setPointerCapture(ev.pointerId);
              dragStateRef.current = {
                id: s.id,
                ox: ev.clientX - s.x,
                oy: ev.clientY - s.y,
              };
              playPop(620, 0.05);
            }}
            onPointerMove={(ev) => {
              const d = dragStateRef.current;
              if (!d || d.id !== s.id) return;
              const nx = ev.clientX - d.ox;
              const ny = ev.clientY - d.oy;
              setStickers((prev) =>
                prev.map((item) =>
                  item.id === s.id ? { ...item, x: nx, y: ny } : item
                )
              );
            }}
            onPointerUp={() => {
              dragStateRef.current = null;
            }}
            onDoubleClick={() => {
              setStickers((prev) => prev.filter((item) => item.id !== s.id));
            }}
            title="Drag me · Double-click to remove"
            style={{
              left: `${s.x}px`,
              top: `${s.y}px`,
              transform: `rotate(${s.rot}deg)`,
              backgroundColor: s.dark ? "#111111" : "var(--accent)",
              color: "#FAF9F6",
            }}
            className="pill absolute z-20 cursor-grab px-3 py-1 font-mono text-xs active:cursor-grabbing"
          >
            {s.label}
          </div>
        ))}

        {/* Giant Centerpiece Headline with Inline Interactive Toy Pills */}
        <h1 className="max-w-[1060px] pt-4 font-heading text-[clamp(2.35rem,6.3vw,5rem)] leading-[1.06] font-extrabold tracking-[-0.045em] text-ink">
          <span className="hero-word">We</span>{" "}
          <span className="hero-word">build</span>{" "}
          <button
            key={zipKey}
            type="button"
            onClick={handleFastClick}
            className={`hero-pill min-w-[3.9em] ${zipKey > 0 ? "animate-zip" : ""}`}
            title="Click for speed"
          >
            {FAST_WORDS[fastIdx]}
          </button>{" "}
          <span className="hero-word">websites,</span>{" "}
          <button
            type="button"
            onClick={handlePlayfulClick}
            className="hero-pill"
            title="Click to pop stickers"
          >
            playful
          </button>{" "}
          <span className="hero-word">apps</span>{" "}
          <span className="hero-word">&amp;</span>{" "}
          <span className="hero-word">AI</span>{" "}
          <span className="hero-word">systems</span>{" "}
          <span className="hero-word">that</span>{" "}
          <button
            type="button"
            onClick={handleSparkClick}
            className="hero-pill"
            title="Click to spark & cycle accent"
          >
            <span>spark</span>
            <span className="ml-1" style={{ color: "var(--accent)" }}>
              ✦
            </span>
          </button>
        </h1>

        {/* Hairline Divider + Balanced 2-Column Sub-Strip */}
        <div className="hairline-t mt-14 flex flex-col justify-between gap-8 pt-8 sm:mt-20 lg:flex-row lg:items-end">
          {/* Left: Studio Intro + Primary CTA + Inline Email Copy */}
          <div className="max-w-xl space-y-5">
            <p className="text-lg leading-relaxed text-muted sm:text-xl">
              We craft fast websites, mobile apps &amp; AI systems from Noida.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#brief"
                className="pill pill-ink px-5 py-2.5 text-sm font-semibold"
              >
                Start a project ↓
              </a>
              <div className="inline-flex items-center gap-2 pl-1">
                <span className="text-sm font-bold tracking-tight text-ink sm:text-base">
                  {email}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`pill px-3 py-1 font-mono text-xs ${
                    copied ? "pill-ink" : ""
                  }`}
                >
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Accent Mood Switcher */}
          <div className="flex items-center gap-2">
            {ACCENT_MOODS.map((mood, idx) => {
              const active = accentIdx === idx;
              return (
                <button
                  key={mood.name}
                  type="button"
                  title={mood.name}
                  aria-label={`Set accent to ${mood.name}`}
                  onClick={(e) => {
                    setAccentByIndex(idx);
                    const r = e.currentTarget.getBoundingClientRect();
                    emitSparks(r.left + r.width / 2, r.top + r.height / 2, 7);
                    playPop(500 + idx * 50, 0.07);
                    showToast(`Accent → ${mood.name}`);
                  }}
                  className={`h-5 w-5 cursor-pointer rounded-full transition-transform duration-300 hover:scale-125 ${
                    active ? "ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""
                  }`}
                  style={{ backgroundColor: mood.hex }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
