"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Copy,
  Eye,
  ImagePlus,
  Plus,
  Save,
  Send,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  duplicateCaseStudyAction,
  saveCaseStudyAction,
} from "@/actions/case-studies";
import { ArticleContent } from "@/components/blog/ArticleContent";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { Input, Select, Textarea } from "@/components/ui/input";
import { REPO_MEDIA_CATALOG } from "@/config/blog";
import { SERVICES } from "@/config/services";
import { WORK_INDUSTRIES } from "@/config/work";
import { parseMarkdownArticle } from "@/lib/blog-markdown";
import { slugifyText } from "@/lib/blog-workflow";
import {
  CASE_STUDY_PROVENANCES,
  PROVENANCE_LABELS,
  evaluateCaseStudySeoWarnings,
  type CaseStudyBeforeAfterItem,
  type CaseStudyProvenanceValue,
  type CaseStudyScreenshotItem,
  type CaseStudyStatusValue,
} from "@/lib/case-study-workflow";
import { canonicalUrl } from "@/lib/site";

export interface EditorCaseStudyInitial {
  id?: string;
  title: string;
  slug: string;
  client: string;
  clientWebsite: string;
  industry: string;
  projectType: string;
  provenance: CaseStudyProvenanceValue;
  summary: string;
  requirements: string;
  challenges: string;
  solution: string;
  approach: string;
  implementedFeatures: string[];
  techStack: string[];
  projectDuration: string;
  completedAt: string;
  featuredImage: string;
  featuredImageAlt: string;
  featuredImageCaption: string;
  screenshots: CaseStudyScreenshotItem[];
  beforeAfter: CaseStudyBeforeAfterItem[];
  results: string;
  verifiedOutcomes: string[];
  serviceId: string;
  testimonialId: string;
  relatedServices: string[];
  relatedPostIds: string[];
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  noindex: boolean;
  clientPermissionApproved: boolean;
  disclosureNote: string;
  status: CaseStudyStatusValue;
  isFeatured: boolean;
  sortOrder: number;
}

type EditorTab = "story" | "media" | "links" | "seo";

