"use client";

import { useRef, useState } from "react";
import { usePlayfulStudio } from "@/components/studio/PlayfulStudioProvider";

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
const LETTERS = "WEBSPARK360".split("");

export function FooterCopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const { emitSparks, playPop, showToast } = usePlayfulStudio();

  function handleCopy(e: React.MouseEvent<HTMLButtonElement>) {
    navigator.clipboard?.writeText(email).catch(() => {});
    setCopied(true);
    const r = e.currentTarget.getBoundingClientRect();
    emitSparks(r.left + r.width / 2, r.top + r.height / 2, 8);
    playPop(720, 0.08);
    showToast(`Copied ${email}`);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`pill px-3.5 py-1 font-mono text-xs ${copied ? "pill-ink" : ""}`}
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

export function FooterWordmark() {
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const { emitSparks, incrementSparks, playPop } = usePlayfulStudio();

  function handleHover(idx: number) {
    charRefs.current.forEach((el, j) => {
      if (!el) return;
      const dist = Math.abs(idx - j);
      if (dist === 0) el.style.transform = "translateY(-18px) scale(1.06)";
      else if (dist === 1) el.style.transform = "translateY(-9px)";
      else if (dist === 2) el.style.transform = "translateY(-3px)";
      else el.style.transform = "translateY(0)";
    });
  }

  function handleLeave() {
    charRefs.current.forEach((el) => {
      if (el) el.style.transform = "translateY(0)";
    });
  }

  function popLetter(idx: number) {
    const el = charRefs.current[idx];
    if (!el) return;
    const tilt = (idx % 2 === 0 ? -1 : 1) * (5 + Math.random() * 6);
    el.style.color = "var(--accent)";
    el.style.transform = `translateY(-26px) rotate(${tilt}deg) scale(1.12)`;

    const r = el.getBoundingClientRect();
    emitSparks(r.left + r.width / 2, r.top + r.height / 3, 6);
    incrementSparks(1);
    playPop(PENTATONIC[idx % PENTATONIC.length], 0.1);

    setTimeout(() => {
      el.style.color = "";
      el.style.transform = "translateY(0)";
    }, 420);
  }

  function popAll() {
    LETTERS.forEach((_, idx) => {
      setTimeout(() => popLetter(idx), idx * 55);
    });
  }

  return (
    <>
      <div
        onMouseLeave={handleLeave}
        aria-label="WEBSPARK360"
        className="w-full select-none py-10 text-center font-heading text-[11.5vw] leading-[0.9] font-extrabold tracking-[-0.045em] text-ink sm:py-14 md:py-16 xl:text-[142px]"
      >
        {LETTERS.map((char, idx) => (
          <span
            key={idx}
            ref={(el) => {
              charRefs.current[idx] = el;
            }}
            onMouseEnter={() => handleHover(idx)}
            onClick={() => popLetter(idx)}
            className="footer-char"
          >
            {char}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={popAll}
          className="pill px-3.5 py-1.5 font-mono text-xs"
        >
          Pop all letters <span style={{ color: "var(--accent)" }}>✦</span>
        </button>
        <a href="#top" className="pill px-3.5 py-1.5 font-mono text-xs">
          Back to top ↑
        </a>
      </div>
    </>
  );
}
