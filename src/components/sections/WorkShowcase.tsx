"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Layers, Sparkles } from "lucide-react";
import {
  WORK_INDUSTRIES,
  WORK_PROJECTS,
  type WorkIndustry,
  type WorkProject,
} from "@/config/work";
import { SERVICES } from "@/config/services";
import {
  PROVENANCE_LABELS,
  type CaseStudyProvenanceValue,
} from "@/lib/case-study-workflow";
import { Button } from "@/components/ui/button";
import { EarthGlobe3D } from "@/components/sections/EarthGlobe3D";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { BreadcrumbEntry } from "@/lib/seo-schema";

export interface PublishedWorkCaseStudyCard {
  id: string;
  slug: string;
  title: string;
  client: string;
  industry: string;
  provenance: CaseStudyProvenanceValue;
  summary: string;
  image: string;
  imageAlt: string;
  clientWebsite: string | null;
  techStack: string[];
  relatedServices: string[];
}

function ProjectImageSlider({
  project,
  eager = false,
}: {
  project: WorkProject;
  eager?: boolean;
}) {
  const slides =
    project.images && project.images.length > 0
      ? project.images
      : [project.image];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  return (
    <div
      className="group relative overflow-hidden rounded-card border border-border bg-bg-soft shadow-sm transition-all duration-500 hover:border-accent/40 hover:shadow-lg"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <div className="flex items-center justify-between border-b border-border bg-bg px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="truncate font-mono text-xs text-muted">
            {project.liveUrl.replace(/^https?:\/\//, "")}
          </span>
          <ArrowUpRight className="h-4 w-4 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          {slides.map((src, idx) => (
            <Image
              key={src}
              src={src}
              alt={`${project.imageAlt} — view ${idx + 1}`}
              fill
              loading={eager && idx === 0 ? "eager" : "lazy"}
              sizes="(min-width: 1024px) 640px, 100vw"
              className={`object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.03] ${
                idx === active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            />
          ))}
        </div>
      </a>
      {slides.length > 1 && (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-footer-bg/70 px-2.5 py-1.5 backdrop-blur-sm">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Show screenshot ${idx + 1} of ${project.title}`}
              onClick={() => setActive(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === active
                  ? "w-5 bg-white"
                  : "w-1.5 bg-white/45 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function WorkShowcase({
  breadcrumbs,
  caseStudies = [],
}: {
  breadcrumbs?: BreadcrumbEntry[];
  caseStudies?: PublishedWorkCaseStudyCard[];
}) {
  const [selectedIndustry, setSelectedIndustry] = useState<WorkIndustry>("All");
  const [selectedServiceSlug, setSelectedServiceSlug] = useState<string>("all");
  const [selectedProvenance, setSelectedProvenance] = useState<string>("all");

  const filteredProjects = useMemo(() => {
    return WORK_PROJECTS.filter((p) => {
      if (selectedIndustry !== "All" && p.industry !== selectedIndustry) {
        return false;
      }
      if (
        selectedServiceSlug !== "all" &&
        !p.services.some((s) => s.slug === selectedServiceSlug)
      ) {
        return false;
      }
      if (selectedProvenance !== "all") {
        const matchesClient =
          selectedProvenance === "CLIENT_PROJECT" &&
          p.engagementType === "Live Client Website";
        const matchesShowcase =
          selectedProvenance === "UI_SHOWCASE" &&
          p.engagementType === "UI & Architecture Showcase";
        if (!matchesClient && !matchesShowcase) return false;
      }
      return true;
    });
  }, [selectedIndustry, selectedServiceSlug, selectedProvenance]);

  const filteredCaseStudies = useMemo(() => {
    return caseStudies.filter((cs) => {
      if (selectedIndustry !== "All" && cs.industry !== selectedIndustry) {
        return false;
      }
      if (
        selectedServiceSlug !== "all" &&
        !cs.relatedServices.includes(selectedServiceSlug)
      ) {
        return false;
      }
      if (
        selectedProvenance !== "all" &&
        cs.provenance !== selectedProvenance
      ) {
        return false;
      }
      return true;
    });
  }, [caseStudies, selectedIndustry, selectedServiceSlug, selectedProvenance]);

  return (
    <div className="bg-bg">
      {/* 1. 3D Animated Work Hero */}
      <section className="relative overflow-hidden bg-footer-bg text-white">
        {/* Subtle ambient 3D depth glow & grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-[10%] h-[480px] w-[480px] rounded-full bg-accent/25 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[5%] h-[360px] w-[360px] rounded-full bg-sky-500/10 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="wrap relative z-10 grid items-center gap-12 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-6">
            {breadcrumbs && breadcrumbs.length > 0 && (
              <Breadcrumbs items={breadcrumbs} tone="dark" className="mb-5" />
            )}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Selected Work · Live Projects
            </div>
            <h1 className="headline mt-5 text-white">
              Real products we&apos;ve built &amp; shipped.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Explore live websites, platforms, and digital systems engineered for growing businesses. Filter by industry below and scroll through each project.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#work-stack"
                className="inline-flex min-h-11 items-center gap-2 rounded-btn bg-accent px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-hover"
              >
                Explore Projects
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <div className="inline-flex items-center gap-2 rounded-btn border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white/80">
                <Layers className="h-4 w-4 text-sky-300" />
                <span>50+ Projects Delivered</span>
              </div>
            </div>
          </div>

          {/* Interactive 3D Rotating Earth Globe */}
          <div className="lg:col-span-6">
            <EarthGlobe3D />
          </div>
        </div>
      </section>

      {/* 2. Industry, Service & Provenance Navigation Bar under the Hero */}
      <div className="sticky top-[72px] z-30 border-b border-border bg-bg/95 backdrop-blur-md">
        <div className="wrap flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {WORK_INDUSTRIES.map((industry) => {
              const isActive = selectedIndustry === industry;
              const count =
                industry === "All"
                  ? WORK_PROJECTS.length
                  : WORK_PROJECTS.filter((p) => p.industry === industry).length;

              return (
                <button
                  key={industry}
                  type="button"
                  onClick={() => setSelectedIndustry(industry)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                    isActive
                      ? "border-accent bg-accent text-white shadow-[0_6px_18px_-6px_rgba(27,103,178,0.55)]"
                      : "border-border bg-bg-soft text-text/80 hover:border-accent/40 hover:bg-bg hover:text-accent"
                  }`}
                >
                  <span>{industry}</span>
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] ${
                      isActive ? "bg-white/20 text-white" : "bg-border/70 text-muted"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <label htmlFor="work-service-filter" className="sr-only">
              Filter by service
            </label>
            <select
              id="work-service-filter"
              value={selectedServiceSlug}
              onChange={(e) => setSelectedServiceSlug(e.target.value)}
              className="h-9 rounded-btn border border-border bg-bg-soft px-2.5 text-xs font-medium text-text focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="all">All Services</option>
              {SERVICES.map((svc) => (
                <option key={svc.slug} value={svc.slug}>
                  {svc.title}
                </option>
              ))}
            </select>
            <label htmlFor="work-provenance-filter" className="sr-only">
              Filter by project type
            </label>
            <select
              id="work-provenance-filter"
              value={selectedProvenance}
              onChange={(e) => setSelectedProvenance(e.target.value)}
              className="h-9 rounded-btn border border-border bg-bg-soft px-2.5 text-xs font-medium text-text focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="all">All Project Types</option>
              <option value="CLIENT_PROJECT">Genuine Client Projects</option>
              <option value="UI_SHOWCASE">UI &amp; Architecture Showcases</option>
              <option value="INTERNAL_PLATFORM">Internal Platforms</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Stacked One-Over-One Project Deck */}
      <section id="work-stack" className="wrap py-16 sm:py-20">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-bg-soft px-5 py-4 text-xs text-muted sm:text-sm">
          <p>
            <strong className="font-semibold text-text">Transparency Note:</strong>{" "}
            Confirmed external client engagements (<span className="font-medium text-emerald-700">Live Client Website</span>) are clearly labeled separately from interactive demonstration builds (<span className="font-medium text-text">UI &amp; Architecture Showcase</span>).
          </p>
        </div>

        {/* Verified Client Case Studies (Rendered in SSR HTML when published in CMS) */}
        {filteredCaseStudies.length > 0 && (
          <div className="mb-14 space-y-6">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                DETAILED CASE STUDIES
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-text sm:text-3xl">
                In-Depth Client Project Breakdowns
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCaseStudies.map((cs) => (
                <article
                  key={cs.id}
                  className="flex flex-col justify-between overflow-hidden rounded-card border border-border bg-bg shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full border-b border-border bg-bg-soft">
                      <Image
                        src={cs.image}
                        alt={cs.imageAlt}
                        fill
                        unoptimized={cs.image.startsWith("https:")}
                        sizes="(max-width: 768px) 100vw, 380px"
                        loading="lazy"
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="space-y-3 p-5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                            cs.provenance === "CLIENT_PROJECT"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-border bg-bg-soft text-ink"
                          }`}
                        >
                          {PROVENANCE_LABELS[cs.provenance]}
                        </span>
                        <span className="font-medium text-accent">{cs.industry}</span>
                      </div>
                      <h3 className="font-heading text-xl font-bold text-text">
                        {cs.title}
                      </h3>
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted">
                        {cs.summary}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-border px-5 py-3.5 text-xs">
                    <Link
                      href={`/portfolio/${encodeURIComponent(cs.slug)}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
                    >
                      View Case Study
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    {cs.clientWebsite && (
                      <a
                        href={cs.clientWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted hover:text-text"
                      >
                        Live Site ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {filteredProjects.length === 0 && filteredCaseStudies.length === 0 ? (
          <div className="rounded-card border border-border bg-bg-soft p-12 text-center">
            <p className="font-heading text-xl font-bold text-text">
              No matching projects found
            </p>
            <p className="mt-2 text-sm text-muted">
              We&apos;re adding live previews and detailed case studies progressively. Reset filters to view all projects and case studies.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-6"
              onClick={() => {
                setSelectedIndustry("All");
                setSelectedServiceSlug("all");
                setSelectedProvenance("all");
              }}
            >
              View All Projects
            </Button>
          </div>
        ) : (
          <div className="space-y-12 pb-8">
            {filteredProjects.map((project, index) => (
              <article
                key={project.id}
                className="sticky rounded-card border border-border bg-bg p-5 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.16)] transition-shadow duration-300 hover:shadow-[0_24px_60px_-20px_rgba(27,103,178,0.22)] sm:p-8"
                style={{
                  top: `calc(142px + ${Math.min(index, 5) * 18}px)`,
                  zIndex: index + 1,
                }}
              >
                <div className="grid items-center gap-8 lg:grid-cols-12">
                  {/* Left: Project details */}
                  <div className="space-y-5 lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold tracking-[0.12em] text-accent">
                        PROJECT {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                        {project.industry}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          project.engagementType === "Live Client Website"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-border bg-bg-soft text-text/80"
                        }`}
                      >
                        {project.engagementType}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-heading text-2xl font-bold text-text sm:text-3xl">
                        {project.title}
                      </h2>
                      <p className="mt-1.5 font-mono text-[11px] text-muted">
                        {project.provenanceNote}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                        {project.summary}
                      </p>
                    </div>

                    <ul className="space-y-2">
                      {project.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 text-sm font-medium text-text/90"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border bg-bg-soft px-3 py-1 text-xs font-medium text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {project.services.length > 0 && (
                      <div className="border-t border-border pt-4">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                          Related WebSpark360 Services
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {project.services.map((svc) => (
                            <Link
                              key={`${project.id}-${svc.slug}`}
                              href={`/services/${svc.slug}`}
                              className="inline-flex min-h-9 items-center gap-1 rounded-full border border-accent/25 bg-accent/5 px-3 py-1 text-xs font-semibold text-accent transition-colors hover:border-accent hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                              {svc.label}
                              <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${
                          project.engagementType === "Live Client Website"
                            ? "Visit Live Website"
                            : "View Live Showcase"
                        } for ${project.title}`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-btn bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
                      >
                        {project.engagementType === "Live Client Website"
                          ? "Visit Live Website"
                          : "View Live Showcase"}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                      <Link
                        href={
                          project.services[0]
                            ? `/contact?service=${encodeURIComponent(project.services[0].serviceTitle)}`
                            : "/contact"
                        }
                        className="inline-flex min-h-11 items-center rounded-btn border border-border bg-bg px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-accent/40 hover:text-accent"
                      >
                        Build Similar
                      </Link>
                    </div>
                  </div>

                  {/* Right: Website screenshot in sleek browser frame */}
                  <div className="lg:col-span-7">
                    <ProjectImageSlider project={project} eager={index === 0} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {/* Verified Internal Systems Proof */}
        <div className="mt-12 rounded-card border border-border bg-bg p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                IN-HOUSE PRODUCTION PLATFORM
              </p>
              <h2 className="font-heading text-xl font-bold text-text sm:text-2xl">
                WebSpark360 Client Portal, Quotation Engine &amp; Field Sales CRM
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Beyond external storefronts and websites, our own platform runs a live Next.js, PostgreSQL &amp; Prisma architecture with role-based logins (`Admin`, `Salesperson`, `Client`), automated PDF quotations, Razorpay milestone invoicing, and transactional email tracking.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/services/custom-software"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-btn border border-border bg-bg-soft px-4 text-xs font-semibold text-text hover:border-accent hover:text-accent"
              >
                Custom Software &amp; Portals →
              </Link>
              <Link
                href="/services/crm-chatbots"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-btn border border-border bg-bg-soft px-4 text-xs font-semibold text-text hover:border-accent hover:text-accent"
              >
                Custom CRM Architecture →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-bg-soft p-6">
          <div>
            <p className="font-heading text-lg font-bold text-text">
              Explore services &amp; transparent INR pricing
            </p>
            <p className="mt-1 text-sm text-muted">
              Every project is custom-built and documented with clear milestones and code ownership.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/services"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-btn border border-border bg-bg px-4 text-sm font-semibold text-text hover:border-accent hover:text-accent"
            >
              Explore All 9 Services
            </Link>
            <Link
              href="/pricing"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-btn bg-footer-bg px-4 text-sm font-semibold text-white hover:bg-footer-bg/90"
            >
              Compare Plans &amp; Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