export function CaseStudyEditor({
  initialData,
  isNewTemplate = false,
  services,
  approvedTestimonials,
  mediaAssets,
  publishedPosts,
  canPublish,
}: {
  initialData: EditorCaseStudyInitial | null;
  isNewTemplate?: boolean;
  services: Array<{ id: string; title: string; slug: string }>;
  approvedTestimonials: Array<{
    id: string;
    name: string;
    role: string;
    company: string;
  }>;
  mediaAssets: Array<{ id: string; url: string; altText: string; caption: string | null }>;
  publishedPosts: Array<{ id: string; title: string; slug: string }>;
  canPublish: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const mediaDialogRef = useRef<HTMLDialogElement>(null);
  const mediaDialogTitleId = useId();

  const [caseStudyId, setCaseStudyId] = useState(initialData?.id || "");
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [client, setClient] = useState(initialData?.client || "");
  const [clientWebsite, setClientWebsite] = useState(
    initialData?.clientWebsite || "",
  );
  const [industry, setIndustry] = useState(initialData?.industry || "");
  const [projectType, setProjectType] = useState(initialData?.projectType || "");
  const [provenance, setProvenance] = useState<CaseStudyProvenanceValue>(
    initialData?.provenance || "CLIENT_PROJECT",
  );
  const [summary, setSummary] = useState(initialData?.summary || "");
  const [requirements, setRequirements] = useState(initialData?.requirements || "");
  const [challenges, setChallenges] = useState(initialData?.challenges || "");
  const [solution, setSolution] = useState(initialData?.solution || "");
  const [approach, setApproach] = useState(initialData?.approach || "");
  const [featuresText, setFeaturesText] = useState(
    initialData?.implementedFeatures.join("\n") || "",
  );
  const [techStackText, setTechStackText] = useState(
    initialData?.techStack.join(", ") || "",
  );
  const [outcomesText, setOutcomesText] = useState(
    initialData?.verifiedOutcomes.join("\n") || initialData?.results || "",
  );
  const [projectDuration, setProjectDuration] = useState(
    initialData?.projectDuration || "",
  );
  const [completedAt, setCompletedAt] = useState(
    initialData?.completedAt ? initialData.completedAt.slice(0, 10) : "",
  );

  const [featuredImage, setFeaturedImage] = useState(
    initialData?.featuredImage || "",
  );
  const [featuredImageAlt, setFeaturedImageAlt] = useState(
    initialData?.featuredImageAlt || "",
  );
  const [featuredImageCaption, setFeaturedImageCaption] = useState(
    initialData?.featuredImageCaption || "",
  );
  const [screenshots, setScreenshots] = useState<CaseStudyScreenshotItem[]>(
    initialData?.screenshots || [],
  );
  const [beforeAfter, setBeforeAfter] = useState<CaseStudyBeforeAfterItem[]>(
    initialData?.beforeAfter || [],
  );

  const [serviceId, setServiceId] = useState(initialData?.serviceId || "");
  const [testimonialId, setTestimonialId] = useState(
    initialData?.testimonialId || "",
  );
  const [relatedServices, setRelatedServices] = useState<string[]>(
    initialData?.relatedServices || [],
  );
  const [relatedPostIds, setRelatedPostIds] = useState<string[]>(
    initialData?.relatedPostIds || [],
  );

  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    initialData?.seoDescription || "",
  );
  const [ogImage, setOgImage] = useState(initialData?.ogImage || "");
  const [noindex, setNoindex] = useState(initialData?.noindex ?? false);
  const [clientPermissionApproved, setClientPermissionApproved] = useState(
    initialData?.clientPermissionApproved ?? false,
  );
  const [disclosureNote, setDisclosureNote] = useState(
    initialData?.disclosureNote || "",
  );
  const [status, setStatus] = useState<CaseStudyStatusValue>(
    initialData?.status || "DRAFT",
  );
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(initialData?.sortOrder ?? 0);

  const [activeTab, setActiveTab] = useState<EditorTab>("story");
  const [previewStory, setPreviewStory] = useState(false);
  const [dirty, setDirty] = useState(isNewTemplate);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [mediaTarget, setMediaTarget] = useState<"featured" | "og" | "screenshot">(
    "featured",
  );

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const lockedForContributor =
    !canPublish && Boolean(caseStudyId && initialData?.status !== "DRAFT");

  const warnings = useMemo(
    () =>
      evaluateCaseStudySeoWarnings({
        title,
        provenance,
        clientPermissionApproved,
        summary,
        requirements,
        challenges,
        solution,
        approach,
        results: outcomesText,
        disclosureNote,
        featuredImage,
        featuredImageAlt,
        seoTitle,
        seoDescription,
        relatedServices,
        screenshots,
      }),
    [
      title,
      provenance,
      clientPermissionApproved,
      summary,
      requirements,
      challenges,
      solution,
      approach,
      outcomesText,
      disclosureNote,
      featuredImage,
      featuredImageAlt,
      seoTitle,
      seoDescription,
      relatedServices,
      screenshots,
    ],
  );

  const mediaChoices = useMemo(() => {
    const seen = new Set<string>();
    const out: Array<{ url: string; altText: string; caption: string }> = [];
    for (const m of mediaAssets) {
      if (seen.has(m.url)) continue;
      seen.add(m.url);
      out.push({ url: m.url, altText: m.altText, caption: m.caption || "" });
    }
    for (const m of REPO_MEDIA_CATALOG) {
      if (seen.has(m.url)) continue;
      seen.add(m.url);
      out.push({ ...m });
    }
    return out;
  }, [mediaAssets]);

  function handleSelectMedia(item: { url: string; altText: string; caption: string }) {
    if (mediaTarget === "featured") {
      setFeaturedImage(item.url);
      if (!featuredImageAlt.trim()) setFeaturedImageAlt(item.altText);
      if (!featuredImageCaption.trim() && item.caption) {
        setFeaturedImageCaption(item.caption);
      }
    } else if (mediaTarget === "og") {
      setOgImage(item.url);
    } else {
      setScreenshots((prev) => [
        ...prev,
        {
          url: item.url,
          altText: item.altText,
          caption: item.caption || null,
          sortOrder: prev.length,
          permissionConfirmed: false,
        },
      ]);
    }
    setDirty(true);
    mediaDialogRef.current?.close();
  }

  function moveScreenshot(idx: number, dir: -1 | 1) {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= screenshots.length) return;
    const copy = [...screenshots];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setScreenshots(copy.map((s, i) => ({ ...s, sortOrder: i })));
    setDirty(true);
  }

  function save(targetStatus?: CaseStudyStatusValue) {
    setErrorMsg("");
    const nextStatus = targetStatus ?? status;
    const features = featuresText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const techStack = techStackText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const outcomes = outcomesText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    startTransition(async () => {
      const res = await saveCaseStudyAction({
        id: caseStudyId || undefined,
        title,
        slug,
        client,
        clientWebsite,
        industry,
        projectType,
        provenance,
        summary,
        requirements,
        challenges,
        solution,
        approach,
        implementedFeatures: features,
        techStack,
        projectDuration,
        completedAt: completedAt ? new Date(`${completedAt}T00:00:00.000Z`).toISOString() : "",
        featuredImage,
        featuredImageAlt,
        featuredImageCaption,
        screenshots: screenshots.map((s, i) => ({ ...s, sortOrder: i })),
        beforeAfter,
        results: outcomes.join("\n"),
        verifiedOutcomes: outcomes,
        serviceId,
        testimonialId,
        relatedServices,
        relatedPostIds,
        seoTitle,
        seoDescription,
        ogImage,
        noindex,
        clientPermissionApproved,
        disclosureNote,
        status: nextStatus,
        isFeatured,
        sortOrder,
      });

      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }

      setDirty(false);
      setStatus(nextStatus);
      setToastMsg(
        nextStatus === "PUBLISHED"
          ? "Case study published cleanly!"
          : "Case study draft saved safely.",
      );
      if (!caseStudyId && res?.id) {
        setCaseStudyId(res.id);
        router.replace(`/admin/portfolio/${res.id}/edit`);
      } else {
        router.refresh();
      }
    });
  }

  function handleDuplicate() {
    if (!caseStudyId) return;
    startTransition(async () => {
      const res = await duplicateCaseStudyAction(caseStudyId);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      if (res?.id) router.push(`/admin/portfolio/${res.id}/edit`);
    });
  }

  const effectiveSeoTitle =
    (seoTitle.trim() || title.trim() || "Untitled Case Study") + " | WebSpark360";
  const effectiveSeoDesc =
    seoDescription.trim() || summary.trim() || "Add a factual project summary.";

  return (
    <div className="space-y-5">
      {/* Sticky Header Bar */}
      <div className="flex flex-col gap-3 rounded-card border border-border bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/portfolio"
            className="inline-flex h-9 items-center gap-1.5 rounded-btn border border-border px-3 text-xs font-medium text-ink hover:border-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Case Studies
          </Link>
          <div>
            <h1 className="font-heading text-lg font-bold text-ink sm:text-xl">
              {caseStudyId ? "Edit Case Study" : "Create Case Study"}
            </h1>
            <p className="text-xs text-muted">
              {PROVENANCE_LABELS[provenance]} · Status:{" "}
              <strong className="text-ink">{status}</strong> ·{" "}
              <span className={dirty ? "font-semibold text-amber-700" : "text-emerald-700"}>
                {dirty ? "Unsaved changes" : "Saved"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {caseStudyId && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={handleDuplicate}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Duplicate
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/portfolio/preview/${caseStudyId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Preview Draft
                </Link>
              </Button>
            </>
          )}
          {caseStudyId && status === "PUBLISHED" && slug && (
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/portfolio/${encodeURIComponent(slug)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Live Page
              </Link>
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={pending || lockedForContributor}
            onClick={() => save("DRAFT")}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Draft
          </Button>
          {canPublish && (
            <Button
              type="button"
              size="sm"
              disabled={pending}
              onClick={() => save("PUBLISHED")}
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Publish Case Study
            </Button>
          )}
        </div>
      </div>

      {isNewTemplate && (
        <div className="rounded-card border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-950">
          <strong>RRR Engineering Private Limited Draft Outline Loaded:</strong>{" "}
          Pre-filled with verified public facts only (<code className="font-mono">https://rrrengineeringpvtltd.com</code>, Website Development). Confirm client requirements, challenges, verified outcomes, and check{" "}
          <strong>Client Permission Approved</strong> before publishing.
        </div>
      )}

      {!canPublish && (
        <div className="rounded-card border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950">
          {lockedForContributor
            ? `This record is currently ${initialData?.status}. Only administrators can modify or publish non-draft case studies.`
            : "Contributor mode: you can save drafts for admin & client disclosure review. Publishing requires ADMIN approval."}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-btn border border-danger/40 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
        >
          {errorMsg}
        </div>
      )}

      {/* Client Identity, Provenance & Permission Box */}
      <section className="grid gap-4 rounded-card border border-border bg-white p-5 shadow-xs lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <Input
            label="Case Study Title *"
            value={title}
            placeholder="RRR Engineering Private Limited — Corporate Website Development"
            onChange={(e) => {
              const v = e.target.value;
              setTitle(v);
              setDirty(true);
              if (!slugTouched) setSlug(slugifyText(v));
            }}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Client Company / Project Name *"
              value={client}
              placeholder="RRR Engineering Private Limited"
              onChange={(e) => {
                setClient(e.target.value);
                setDirty(true);
              }}
            />
            <Input
              label="Client Website (HTTPS)"
              value={clientWebsite}
              placeholder="https://rrrengineeringpvtltd.com"
              onChange={(e) => {
                setClientWebsite(e.target.value);
                setDirty(true);
              }}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Input
                label="Industry"
                list="ws-industries-list"
                value={industry}
                placeholder="Engineering & Industrial"
                onChange={(e) => {
                  setIndustry(e.target.value);
                  setDirty(true);
                }}
              />
              <datalist id="ws-industries-list">
                {WORK_INDUSTRIES.filter((x) => x !== "All").map((ind) => (
                  <option key={ind} value={ind} />
                ))}
              </datalist>
            </div>
            <Input
              label="Project Type"
              value={projectType}
              placeholder="Corporate Business Website"
              onChange={(e) => {
                setProjectType(e.target.value);
                setDirty(true);
              }}
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <Input
            label="Canonical Slug (/portfolio/...)"
            value={slug}
            placeholder="rrr-engineering-corporate-website"
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugifyText(e.target.value));
              setDirty(true);
            }}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Project Provenance *"
              value={provenance}
              onChange={(e) => {
                setProvenance(e.target.value as CaseStudyProvenanceValue);
                setDirty(true);
              }}
            >
              {CASE_STUDY_PROVENANCES.map((p) => (
                <option key={p} value={p}>
                  {PROVENANCE_LABELS[p]}
                </option>
              ))}
            </Select>
            <Select
              label="Publication Status"
              value={status}
              disabled={!canPublish}
              onChange={(e) => {
                setStatus(e.target.value as CaseStudyStatusValue);
                setDirty(true);
              }}
            >
              <option value="DRAFT">Draft (Private)</option>
              {canPublish && (
                <>
                  <option value="PUBLISHED">Published (Live)</option>
                  <option value="ARCHIVED">Archived</option>
                </>
              )}
            </Select>
          </div>

          <div className="rounded-btn border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5">
            <label className="flex items-start gap-2.5 text-sm font-semibold text-ink">
              <input
                type="checkbox"
                checked={clientPermissionApproved}
                disabled={!canPublish}
                onChange={(e) => {
                  setClientPermissionApproved(e.target.checked);
                  setDirty(true);
                }}
                className="mt-1 h-4 w-4 accent-accent"
              />
              <span>
                Client public disclosure permission confirmed{" "}
                <span className="block text-xs font-normal text-muted">
                  Mandatory before publishing Genuine Client Projects.
                </span>
              </span>
            </label>
            <Input
              label="Public Disclosure Note (optional)"
              value={disclosureNote}
              placeholder="Published with written client permission; internal pricing omitted"
              onChange={(e) => {
                setDisclosureNote(e.target.value);
                setDirty(true);
              }}
            />
          </div>
        </div>
      </section>

      {/* Sub-Tabs */}
      <section className="rounded-card border border-border bg-white shadow-xs">
        <div
          role="tablist"
          className="flex flex-wrap gap-1 border-b border-border bg-bg-soft p-2"
        >
          {(
            [
              { id: "story", label: "Requirements, Solution, Stack & Outcomes" },
              {
                id: "media",
                label: `Gallery & Before/After (${screenshots.length + beforeAfter.length})`,
              },
              { id: "links", label: "Services, Testimonials & Blog Links" },
              { id: "seo", label: `SEO & Checks (${warnings.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`cursor-pointer rounded-btn px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === t.id
                  ? "bg-accent text-white"
                  : "text-muted hover:bg-white hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === "story" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted">
                  All narrative sections support XSS-sanitized Markdown (`##`, lists, bold, links). Never fabricate unverified metrics, timelines, or results.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewStory((v) => !v)}
                >
                  {previewStory ? "Back to Edit" : "Preview Sanitized Markdown"}
                </Button>
              </div>

              {previewStory ? (
                <div className="space-y-6 rounded-card border border-border bg-bg-soft p-6">
                  {[
                    ["Client Requirements", requirements],
                    ["Business Challenges", challenges],
                    ["Proposed Solution", solution],
                    ["Development Approach", approach],
                  ].map(([heading, md]) =>
                    md.trim() ? (
                      <div key={heading}>
                        <h3 className="mb-2 font-heading text-lg font-bold text-ink">
                          {heading}
                        </h3>
                        <ArticleContent blocks={parseMarkdownArticle(md).blocks} />
                      </div>
                    ) : null,
                  )}
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="lg:col-span-2">
                    <Textarea
                      label="Executive Summary (shown on hero & cards) *"
                      value={summary}
                      className="min-h-[86px]"
                      onChange={(e) => {
                        setSummary(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                  <Textarea
                    label="Client Requirements (Markdown)"
                    value={requirements}
                    className="min-h-[140px] font-mono text-xs"
                    onChange={(e) => {
                      setRequirements(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <Textarea
                    label="Business Challenges (Markdown)"
                    value={challenges}
                    className="min-h-[140px] font-mono text-xs"
                    onChange={(e) => {
                      setChallenges(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <Textarea
                    label="Our Solution (Markdown)"
                    value={solution}
                    className="min-h-[140px] font-mono text-xs"
                    onChange={(e) => {
                      setSolution(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <Textarea
                    label="Development Approach & Process (Markdown)"
                    value={approach}
                    className="min-h-[140px] font-mono text-xs"
                    onChange={(e) => {
                      setApproach(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <Textarea
                    label="Implemented Features (one per line)"
                    value={featuresText}
                    className="min-h-[110px]"
                    onChange={(e) => {
                      setFeaturesText(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <Textarea
                    label="Verified Project Outcomes (one factual point per line)"
                    value={outcomesText}
                    placeholder="Only list verified facts confirmed by the client"
                    className="min-h-[110px]"
                    onChange={(e) => {
                      setOutcomesText(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <Input
                    label="Technology Stack (comma-separated)"
                    value={techStackText}
                    placeholder="Next.js, React, TypeScript, Tailwind CSS"
                    onChange={(e) => {
                      setTechStackText(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Project Duration (optional factual entry)"
                      value={projectDuration}
                      placeholder="Leave blank if unconfirmed"
                      onChange={(e) => {
                        setProjectDuration(e.target.value);
                        setDirty(true);
                      }}
                    />
                    <Input
                      type="date"
                      label="Completion Date (optional)"
                      value={completedAt}
                      onChange={(e) => {
                        setCompletedAt(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "media" && (
            <div className="space-y-6">
              <div className="rounded-card border border-border bg-bg-soft p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink">Featured Hero Screenshot</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMediaTarget("featured");
                      mediaDialogRef.current?.showModal();
                    }}
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    Choose from Media Library
                  </Button>
                </div>
                <Input
                  label="Featured Image Path or HTTPS URL"
                  value={featuredImage}
                  onChange={(e) => {
                    setFeaturedImage(e.target.value);
                    setDirty(true);
                  }}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Featured Alt Text (required)"
                    value={featuredImageAlt}
                    onChange={(e) => {
                      setFeaturedImageAlt(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <Input
                    label="Featured Caption (optional)"
                    value={featuredImageCaption}
                    onChange={(e) => {
                      setFeaturedImageCaption(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>
              </div>

              {/* Screenshot Gallery */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-ink">
                    Screenshot Gallery ({screenshots.length})
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMediaTarget("screenshot");
                      mediaDialogRef.current?.showModal();
                    }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Screenshot
                  </Button>
                </div>

                {screenshots.map((shot, idx) => (
                  <div
                    key={`${shot.url}-${idx}`}
                    className="grid gap-3 rounded-card border border-border bg-white p-4 md:grid-cols-12 md:items-center"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden rounded border border-border bg-bg-soft md:col-span-3">
                      <Image
                        src={shot.url}
                        alt={shot.altText}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-7">
                      <Input
                        label="Alt Text *"
                        value={shot.altText}
                        onChange={(e) => {
                          const next = [...screenshots];
                          next[idx] = { ...shot, altText: e.target.value };
                          setScreenshots(next);
                          setDirty(true);
                        }}
                      />
                      <Input
                        label="Caption (optional)"
                        value={shot.caption || ""}
                        onChange={(e) => {
                          const next = [...screenshots];
                          next[idx] = { ...shot, caption: e.target.value || null };
                          setScreenshots(next);
                          setDirty(true);
                        }}
                      />
                      <label className="flex items-center gap-2 text-xs text-ink">
                        <input
                          type="checkbox"
                          checked={shot.permissionConfirmed}
                          onChange={(e) => {
                            const next = [...screenshots];
                            next[idx] = {
                              ...shot,
                              permissionConfirmed: e.target.checked,
                            };
                            setScreenshots(next);
                            setDirty(true);
                          }}
                          className="h-3.5 w-3.5 accent-accent"
                        />
                        Owner permission confirmed for this asset
                      </label>
                    </div>
                    <div className="flex justify-end gap-1 md:col-span-2">
                      <button
                        type="button"
                        onClick={() => moveScreenshot(idx, -1)}
                        disabled={idx === 0}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border disabled:opacity-40"
                        aria-label="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveScreenshot(idx, 1)}
                        disabled={idx === screenshots.length - 1}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border disabled:opacity-40"
                        aria-label="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScreenshots(screenshots.filter((_, i) => i !== idx));
                          setDirty(true);
                        }}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border text-danger"
                        aria-label="Remove screenshot"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Before & After Section */}
              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-ink">
                      Before &amp; After Evidence (optional — only add verified comparisons)
                    </h3>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBeforeAfter((prev) => [
                        ...prev,
                        {
                          label: "Homepage Redesign",
                          beforeImage: null,
                          beforeAlt: null,
                          afterImage: null,
                          afterAlt: null,
                          caption: null,
                        },
                      ]);
                      setDirty(true);
                    }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Comparison
                  </Button>
                </div>

                {beforeAfter.map((ba, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 rounded-card border border-border bg-bg-soft p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Input
                        label="Comparison Label *"
                        value={ba.label}
                        onChange={(e) => {
                          const next = [...beforeAfter];
                          next[idx] = { ...ba, label: e.target.value };
                          setBeforeAfter(next);
                          setDirty(true);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setBeforeAfter(beforeAfter.filter((_, i) => i !== idx));
                          setDirty(true);
                        }}
                        className="mt-6 inline-flex h-9 items-center rounded-btn border border-border bg-white px-2.5 text-xs text-danger"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Before Image URL"
                        value={ba.beforeImage || ""}
                        onChange={(e) => {
                          const next = [...beforeAfter];
                          next[idx] = {
                            ...ba,
                            beforeImage: e.target.value || null,
                          };
                          setBeforeAfter(next);
                          setDirty(true);
                        }}
                      />
                      <Input
                        label="After Image URL"
                        value={ba.afterImage || ""}
                        onChange={(e) => {
                          const next = [...beforeAfter];
                          next[idx] = { ...ba, afterImage: e.target.value || null };
                          setBeforeAfter(next);
                          setDirty(true);
                        }}
                      />
                    </div>
                    <Input
                      label="Factual Caption"
                      value={ba.caption || ""}
                      onChange={(e) => {
                        const next = [...beforeAfter];
                        next[idx] = { ...ba, caption: e.target.value || null };
                        setBeforeAfter(next);
                        setDirty(true);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "links" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <Select
                  label="Primary Service Record"
                  value={serviceId}
                  onChange={(e) => {
                    setServiceId(e.target.value);
                    setDirty(true);
                  }}
                >
                  <option value="">None linked</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>

                <div>
                  <p className="mb-2 text-sm font-semibold text-ink">
                    Related Services (conversion links)
                  </p>
                  <div className="space-y-2">
                    {SERVICES.map((svc) => (
                      <label
                        key={svc.slug}
                        className="flex cursor-pointer items-center gap-2.5 rounded-btn border border-border px-3 py-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={relatedServices.includes(svc.slug)}
                          onChange={() => {
                            setRelatedServices((prev) =>
                              prev.includes(svc.slug)
                                ? prev.filter((s) => s !== svc.slug)
                                : [...prev, svc.slug],
                            );
                            setDirty(true);
                          }}
                          className="h-4 w-4 accent-accent"
                        />
                        <span>{svc.title}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Select
                    label="Approved Client Testimonial (active testimonials only)"
                    value={testimonialId}
                    onChange={(e) => {
                      setTestimonialId(e.target.value);
                      setDirty(true);
                    }}
                  >
                    <option value="">No testimonial attached (section hidden)</option>
                    {approvedTestimonials.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} — {t.role}, {t.company}
                      </option>
                    ))}
                  </Select>
                  {approvedTestimonials.length === 0 && (
                    <p className="text-xs text-muted">
                      No approved active testimonials exist yet (`isActive: true`). Section automatically stays hidden on public pages.
                    </p>
                  )}
                </div>

                <div>
                  <p className="mb-2 text-sm font-semibold text-ink">
                    Related Published Blog Articles (max 6)
                  </p>
                  {publishedPosts.length === 0 ? (
                    <p className="text-xs text-muted">
                      No published blog posts yet. Once blog guides are published, link them here cleanly.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {publishedPosts.map((p) => (
                        <label
                          key={p.id}
                          className="flex cursor-pointer items-center gap-2 rounded-btn border border-border px-3 py-2 text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={relatedPostIds.includes(p.id)}
                            onChange={() => {
                              setRelatedPostIds((prev) =>
                                prev.includes(p.id)
                                  ? prev.filter((id) => id !== p.id)
                                  : [...prev, p.id].slice(0, 6),
                              );
                              setDirty(true);
                            }}
                            className="h-4 w-4 accent-accent"
                          />
                          <span className="line-clamp-1">{p.title}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => {
                        setIsFeatured(e.target.checked);
                        setDirty(true);
                      }}
                      className="h-4 w-4 accent-accent"
                    />
                    Featured case study
                  </label>
                  <Input
                    type="number"
                    label="Sort Order"
                    value={String(sortOrder)}
                    onChange={(e) => {
                      setSortOrder(Number(e.target.value) || 0);
                      setDirty(true);
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "seo" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <Input
                  label={`SEO Title (${seoTitle.trim().length}/60 recommended chars)`}
                  value={seoTitle}
                  onChange={(e) => {
                    setSeoTitle(e.target.value);
                    setDirty(true);
                  }}
                />
                <Textarea
                  label={`Meta Description (${seoDescription.trim().length}/160 recommended chars)`}
                  value={seoDescription}
                  className="min-h-[84px]"
                  onChange={(e) => {
                    setSeoDescription(e.target.value);
                    setDirty(true);
                  }}
                />
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Input
                      label="Open Graph Social Image Override"
                      value={ogImage}
                      placeholder="Defaults to Featured Image or /opengraph-image"
                      onChange={(e) => {
                        setOgImage(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMediaTarget("og");
                      mediaDialogRef.current?.showModal();
                    }}
                  >
                    Pick OG
                  </Button>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={noindex}
                    onChange={(e) => {
                      setNoindex(e.target.checked);
                      setDirty(true);
                    }}
                    className="h-4 w-4 accent-accent"
                  />
                  Mark <code className="font-mono text-xs">noindex</code> (excluded from sitemap &amp; IndexNow)
                </label>
              </div>

              <div className="space-y-4 lg:col-span-6">
                <div className="rounded-card border border-border bg-bg-soft p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                    Search Snippet Preview
                  </p>
                  <div className="rounded-btn border border-border bg-white p-4">
                    <p className="truncate text-xs text-muted">
                      {canonicalUrl(`/portfolio/${slug || "case-study-slug"}`)}
                    </p>
                    <p className="mt-1 truncate text-base font-medium text-[#1a0dab]">
                      {effectiveSeoTitle}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#4d5156]">
                      {effectiveSeoDesc}
                    </p>
                  </div>
                </div>

                <div className="rounded-card border border-border bg-white p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink">
                    Case Study Readiness &amp; SEO Checklist
                  </p>
                  {warnings.length === 0 ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      All disclosure, screenshot alt-text, service linking, and SEO metadata checks look ready!
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {warnings.map((w) => (
                        <li
                          key={w.code}
                          className={`flex items-start gap-2 rounded border px-3 py-2 text-xs ${
                            w.severity === "warning"
                              ? "border-amber-200 bg-amber-50 text-amber-900"
                              : "border-sky-200 bg-sky-50 text-sky-900"
                          }`}
                        >
                          {w.severity === "warning" ? (
                            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{w.message}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <dialog
        ref={mediaDialogRef}
        aria-labelledby={mediaDialogTitleId}
        className="m-auto w-11/12 max-w-3xl rounded-card border border-border bg-white p-6 text-ink shadow-xl backdrop:bg-ink/50"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 id={mediaDialogTitleId} className="font-heading text-lg font-bold">
            Select Image from Media Library
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => mediaDialogRef.current?.close()}
          >
            Close
          </Button>
        </div>
        <div className="mt-4 grid max-h-[60vh] gap-4 overflow-y-auto sm:grid-cols-2 md:grid-cols-3">
          {mediaChoices.map((item) => (
            <button
              key={item.url}
              type="button"
              onClick={() => handleSelectMedia(item)}
              className="group cursor-pointer overflow-hidden rounded-card border border-border bg-bg-soft text-left hover:border-accent"
            >
              <div className="relative aspect-[16/10] w-full bg-white">
                <Image
                  src={item.url}
                  alt={item.altText}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="p-2.5">
                <p className="line-clamp-1 text-xs font-semibold text-ink">
                  {item.caption || item.altText}
                </p>
                <p className="mt-0.5 truncate font-mono text-[10px] text-muted">
                  {item.url}
                </p>
              </div>
            </button>
          ))}
        </div>
      </dialog>

      {toastMsg && <Toast message={toastMsg} dismiss={() => setToastMsg("")} />}
    </div>
  );
}
