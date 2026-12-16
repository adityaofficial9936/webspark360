"use client";

import { useState } from "react";
import { usePlayfulStudio } from "@/components/studio/PlayfulStudioProvider";
import { CreepyButton } from "@/components/vengeance/creepy-button";

const PROJECTS = [
  { val: "Website", low: 8, high: 14, budget: "₹10,000 – ₹25,000" },
  { val: "Web App", low: 22, high: 35, budget: "₹25,000 – ₹50,000" },
  { val: "Mobile App", low: 35, high: 65, budget: "₹50,000 – ₹1,00,000" },
  { val: "AI & CRM", low: 18, high: 32, budget: "₹25,000 – ₹50,000" },
] as const;

const VIBES = [
  {
    val: "Crisp & Minimal",
    reaction: '"Swiss-grid perfection. Less clutter, maximum clarity."',
  },
  {
    val: "Playful & Kinetic",
    reaction:
      '"Our favorite. Expect spring physics and mischievous micro-delights."',
  },
  {
    val: "Editorial Bold",
    reaction:
      '"Confident typography and gallery-grade rhythm. Impossible to ignore."',
  },
] as const;

const TIMELINES = [
  { val: "5–7 Day Sprint", mult: 0.9 },
  { val: "2–3 Week Launch", mult: 1.0 },
  { val: "Ongoing Partner", mult: 1.2 },
] as const;

export function BriefBuilder() {
  const [projectIdx, setProjectIdx] = useState(0);
  const [vibeIdx, setVibeIdx] = useState(0);
  const [timelineIdx, setTimelineIdx] = useState(0);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const { emitSparks, incrementSparks, playPop, showToast } =
    usePlayfulStudio();

  const project = PROJECTS[projectIdx];
  const vibe = VIBES[vibeIdx];
  const timeline = TIMELINES[timelineIdx];

  const lowK = Math.round(project.low * timeline.mult);
  const highK = Math.round(project.high * timeline.mult);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMsg(null);

    const summary = `WebSpark360 Brief: ${project.val} · ${vibe.val} · ${timeline.val} (Est. ₹${lowK}k – ₹${highK}k)`;
    navigator.clipboard?.writeText(summary).catch(() => {});

    const btnRect = e.currentTarget
      .querySelector('button[type="submit"]')
      ?.getBoundingClientRect();

    if (!name.trim() || !email.trim()) {
      if (btnRect) {
        emitSparks(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2, 20);
      }
      incrementSparks(3);
      playPop(780, 0.12);
      showToast("Brief copied! Add name & email to send directly ✦");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          budget: project.budget,
          message: summary,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMsg(data.error || "Could not submit brief. Please try again.");
        playPop(320, 0.08);
      } else {
        if (btnRect) {
          emitSparks(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2, 24);
        }
        incrementSparks(3);
        playPop(780, 0.12);
        showToast("Brief ignited & sent to WebSpark360 ✦");
        setStatusMsg("Received! Our Noida team will reply within 24 hours.");
        setName("");
        setEmail("");
      }
    } catch {
      setStatusMsg("Network error. Brief copied to clipboard.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="brief" className="hairline-t py-16 sm:py-24">
      <div className="container-swiss">
        <h2 className="mb-10 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
          Build Your Brief
        </h2>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left: Mad-Libs Editorial Sentence */}
          <div className="font-heading text-xl leading-[1.65] font-bold tracking-[-0.025em] text-ink sm:text-2xl md:text-[27px] lg:col-span-7">
            We want to craft a{" "}
            <span className="mx-1 inline-flex flex-wrap gap-1.5 align-middle">
              {PROJECTS.map((p, i) => (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => {
                    setProjectIdx(i);
                    playPop(540, 0.06);
                  }}
                  className={`pill px-3.5 py-1 text-sm sm:text-base ${
                    projectIdx === i ? "pill-ink" : ""
                  }`}
                >
                  {p.val}
                </button>
              ))}
            </span>{" "}
            that feels{" "}
            <span className="mx-1 inline-flex flex-wrap gap-1.5 align-middle">
              {VIBES.map((v, i) => (
                <button
                  key={v.val}
                  type="button"
                  onClick={() => {
                    setVibeIdx(i);
                    playPop(560, 0.06);
                  }}
                  className={`pill px-3.5 py-1 text-sm sm:text-base ${
                    vibeIdx === i ? "pill-ink" : ""
                  }`}
                >
                  {v.val}
                </button>
              ))}
            </span>{" "}
            on a{" "}
            <span className="mx-1 inline-flex flex-wrap gap-1.5 align-middle">
              {TIMELINES.map((t, i) => (
                <button
                  key={t.val}
                  type="button"
                  onClick={() => {
                    setTimelineIdx(i);
                    playPop(580, 0.06);
                  }}
                  className={`pill px-3.5 py-1 text-sm sm:text-base ${
                    timelineIdx === i ? "pill-ink" : ""
                  }`}
                >
                  {t.val}
                </button>
              ))}
            </span>{" "}
            timeline.
          </div>

          {/* Right: Borderless #F3F1EC Live Estimate Squircle Card */}
          <div className="space-y-6 rounded-[28px] bg-surface p-7 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-muted">
                Estimated Range
              </span>
              <span className="rounded-full bg-paper px-2.5 py-0.5 font-mono text-[11px] text-ink">
                {timeline.val}
              </span>
            </div>

            <div>
              <div className="font-heading text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
                ₹{lowK}k – ₹{highK}k
              </div>
              <p className="mt-2 min-h-[2.75rem] text-sm leading-relaxed text-muted">
                {vibe.reaction}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="hairline-t space-y-3 pt-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-full bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted/70 focus:ring-2 focus:ring-ink/15 focus:outline-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email (to receive quotation)"
                className="w-full rounded-full bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted/70 focus:ring-2 focus:ring-ink/15 focus:outline-none"
              />
              <CreepyButton
                type="submit"
                disabled={submitting}
                className="w-full disabled:opacity-60"
              >
                <span>{submitting ? "Sending brief..." : "Ignite this brief"}</span>
                <span style={{ color: "var(--accent)" }}>✦</span>
              </CreepyButton>
              {statusMsg && (
                <p className="pt-1 font-mono text-xs text-ink">{statusMsg}</p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
