"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileEdit,
  Send,
  XCircle,
} from "lucide-react";
import { transitionBlogPostStatusAction } from "@/actions/blog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { formatIstTimestamp } from "@/lib/blog-workflow";

export interface CalendarPostRow {
  id: string;
  title: string;
  slug: string;
  categoryName: string | null;
  authorName: string | null;
  scheduledAt: string | null;
  publishedAt: string | null;
  updatedAt: string;
  isOverdue: boolean;
}

function toLocalDatetimeInput(iso?: string | null): string {
  const base = iso ? new Date(iso) : new Date(Date.now() + 2 * 60 * 60 * 1000);
  if (Number.isNaN(base.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(base.getDate())}T${pad(
    base.getHours(),
  )}:${pad(base.getMinutes())}`;
}

export function BlogCalendarClient({
  scheduled,
  drafts,
  recentlyPublished,
  canPublish,
  schemaReady,
  cronSecretConfigured,
}: {
  scheduled: CalendarPostRow[];
  drafts: CalendarPostRow[];
  recentlyPublished: CalendarPostRow[];
  canPublish: boolean;
  schemaReady: boolean;
  cronSecretConfigured: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [activeScheduleId, setActiveScheduleId] = useState("");
  const [scheduleInput, setScheduleInput] = useState("");
  const [publishNowTarget, setPublishNowTarget] = useState<CalendarPostRow | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  function openRescheduler(post: CalendarPostRow) {
    setErrorMsg("");
    setActiveScheduleId(post.id);
    setScheduleInput(toLocalDatetimeInput(post.scheduledAt));
  }

  function submitSchedule(id: string) {
    setErrorMsg("");
    if (!scheduleInput) {
      setErrorMsg("Select a valid future date & time.");
      return;
    }
    const parsed = new Date(scheduleInput);
    if (Number.isNaN(parsed.getTime())) {
      setErrorMsg("Invalid scheduled date/time.");
      return;
    }
    startTransition(async () => {
      const res = await transitionBlogPostStatusAction(
        id,
        "SCHEDULED",
        parsed.toISOString(),
      );
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setActiveScheduleId("");
      setToastMsg(`Scheduled for ${formatIstTimestamp(parsed)} (IST).`);
      router.refresh();
    });
  }

  function handleCancelSchedule(id: string) {
    setErrorMsg("");
    startTransition(async () => {
      const res = await transitionBlogPostStatusAction(id, "DRAFT");
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Schedule cancelled and article moved back to Draft.");
      router.refresh();
    });
  }

  function confirmImmediatePublish() {
    if (!publishNowTarget) return;
    const target = publishNowTarget;
    setErrorMsg("");
    startTransition(async () => {
      const res = await transitionBlogPostStatusAction(target.id, "PUBLISHED");
      setPublishNowTarget(null);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg(`Published "${target.title}" immediately!`);
      router.refresh();
    });
  }

  const overdueCount = scheduled.filter((s) => s.isOverdue).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            Publishing Calendar &amp; Scheduler
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage scheduled timestamps (stored cleanly in UTC, displayed in IST / Asia-Kolkata), reschedule, cancel to draft, or publish immediately.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/blog/new">Create / Schedule Article</Link>
        </Button>
      </div>

      {/* Infrastructure & Precision Notice */}
      <div className="grid gap-4 rounded-card border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-950 lg:grid-cols-12">
        <div className="space-y-1 lg:col-span-9">
          <p className="font-semibold">
            Free Background Scheduler: GitHub Actions (~30 min interval) →{" "}
            <code className="font-mono">/api/cron/publish-blog</code>
          </p>
          <p>
            Scheduled posts are promoted strictly when <code className="font-mono">scheduledAt &lt;= now (UTC)</code>—never early. Because GitHub Actions free scheduled workflows experience queue jitter (~3–20+ min), treat scheduled times as earliest-release windows rather than exact-minute triggers.
          </p>
        </div>
        <div className="flex flex-col justify-center gap-1.5 border-t border-sky-200 pt-2 lg:col-span-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              cronSecretConfigured
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-900"
            }`}
          >
            {cronSecretConfigured
              ? "CRON_SECRET configured"
              : "CRON_SECRET missing in env"}
          </span>
          {overdueCount > 0 && (
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              {overdueCount} overdue awaiting sweep
            </span>
          )}
        </div>
      </div>

      {!schemaReady && (
        <div className="rounded-card border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          Extended calendar columns are awaiting database migration (`20261226000000_blog_cms`).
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Scheduled Queue */}
        <section className="rounded-card border border-border bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
              <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
              Scheduled Queue ({scheduled.length})
            </h2>
            <span className="text-xs text-muted">Sorted earliest first</span>
          </div>
          <div className="divide-y divide-border">
            {scheduled.map((post) => {
              const rescheduling = activeScheduleId === post.id;
              return (
                <div key={post.id} className="space-y-3 px-4 py-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/blog/${post.id}/edit`}
                          className="font-semibold text-ink hover:text-accent hover:underline"
                        >
                          {post.title}
                        </Link>
                        {post.isOverdue ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                            Overdue (due for publish)
                          </span>
                        ) : (
                          <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                            Scheduled
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {post.categoryName || "Uncategorized"} ·{" "}
                        {post.authorName || "Unassigned"}
                      </p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-semibold text-ink">
                        {formatIstTimestamp(post.scheduledAt)} IST
                      </p>
                      {post.scheduledAt && (
                        <p className="font-mono text-[10px] text-muted">
                          UTC: {new Date(post.scheduledAt).toISOString().slice(0, 16)}Z
                        </p>
                      )}
                    </div>
                  </div>

                  {canPublish && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => openRescheduler(post)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-border px-2.5 text-xs font-medium text-ink hover:border-accent"
                      >
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        Reschedule
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleCancelSchedule(post.id)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-border px-2.5 text-xs font-medium text-muted hover:text-danger"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Cancel Schedule
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => setPublishNowTarget(post)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Publish Now
                      </button>
                    </div>
                  )}

                  {rescheduling && canPublish && (
                    <div className="flex flex-wrap items-center gap-2 rounded-btn border border-border bg-bg-soft p-2.5">
                      <label htmlFor={`sched-${post.id}`} className="sr-only">
                        New schedule date and time
                      </label>
                      <input
                        id={`sched-${post.id}`}
                        type="datetime-local"
                        value={scheduleInput}
                        onChange={(e) => setScheduleInput(e.target.value)}
                        className="h-9 rounded-btn border border-border bg-white px-2.5 text-xs text-ink"
                      />
                      <Button
                        type="button"
                        size="sm"
                        disabled={pending}
                        onClick={() => submitSchedule(post.id)}
                      >
                        Save New Time
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setActiveScheduleId("")}
                      >
                        Close
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
            {scheduled.length === 0 && (
              <div className="p-8 text-center text-sm text-muted">
                <CalendarDays className="mx-auto mb-2 h-6 w-6 text-muted/70" aria-hidden="true" />
                No articles currently scheduled.
              </div>
            )}
          </div>
        </section>

        {/* Drafts Ready to Schedule */}
        <section className="rounded-card border border-border bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
              <FileEdit className="h-4 w-4 text-muted" aria-hidden="true" />
              Drafts Ready to Schedule ({drafts.length})
            </h2>
            <span className="text-xs text-muted">Hidden from public</span>
          </div>
          <div className="divide-y divide-border">
            {drafts.map((post) => {
              const scheduling = activeScheduleId === post.id;
              return (
                <div key={post.id} className="space-y-3 px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/admin/blog/${post.id}/edit`}
                        className="font-semibold text-ink hover:text-accent hover:underline"
                      >
                        {post.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted">
                        {post.categoryName || "Uncategorized"} · Updated{" "}
                        {formatIstTimestamp(post.updatedAt)}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <Link
                        href={`/blog/preview/${post.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center rounded-btn border border-border px-2.5 text-xs font-medium text-ink hover:border-accent"
                      >
                        Preview
                      </Link>
                      {canPublish && (
                        <button
                          type="button"
                          onClick={() => openRescheduler(post)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-btn border border-border bg-bg-soft px-2.5 text-xs font-medium text-ink hover:border-accent"
                        >
                          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                          Schedule
                        </button>
                      )}
                    </div>
                  </div>
                  {scheduling && canPublish && (
                    <div className="flex flex-wrap items-center gap-2 rounded-btn border border-border bg-bg-soft p-2.5">
                      <input
                        type="datetime-local"
                        value={scheduleInput}
                        onChange={(e) => setScheduleInput(e.target.value)}
                        className="h-9 rounded-btn border border-border bg-white px-2.5 text-xs text-ink"
                      />
                      <Button
                        type="button"
                        size="sm"
                        disabled={pending}
                        onClick={() => submitSchedule(post.id)}
                      >
                        Confirm Schedule
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setActiveScheduleId("")}
                      >
                        Close
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
            {drafts.length === 0 && (
              <p className="p-8 text-center text-sm text-muted">
                No unpublished drafts right now.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Recently Published */}
      <section className="rounded-card border border-border bg-white shadow-xs">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <h2 className="font-heading text-base font-bold text-ink">
            Recently Published ({recentlyPublished.length})
          </h2>
        </div>
        <div className="divide-y divide-border">
          {recentlyPublished.map((post) => (
            <div
              key={post.id}
              className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
            >
              <div>
                <Link
                  href={`/admin/blog/${post.id}/edit`}
                  className="font-semibold text-ink hover:text-accent hover:underline"
                >
                  {post.title}
                </Link>
                <p className="mt-0.5 text-xs text-muted">
                  {post.categoryName || "Uncategorized"} ·{" "}
                  {post.authorName || "WebSpark360"}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted">
                <span>{formatIstTimestamp(post.publishedAt)} IST</span>
                <Link
                  href={`/blog/${encodeURIComponent(post.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                >
                  Live
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
          {recentlyPublished.length === 0 && (
            <p className="p-8 text-center text-sm text-muted">
              No published articles yet.
            </p>
          )}
        </div>
      </section>

      {publishNowTarget && (
        <ConfirmDialog
          title="Publish article immediately?"
          description={`Publish "${publishNowTarget.title}" live onto /blog right now instead of waiting for ${formatIstTimestamp(publishNowTarget.scheduledAt)} IST? IndexNow will be notified if noindex is off.`}
          loading={pending}
          onCancel={() => setPublishNowTarget(null)}
          onConfirm={confirmImmediatePublish}
        />
      )}

      {toastMsg && <Toast message={toastMsg} dismiss={() => setToastMsg("")} />}
    </div>
  );
}
