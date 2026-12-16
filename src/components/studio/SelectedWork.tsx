"use client";

import { useState } from "react";
import Link from "next/link";
import { usePlayfulStudio } from "@/components/studio/PlayfulStudioProvider";

export type WorkItem = {
  num: string;
  slug?: string;
  name: string;
  summary: string;
  cats: string[];
  pills: string[];
  img: string;
  challenge: string;
  metrics: string[];
};

const FALLBACK_PROJECTS: WorkItem[] = [
  {
    num: "01",
    name: "Kinetix Studio",
    summary: "Architectural portfolio & WebGL archive",
    cats: ["Web"],
    pills: ["Web", "Motion", "2026"],
    img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
    challenge:
      "Kinetix needed a serene architectural archive that felt like flipping through a heavy art book—without sacrificing sub-second load times.",
    metrics: ["0.28s LCP", "+142% Leads", "Awwwards SOTD"],
  },
  {
    num: "02",
    name: "Verdant OS",
    summary: "Calm climate analytics workspace",
    cats: ["Product"],
    pills: ["Product", "Design System", "2026"],
    img: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1000&q=80",
    challenge:
      "We unified 40+ dense telemetry views into a whisper-quiet modular workspace with real-time carbon modeling and zero visual noise.",
    metrics: ["99.8% CSAT", "42 Components", "2.4x Adoption"],
  },
  {
    num: "03",
    name: "Pulse AI",
    summary: "Real-time creative copilot interface",
    cats: ["Product"],
    pills: ["Product", "AI UX", "2025"],
    img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80",
    challenge:
      "Designed a spatial prompt-to-canvas workflow where teams iterate with AI at 60fps, turning complex multi-agent chains into tactile pills.",
    metrics: ["1.2M+ Tasks/mo", "48ms Latency", "Series A Launch"],
  },
  {
    num: "04",
    name: "Monolith",
    summary: "Tactile direct-to-consumer flagship store",
    cats: ["Brand", "Web"],
    pills: ["Brand", "Web", "2025"],
    img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80",
    challenge:
      "Crafted an unmistakable grotesque identity and headless storefront with spring-physics product drawers that lifted checkout conversion.",
    metrics: ["+68% AOV", "100 Lighthouse", "3.1s Avg Flow"],
  },
];

