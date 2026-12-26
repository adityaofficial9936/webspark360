"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  Archive,
  Briefcase,
  CheckCircle2,
  Copy,
  Eye,
  FileEdit,
  FilePlus2,
  Globe,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  deleteCaseStudyAction,
  duplicateCaseStudyAction,
  transitionCaseStudyStatusAction,
} from "@/actions/case-studies";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { StatCard } from "@/components/admin/StatCard";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/input";
import { formatIstTimestamp } from "@/lib/blog-workflow";
import {
  PROVENANCE_LABELS,
  type CaseStudyProvenanceValue,
  type CaseStudyStatusValue,
} from "@/lib/case-study-workflow";
import { SERVICES } from "@/config/services";

export interface AdminCaseStudyRow {
  id: string;
  title: string;
  slug: string;
  client: string;
  clientWebsite: string | null;
  industry: string | null;
  provenance: CaseStudyProvenanceValue;
  status: CaseStudyStatusValue;
  clientPermissionApproved: boolean;
  noindex: boolean;
  isFeatured: boolean;
  viewCount: number;
  ctaClickCount: number;
  liveSiteClickCount: number;
  relatedServices: string[];
  updatedAt: string;
}

const STATUS_BADGE: Record<CaseStudyStatusValue, { label: string; cls: string }> = {
  PUBLISHED: {
    label: "Published",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  DRAFT: {
    label: "Draft",
    cls: "border-slate-200 bg-slate-100 text-slate-700",
  },
  ARCHIVED: {
    label: "Archived",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
  },
};

export function CaseStudiesDashboard({
  stats,
  items,
  filters,
  industries,
  canDelete,
  canPublish,
}: {
  stats: {
    total: number;
    published: number;
    drafts: number;
    archived: number;
    approvedCount: number;
    schemaReady: boolean;
  };
  items: AdminCaseStudyRow[];
  filters: {
    q: string;
    status: string;
    provenance: string;
    industry: string;
    serviceSlug: string;
  };
  industries: string[];
  canDelete: boolean;
  canPublish: boolean;
}) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(filters.q);
  const [statusFilter, setStatusFilter] = useState(filters.status);
  const [provenanceFilter, setProvenanceFilter] = useState(filters.provenance);
  const [industryFilter, setIndustryFilter] = useState(filters.industry);
  const [serviceFilter, setServiceFilter] = useState(filters.serviceSlug);
  const [pending, startTransition] = useTransition();
  const [toastMsg, setToastMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminCaseStudyRow | null>(null);

  const hasFilters = useMemo(
    () =>
      Boolean(
        filters.q ||
          filters.status ||
          filters.provenance ||
          filters.industry ||
          filters.serviceSlug,
      ),
    [filters],
  );

  function pushFilters(override?: Partial<typeof filters>) {
    const q = override?.q !== undefined ? override.q : searchText;
    const status = override?.status !== undefined ? override.status : statusFilter;
    const provenance =
      override?.provenance !== undefined ? override.provenance : provenanceFilter;
    const industry =
      override?.industry !== undefined ? override.industry : industryFilter;
    const serviceSlug =
      override?.serviceSlug !== undefined ? override.serviceSlug : serviceFilter;

    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (status) sp.set("status", status);
    if (provenance) sp.set("provenance", provenance);
    if (industry) sp.set("industry", industry);
    if (serviceSlug) sp.set("serviceSlug", serviceSlug);

    const qs = sp.toString();
    router.push(qs ? `/admin/portfolio?${qs}` : "/admin/portfolio");
  }

  function handleTransition(id: string, nextStatus: CaseStudyStatusValue) {
    setErrorMsg("");
    startTransition(async () => {
      const res = await transitionCaseStudyStatusAction(id, nextStatus);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg(`Case study marked as ${nextStatus.toLowerCase()}.`);
      router.refresh();
    });
  }

  function handleDuplicate(id: string) {
    setErrorMsg("");
    startTransition(async () => {
      const res = await duplicateCaseStudyAction(id);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Created draft duplicate.");
      if (res?.id) {
        router.push(`/admin/portfolio/${res.id}/edit`);
      } else {
        router.refresh();
      }
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setErrorMsg("");
    startTransition(async () => {
      const res = await deleteCaseStudyAction(id);
      setDeleteTarget(null);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Case study deleted permanently.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {!stats.schemaReady && (
        <div
          role="alert"
          className="rounded-card border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <p className="font-semibold">
            Database migration pending for extended Case Study fields
          </p>
          <p className="mt-1 text-xs leading-relaxed">
            Once reviewed and approved, apply{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
              prisma/migrations/20261226120000_case_studies/migration.sql
            </code>{" "}
            before saving or publishing case studies.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
            Client Case Studies &amp; Portfolio
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage verified client case studies separately from internal CRM records, enforcing client disclosure approval and honest provenance labels.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/work" target="_blank" rel="noopener noreferrer">
              <Globe className="h-4 w-4" aria-hidden="true" />
              View Public /work
            </Link>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/portfolio/new?template=rrr-engineering">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Prepare RRR Draft
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/portfolio/new">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Create Case Study
            </Link>
          </Button>
        </div>
      </div>

      <section
        aria-label="Case study summary metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          title="Total Case Studies"
          value={stats.total}
          subtitle={`${stats.archived} archived`}
          icon={<Briefcase className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Published"
          value={stats.published}
          subtitle="Live on /work & /portfolio/[slug]"
          icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Drafts"
          value={stats.drafts}
          subtitle="Protected behind staff preview"
          icon={<FileEdit className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Client Approved"
          value={stats.approvedCount}
          subtitle="Explicit public disclosure approved"
          icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
        />
      </section>

      <section className="rounded-card border border-border bg-white p-4 shadow-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushFilters();
          }}
          className="grid gap-3 md:grid-cols-12 md:items-end"
        >
          <div className="md:col-span-3">
            <Input
              label="Search case studies"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Client, title, slug..."
            />
          </div>
          <div className="md:col-span-2">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                pushFilters({ status: e.target.value });
              }}
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              label="Provenance"
              value={provenanceFilter}
              onChange={(e) => {
                setProvenanceFilter(e.target.value);
                pushFilters({ provenance: e.target.value });
              }}
            >
              <option value="">All Provenance Types</option>
              {Object.entries(PROVENANCE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select
              label="Industry"
              value={industryFilter}
              onChange={(e) => {
                setIndustryFilter(e.target.value);
                pushFilters({ industry: e.target.value });
              }}
            >
              <option value="">All Industries</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select
              label="Service"
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                pushFilters({ serviceSlug: e.target.value });
              }}
            >
              <option value="">All Services</option>
              {SERVICES.map((svc) => (
                <option key={svc.slug} value={svc.slug}>
                  {svc.title}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex gap-2 md:col-span-12">
            <Button type="submit" size="sm">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Apply Filters
            </Button>
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchText("");
                  setStatusFilter("");
                  setProvenanceFilter("");
                  setIndustryFilter("");
                  setServiceFilter("");
                  router.push("/admin/portfolio");
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </form>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-btn border border-danger/40 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
        >
          {errorMsg}
        </div>
      )}

      <section className="overflow-hidden rounded-card border border-border bg-white shadow-xs">
        <div className="border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-ink">
            Case Studies ({items.length})
          </p>
        </div>

        {items.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-heading text-lg font-bold text-ink">
              {hasFilters ? "No matching case studies found" : "No case studies created yet"}
            </p>
            <p className="mx-auto mt-1 max-w-lg text-sm text-muted">
              {hasFilters
                ? "Try clearing filters above."
                : "Use \"Prepare RRR Draft\" to inspect the pre-filled honest draft structure for RRR Engineering Private Limited, or create a brand new case study."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-bg-soft text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Project &amp; Client</th>
                  <th className="px-4 py-3">Provenance</th>
                  <th className="px-4 py-3">Status &amp; Approval</th>
                  <th className="px-4 py-3">Engagement</th>
                  <th className="px-4 py-3">Updated (IST)</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => {
                  const sCfg = STATUS_BADGE[item.status] ?? STATUS_BADGE.DRAFT;
                  return (
                    <tr key={item.id} className="hover:bg-bg-soft/40">
                      <td className="px-4 py-3.5 align-top">
                        <Link
                          href={`/admin/portfolio/${item.id}/edit`}
                          className="font-semibold text-ink hover:text-accent hover:underline"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-muted">
                          Client: {item.client}
                          {item.industry ? ` · ${item.industry}` : ""}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          /portfolio/{item.slug}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 font-medium ${
                            item.provenance === "CLIENT_PROJECT"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-border bg-bg-soft text-ink"
                          }`}
                        >
                          {PROVENANCE_LABELS[item.provenance]}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 font-semibold ${sCfg.cls}`}
                        >
                          {sCfg.label}
                        </span>
                        <p
                          className={`mt-1 text-[11px] font-medium ${
                            item.clientPermissionApproved
                              ? "text-emerald-700"
                              : "text-amber-700"
                          }`}
                        >
                          {item.clientPermissionApproved
                            ? "Client disclosure approved"
                            : "Client approval pending"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-muted">
                        <p>{item.viewCount} views</p>
                        <p>
                          {item.ctaClickCount} CTAs · {item.liveSiteClickCount} live clicks
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-muted">
                        {formatIstTimestamp(item.updatedAt)}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Link
                            href={`/admin/portfolio/${item.id}/edit`}
                            className="inline-flex h-8 items-center gap-1 rounded-btn border border-border bg-white px-2.5 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                          >
                            <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Link>
                          <Link
                            href={`/portfolio/preview/${item.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-btn border border-border bg-white px-2.5 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Preview
                          </Link>
                          {canPublish &&
                            (item.status === "PUBLISHED" ? (
                              <button
                                type="button"
                                disabled={pending}
                                onClick={() => handleTransition(item.id, "ARCHIVED")}
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-border bg-white px-2.5 text-xs font-medium text-amber-800 hover:border-amber-400"
                              >
                                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                                Archive
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={pending}
                                onClick={() => handleTransition(item.id, "PUBLISHED")}
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                              >
                                Publish
                              </button>
                            ))}
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => handleDuplicate(item.id)}
                            className="inline-flex h-8 cursor-pointer items-center rounded-btn border border-border bg-white px-2 text-xs text-muted hover:text-ink"
                            title="Duplicate as Draft"
                            aria-label={`Duplicate ${item.title}`}
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          {canDelete && (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() => setDeleteTarget(item)}
                              className="inline-flex h-8 cursor-pointer items-center rounded-btn border border-border bg-white px-2 text-xs text-danger hover:border-danger"
                              title="Delete permanently"
                              aria-label={`Delete ${item.title}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete case study permanently?"
          description={`Permanently delete "${deleteTarget.title}"? Archive is recommended when preserving project history.`}
          loading={pending}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}

      {toastMsg && <Toast message={toastMsg} dismiss={() => setToastMsg("")} />}
    </div>
  );
}