export function SelectedWork({ items }: { items?: WorkItem[] }) {
  const projects = items && items.length > 0 ? items : FALLBACK_PROJECTS;
  const allCats = Array.from(new Set(projects.flatMap((p) => p.cats))).slice(0, 4);
  const filters = ["All", ...allCats];

  const [activeFilter, setActiveFilter] = useState("All");
  const [openNum, setOpenNum] = useState<string | null>(null);
  const [modalProject, setModalProject] = useState<WorkItem | null>(null);
  const [hoverPreview, setHoverPreview] = useState<{
    visible: boolean;
    img: string;
    x: number;
    y: number;
    rot: number;
  }>({ visible: false, img: "", x: -999, y: -999, rot: 0 });
  const [lastMX, setLastMX] = useState(0);

  const { playPop } = usePlayfulStudio();

  const filtered =
    activeFilter === "All"
      ? projects
      : projects.filter((p) => p.cats.includes(activeFilter));

  return (
    <section id="work" className="hairline-t py-16 sm:py-24">
      {/* Floating Desktop Hover Preview */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[60] hidden h-[175px] w-[260px] overflow-hidden rounded-[22px] bg-surface transition-opacity duration-200 lg:block"
        style={{
          opacity: hoverPreview.visible ? 1 : 0,
          transform: `translate3d(${hoverPreview.x}px, ${hoverPreview.y}px, 0) rotate(${hoverPreview.rot}deg) scale(${
            hoverPreview.visible ? 1 : 0.88
          })`,
        }}
      >
        {hoverPreview.img && (
          <img
            src={hoverPreview.img}
            alt=""
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="container-swiss">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <h2 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
              Selected Work
            </h2>
            <Link
              href="/portfolio"
              className="font-mono text-xs text-muted underline underline-offset-4 hover:text-ink"
            >
              All projects ↗
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setActiveFilter(f);
                  setOpenNum(null);
                  playPop(500, 0.06);
                }}
                className={`pill px-3.5 py-1.5 text-xs ${
                  activeFilter === f ? "pill-ink" : ""
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="hairline-t">
          {filtered.map((p) => {
            const isOpen = openNum === p.num;
            return (
              <div
                key={p.num + p.name}
                className={`work-row hairline-b ${isOpen ? "is-open" : ""}`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    const next = isOpen ? null : p.num;
                    setOpenNum(next);
                    setHoverPreview((h) => ({ ...h, visible: false }));
                    playPop(isOpen ? 400 : 540, 0.06);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setOpenNum(isOpen ? null : p.num);
                    }
                  }}
                  onMouseEnter={() => {
                    if (!isOpen && p.img) {
                      setHoverPreview((h) => ({ ...h, visible: true, img: p.img }));
                    }
                  }}
                  onMouseLeave={() => {
                    setHoverPreview((h) => ({ ...h, visible: false }));
                  }}
                  onMouseMove={(e) => {
                    const vx = Math.max(-10, Math.min(10, (e.clientX - lastMX) * 0.6));
                    setLastMX(e.clientX);
                    setHoverPreview((h) => ({
                      ...h,
                      x: e.clientX + 24,
                      y: e.clientY - 88,
                      rot: vx * 0.7,
                    }));
                  }}
                  className="group flex cursor-pointer flex-col justify-between gap-4 py-6 sm:py-7 md:flex-row md:items-center"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
                    <span className="font-mono text-xs text-muted">{p.num}</span>
                    <h3 className="font-heading text-xl font-extrabold tracking-[-0.03em] text-ink transition-transform duration-300 group-hover:translate-x-1.5 sm:text-2xl">
                      {p.name}
                    </h3>
                    <span className="text-sm text-muted">{p.summary}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {p.pills.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-stone-pill px-3 py-1 font-mono text-[11px] text-ink"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="ml-2 font-mono text-xs text-muted transition-colors group-hover:text-ink">
                      {isOpen ? "−" : "+"}
                    </span>
                  </div>
                </div>

                <div className="work-drawer">
                  <div className="work-drawer-inner">
                    <div className="mb-7 grid grid-cols-1 items-center gap-6 rounded-[24px] bg-surface p-5 sm:p-7 md:grid-cols-12">
                      <div className="h-48 overflow-hidden rounded-[18px] bg-stone-pill sm:h-52 md:col-span-5">
                        {p.img ? (
                          <img
                            src={p.img}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-mono text-xs text-muted">
                            {p.name}
                          </div>
                        )}
                      </div>
                      <div className="space-y-4 md:col-span-7">
                        <p className="text-sm leading-relaxed text-muted sm:text-base">
                          {p.challenge}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {p.metrics.map((m) => (
                            <span
                              key={m}
                              className="rounded-full bg-paper px-3 py-1 font-mono text-xs font-medium text-ink"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalProject(p);
                              playPop(620, 0.07);
                            }}
                            className="pill pill-ink px-4 py-2 text-xs font-semibold"
                          >
                            Preview Live Concept ↗
                          </button>
                          {p.slug && (
                            <Link
                              href={`/portfolio/${p.slug}`}
                              onClick={(e) => e.stopPropagation()}
                              className="pill bg-paper px-4 py-2 text-xs font-medium"
                            >
                              Case Study →
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {modalProject && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalProject(null);
          }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-paper p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setModalProject(null)}
              aria-label="Close"
              className="pill absolute top-5 right-5 h-9 w-9 text-xs"
            >
              ✕
            </button>
            <span className="eyebrow">{modalProject.num} / LIVE CONCEPT</span>
            <h3 className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
              {modalProject.name} — {modalProject.summary}
            </h3>
            {modalProject.img && (
              <div className="mt-5 h-60 overflow-hidden rounded-[20px] bg-surface sm:h-72">
                <img
                  src={modalProject.img}
                  alt={modalProject.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
              {modalProject.challenge}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {modalProject.metrics.map((m) => (
                <span
                  key={m}
                  className="rounded-full bg-stone-pill px-3 py-1 font-mono text-xs text-ink"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
