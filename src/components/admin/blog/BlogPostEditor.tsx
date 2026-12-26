"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bold,
  CheckCircle2,
  Code2,
  Copy,
  Eye,
  Heading2,
  Heading3,
  History,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  RotateCcw,
  Save,
  Send,
  Table,
  Undo2,
} from "lucide-react";
import {
  duplicateBlogPostAction,
  restoreBlogRevisionAction,
  saveBlogPostAction,
} from "@/actions/blog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ArticleContent } from "@/components/blog/ArticleContent";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { Input, Select, Textarea } from "@/components/ui/input";
import { REPO_MEDIA_CATALOG } from "@/config/blog";
import { SERVICES } from "@/config/services";
import {
  evaluateEditorialSeoWarnings,
  parseMarkdownArticle,
  sanitizeSafeUrl,
} from "@/lib/blog-markdown";
import {
  formatIstTimestamp,
  slugifyText,
  type BlogPostStatus,
} from "@/lib/blog-workflow";
import { canonicalUrl } from "@/lib/site";

export interface EditorRevisionItem {
  id: string;
  title: string;
  slug: string;
  status: string;
  savedByName: string | null;
  note: string | null;
  createdAt: string;
}

export interface EditorInitialPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string;
  coverImageCaption: string;
  ogImage: string;
  seoTitle: string;
  seoDescription: string;
  canonicalOverride: string;
  noindex: boolean;
  primaryKeyword: string;
  status: BlogPostStatus;
  scheduledAt: string;
  isFeatured: boolean;
  sortOrder: number;
  authorId: string;
  categoryId: string;
  tagNames: string[];
  relatedServices: string[];
  relatedPostIds: string[];
  revisions: EditorRevisionItem[];
}

interface BlogPostEditorProps {
  initialPost: EditorInitialPost | null;
  authors: Array<{ id: string; name: string; designation: string }>;
  categories: Array<{ id: string; name: string; slug: string; serviceSlug: string | null }>;
  tags: Array<{ id: string; name: string; slug: string }>;
  mediaAssets: Array<{ id: string; url: string; altText: string; caption: string | null }>;
  otherPosts: Array<{ id: string; title: string; slug: string; status: string }>;
  defaultAuthorId: string;
  canPublish: boolean;
}

type InspectorTab = "publish" | "seo" | "links" | "revisions";
type ViewMode = "write" | "split" | "preview";

function toLocalDatetimeInputValue(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export function BlogPostEditor({
  initialPost,
  authors,
  categories,
  tags,
  mediaAssets,
  otherPosts,
  defaultAuthorId,
  canPublish,
}: BlogPostEditorProps) {
  const lockedForContributor = !canPublish && Boolean(initialPost && initialPost.status !== "DRAFT");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const mediaDialogRef = useRef<HTMLDialogElement>(null);
  const linkDialogRef = useRef<HTMLDialogElement>(null);
  const mediaDialogTitleId = useId();
  const linkDialogTitleId = useId();

  const [postId, setPostId] = useState(initialPost?.id || "");
  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost?.slug));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
  const [content, setContent] = useState(initialPost?.content || "");

  // Undo/Redo history stack (bounded to 30 snapshots)
  const [history, setHistory] = useState<string[]>([initialPost?.content || ""]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [coverImage, setCoverImage] = useState(initialPost?.coverImage || "");
  const [coverImageAlt, setCoverImageAlt] = useState(initialPost?.coverImageAlt || "");
  const [coverImageCaption, setCoverImageCaption] = useState(
    initialPost?.coverImageCaption || "",
  );
  const [ogImage, setOgImage] = useState(initialPost?.ogImage || "");
  const [seoTitle, setSeoTitle] = useState(initialPost?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    initialPost?.seoDescription || "",
  );
  const [canonicalOverride, setCanonicalOverride] = useState(
    initialPost?.canonicalOverride || "",
  );
  const [noindex, setNoindex] = useState(initialPost?.noindex ?? false);
  const [primaryKeyword, setPrimaryKeyword] = useState(
    initialPost?.primaryKeyword || "",
  );
  const [status, setStatus] = useState<BlogPostStatus>(
    initialPost?.status || "DRAFT",
  );
  const [scheduledLocal, setScheduledLocal] = useState(() =>
    toLocalDatetimeInputValue(initialPost?.scheduledAt || ""),
  );
  const [isFeatured, setIsFeatured] = useState(initialPost?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(initialPost?.sortOrder ?? 0);
  const [authorId, setAuthorId] = useState(
    initialPost?.authorId || defaultAuthorId || "",
  );
  const [categoryId, setCategoryId] = useState(initialPost?.categoryId || "");
  const [tagInput, setTagInput] = useState(
    initialPost?.tagNames.join(", ") || "",
  );
  const [relatedServices, setRelatedServices] = useState<string[]>(
    initialPost?.relatedServices || [],
  );
  const [relatedPostIds, setRelatedPostIds] = useState<string[]>(
    initialPost?.relatedPostIds || [],
  );
  const [revisionNote, setRevisionNote] = useState("");

  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("publish");
  const [dirty, setDirty] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [restoreTarget, setRestoreTarget] = useState<EditorRevisionItem | null>(
    null,
  );

  // Modal state for Media Picker & Link Helper
  const [mediaTarget, setMediaTarget] = useState<"body" | "cover" | "og">("body");
  const [linkTextInput, setLinkTextInput] = useState("");
  const [linkHrefInput, setLinkHrefInput] = useState("");

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const parsedArticle = useMemo(() => parseMarkdownArticle(content), [content]);
  const seoWarnings = useMemo(
    () =>
      evaluateEditorialSeoWarnings({
        title,
        seoTitle,
        seoDescription,
        excerpt,
        coverImage,
        coverImageAlt,
        primaryKeyword,
        relatedServices,
        parsed: parsedArticle,
      }),
    [
      title,
      seoTitle,
      seoDescription,
      excerpt,
      coverImage,
      coverImageAlt,
      primaryKeyword,
      relatedServices,
      parsedArticle,
    ],
  );

  const tagList = useMemo(
    () =>
      Array.from(
        new Set(
          tagInput
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        ),
      ),
    [tagInput],
  );

  const combinedMediaChoices = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ url: string; altText: string; caption: string }> = [];
    for (const item of mediaAssets) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      list.push({
        url: item.url,
        altText: item.altText,
        caption: item.caption || "",
      });
    }
    for (const item of REPO_MEDIA_CATALOG) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      list.push({ ...item });
    }
    return list;
  }, [mediaAssets]);

  function updateContentWithHistory(next: string) {
    setContent(next);
    setDirty(true);
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIndex + 1);
      if (sliced[sliced.length - 1] === next) return sliced;
      const appended = [...sliced, next].slice(-30);
      setHistoryIndex(appended.length - 1);
      return appended;
    });
  }

  function undoContent() {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    setContent(history[nextIdx]);
    setDirty(true);
  }

  function redoContent() {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setContent(history[nextIdx]);
    setDirty(true);
  }

  function wrapOrInsertMarkdown(prefix: string, suffix = "", placeholder = "text") {
    const el = contentRef.current;
    if (!el) {
      updateContentWithHistory(`${content}\n${prefix}${placeholder}${suffix}`);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const selected = content.slice(start, end) || placeholder;
    const next =
      content.slice(0, start) + prefix + selected + suffix + content.slice(end);
    updateContentWithHistory(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + prefix.length + selected.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  }

  function insertAtCursor(snippet: string) {
    const el = contentRef.current;
    if (!el) {
      updateContentWithHistory(`${content}\n\n${snippet}`);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const padBefore = before && !before.endsWith("\n\n") ? "\n\n" : "";
    const padAfter = after && !after.startsWith("\n") ? "\n\n" : "";
    const next = `${before}${padBefore}${snippet}${padAfter}${after}`;
    updateContentWithHistory(next);
    requestAnimationFrame(() => el.focus());
  }

  function handleSelectMedia(item: { url: string; altText: string; caption: string }) {
    if (mediaTarget === "cover") {
      setCoverImage(item.url);
      if (!coverImageAlt.trim()) setCoverImageAlt(item.altText);
      if (!coverImageCaption.trim() && item.caption) setCoverImageCaption(item.caption);
    } else if (mediaTarget === "og") {
      setOgImage(item.url);
    } else {
      const cap = item.caption ? ` "${item.caption.replace(/"/g, "'")}"` : "";
      insertAtCursor(`![${item.altText}](${item.url}${cap})`);
    }
    setDirty(true);
    mediaDialogRef.current?.close();
  }

  function openLinkModal() {
    const el = contentRef.current;
    const selected =
      el && el.selectionEnd > el.selectionStart
        ? content.slice(el.selectionStart, el.selectionEnd)
        : "";
    setLinkTextInput(selected);
    setLinkHrefInput("/services/website-development");
    linkDialogRef.current?.showModal();
  }

  function confirmInsertLink(e: React.FormEvent) {
    e.preventDefault();
    const safeUrl = sanitizeSafeUrl(linkHrefInput);
    if (!safeUrl) {
      setErrorMsg("Only internal `/...` paths or `https://` links are allowed.");
      return;
    }
    const label = linkTextInput.trim() || "Learn more";
    wrapOrInsertMarkdown(`[${label}](`, ")", safeUrl);
    setLinkTextInput("");
    setLinkHrefInput("");
    linkDialogRef.current?.close();
  }

  function toggleTagChip(tagName: string) {
    const exists = tagList.some((t) => t.toLowerCase() === tagName.toLowerCase());
    const next = exists
      ? tagList.filter((t) => t.toLowerCase() !== tagName.toLowerCase())
      : [...tagList, tagName];
    setTagInput(next.join(", "));
    setDirty(true);
  }

  function toggleRelatedService(svcSlug: string) {
    setRelatedServices((prev) =>
      prev.includes(svcSlug)
        ? prev.filter((s) => s !== svcSlug)
        : [...prev, svcSlug].slice(0, 9),
    );
    setDirty(true);
  }

  function toggleRelatedPost(rid: string) {
    setRelatedPostIds((prev) =>
      prev.includes(rid)
        ? prev.filter((id) => id !== rid)
        : [...prev, rid].slice(0, 6),
    );
    setDirty(true);
  }

  function submitPost(targetStatus?: BlogPostStatus) {
    setErrorMsg("");
    const nextStatus = targetStatus ?? status;
    let scheduledIso: string | undefined;

    if (nextStatus === "SCHEDULED") {
      if (!scheduledLocal) {
        setErrorMsg("Choose a future publication date and time to schedule.");
        setInspectorTab("publish");
        return;
      }
      const parsedDate = new Date(scheduledLocal);
      if (Number.isNaN(parsedDate.getTime())) {
        setErrorMsg("Invalid scheduled date/time.");
        return;
      }
      scheduledIso = parsedDate.toISOString();
    }

    startTransition(async () => {
      const res = await saveBlogPostAction({
        id: postId || undefined,
        title,
        slug,
        excerpt,
        content,
        coverImage,
        coverImageAlt,
        coverImageCaption,
        ogImage,
        seoTitle,
        seoDescription,
        canonicalOverride,
        noindex,
        primaryKeyword,
        status: nextStatus,
        scheduledAt: scheduledIso,
        isFeatured,
        sortOrder,
        authorId,
        categoryId,
        tagNames: tagList,
        relatedServices,
        relatedPostIds,
        revisionNote,
      });

      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }

      setDirty(false);
      setStatus(nextStatus);
      setRevisionNote("");
      setToastMsg(
        nextStatus === "PUBLISHED"
          ? "Article saved & published!"
          : nextStatus === "SCHEDULED"
            ? "Article scheduled for publishing!"
            : "Draft saved safely.",
      );
      if (!postId && res?.id) {
        setPostId(res.id);
        router.replace(`/admin/blog/${res.id}/edit`);
      } else {
        router.refresh();
      }
    });
  }

  function handleDuplicate() {
    if (!postId) return;
    startTransition(async () => {
      const res = await duplicateBlogPostAction(postId);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      if (res?.id) {
        router.push(`/admin/blog/${res.id}/edit`);
      }
    });
  }

  function confirmRestoreRevision() {
    if (!restoreTarget || !postId) return;
    const revId = restoreTarget.id;
    startTransition(async () => {
      const res = await restoreBlogRevisionAction(postId, revId);
      setRestoreTarget(null);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setDirty(false);
      setToastMsg("Revision restored! Reloading latest fields...");
      router.refresh();
    });
  }

  const effectiveSeoTitle =
    (seoTitle.trim() || title.trim() || "Untitled Article") + " | WebSpark360";
  const effectiveSeoDesc =
    seoDescription.trim() ||
    excerpt.trim() ||
    parsedArticle.plainSummary ||
    "Add an excerpt or meta description for search engines.";
  const previewCanonical = canonicalOverride.trim() || canonicalUrl(`/blog/${slug || "your-slug"}`);
  const scheduledUtcPreview = scheduledLocal
    ? (() => {
        const d = new Date(scheduledLocal);
        return Number.isNaN(d.getTime()) ? "Invalid time" : `${formatIstTimestamp(d)} (IST)`;
      })()
    : "";

  return (
    <div className="space-y-5">
      {/* Top sticky action bar */}
      <div className="flex flex-col gap-3 rounded-card border border-border bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/blog"
            className="inline-flex h-9 items-center gap-1.5 rounded-btn border border-border px-3 text-xs font-medium text-ink hover:border-accent hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Posts
          </Link>
          <div>
            <h1 className="font-heading text-lg font-bold text-ink sm:text-xl">
              {postId ? "Edit Article" : "Create New Article"}
            </h1>
            <p className="text-xs text-muted">
              {parsedArticle.wordCount} words · {parsedArticle.readingTimeMin} min read ·{" "}
              <span className={dirty ? "font-semibold text-amber-700" : "text-emerald-700"}>
                {dirty ? "Unsaved changes" : "Saved"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {postId && (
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
                  href={`/blog/preview/${postId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Preview Draft
                </Link>
              </Button>
            </>
          )}
          {postId && status === "PUBLISHED" && slug && (
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/blog/${encodeURIComponent(slug)}`}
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
            onClick={() => submitPost("DRAFT")}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Draft
          </Button>
          {canPublish && (
            <Button
              type="button"
              size="sm"
              disabled={pending}
              onClick={() => submitPost(status === "SCHEDULED" ? "SCHEDULED" : "PUBLISHED")}
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              {status === "SCHEDULED" ? "Save Schedule" : "Publish Article"}
            </Button>
          )}
        </div>
      </div>

      {!canPublish && (
        <div className="rounded-card border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-950">
          {lockedForContributor
            ? `This article is currently ${initialPost?.status}. Only an administrator can modify or re-publish non-draft articles—click Duplicate above to create an editable draft copy.`
            : "Contributor access: you can prepare drafts and save revisions for admin review. Publishing and scheduling require ADMIN permission."}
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

      {/* Title, Slug, Excerpt */}
      <section className="grid gap-4 rounded-card border border-border bg-white p-5 shadow-xs lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Input
            label="Article Headline (renders as single H1)"
            value={title}
            placeholder="e.g., How Much Does a Business Website Cost in India in 2027?"
            onChange={(e) => {
              const v = e.target.value;
              setTitle(v);
              setDirty(true);
              if (!slugTouched) {
                setSlug(slugifyText(v));
              }
            }}
          />
          <Textarea
            label="Short Excerpt (shown on blog cards & meta fallback)"
            value={excerpt}
            placeholder="A practical, transparent breakdown of business website development pricing, hosting ownership, and timelines in India."
            className="min-h-[84px]"
            onChange={(e) => {
              setExcerpt(e.target.value);
              setDirty(true);
            }}
          />
        </div>
        <div className="space-y-4 lg:col-span-5">
          <Input
            label="Canonical URL Slug"
            value={slug}
            placeholder="business-website-cost-india"
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugifyText(e.target.value));
              setDirty(true);
            }}
          />
          <div className="rounded-btn border border-border bg-bg-soft p-3 text-xs">
            <p className="font-semibold text-ink">Final Public URL Preview</p>
            <p className="mt-1 break-all font-mono text-accent">
              {canonicalUrl(`/blog/${slug || "article-slug"}`)}
            </p>
          </div>
          <Input
            label="Revision Note (optional)"
            value={revisionNote}
            placeholder="Updated pricing table or added internal FAQ section"
            onChange={(e) => setRevisionNote(e.target.value)}
          />
        </div>
      </section>

      {/* Rich Markdown Editor + Split Preview */}
      <section className="rounded-card border border-border bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-bg-soft px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Markdown formatting tools">
            <button
              type="button"
              onClick={() => wrapOrInsertMarkdown("## ", "", "Section Heading")}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded border border-border bg-white px-2 text-xs font-semibold text-ink hover:border-accent"
              title="Insert H2 Heading"
            >
              <Heading2 className="h-3.5 w-3.5" aria-hidden="true" />
              H2
            </button>
            <button
              type="button"
              onClick={() => wrapOrInsertMarkdown("### ", "", "Subheading")}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded border border-border bg-white px-2 text-xs font-semibold text-ink hover:border-accent"
              title="Insert H3 Heading"
            >
              <Heading3 className="h-3.5 w-3.5" aria-hidden="true" />
              H3
            </button>
            <button
              type="button"
              onClick={() => wrapOrInsertMarkdown("**", "**", "bold text")}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Bold"
              aria-label="Bold"
            >
              <Bold className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => wrapOrInsertMarkdown("*", "*", "italic text")}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Italic"
              aria-label="Italic"
            >
              <Italic className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => insertAtCursor("- Key takeaway one\n- Key takeaway two")}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Bullet List"
              aria-label="Bullet list"
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => insertAtCursor("1. Discovery & scope\n2. UI wireframe & build")}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Numbered List"
              aria-label="Numbered list"
            >
              <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={openLinkModal}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Insert Link"
              aria-label="Insert link"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMediaTarget("body");
                mediaDialogRef.current?.showModal();
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded border border-border bg-white px-2 text-xs font-medium text-ink hover:border-accent"
              title="Insert Image from Media Library"
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Image
            </button>
            <button
              type="button"
              onClick={() =>
                insertAtCursor(
                  "| Package / Option | Typical Scope | Starting Price |\n| --- | --- | --- |\n| Business Website | Custom 5–7 page Next.js site | ₹7,999 |",
                )
              }
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Insert Comparison Table"
              aria-label="Insert comparison table"
            >
              <Table className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                insertAtCursor(
                  "> Practical note: Confirm domain and hosting ownership upfront before approving development milestones.",
                )
              }
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Insert Callout Quote"
              aria-label="Insert blockquote"
            >
              <Quote className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => insertAtCursor("```ts\n// Example snippet\n```")}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Insert Code Block"
              aria-label="Insert code block"
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => insertAtCursor("---")}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent"
              title="Horizontal Divider"
              aria-label="Insert horizontal divider"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
            <button
              type="button"
              disabled={historyIndex <= 0}
              onClick={undoContent}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent disabled:opacity-40"
              title="Undo Markdown edit"
              aria-label="Undo"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={historyIndex >= history.length - 1}
              onClick={redoContent}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border bg-white text-ink hover:border-accent disabled:opacity-40"
              title="Redo Markdown edit"
              aria-label="Redo"
            >
              <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="inline-flex rounded-btn border border-border bg-white p-0.5">
            {(["write", "split", "preview"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={`cursor-pointer rounded px-3 py-1 text-xs font-medium capitalize transition-colors ${
                  viewMode === mode
                    ? "bg-accent text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`grid divide-y divide-border lg:divide-x lg:divide-y-0 ${
            viewMode === "split" ? "lg:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {viewMode !== "preview" && (
            <div className="p-4">
              <label
                htmlFor="article-markdown-body"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Markdown Body (XSS-sanitized · Use ## and ### headings)
              </label>
              <textarea
                id="article-markdown-body"
                ref={contentRef}
                value={content}
                onChange={(e) => updateContentWithHistory(e.target.value)}
                rows={22}
                placeholder={`## Overview\n\nExplain the topic clearly for business owners...\n\n## Cost & timeline considerations\n\nShare honest breakdown without hype...`}
                className="min-h-[500px] w-full rounded-btn border border-border bg-white p-4 font-mono text-sm leading-relaxed text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          )}

          {viewMode !== "write" && (
            <div className="max-h-[600px] overflow-y-auto bg-white p-6">
              <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                Live Sanitized Preview
              </p>
              {parsedArticle.toc.length > 0 && (
                <div className="mb-6 rounded-card border border-border bg-bg-soft p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink">
                    Table of Contents ({parsedArticle.toc.length})
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-muted">
                    {parsedArticle.toc.map((item) => (
                      <li
                        key={item.id}
                        className={item.level === 3 ? "pl-3" : "font-medium text-ink"}
                      >
                        • {item.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {parsedArticle.blocks.length > 0 ? (
                <ArticleContent blocks={parsedArticle.blocks} />
              ) : (
                <p className="text-sm text-muted">
                  Start writing Markdown on the left to inspect sanitized blocks, tables, headings, and code formatting.
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Tabbed Inspector: Publish / SEO / Internal Links / Revisions */}
      <section className="rounded-card border border-border bg-white shadow-xs">
        <div
          role="tablist"
          aria-label="Article configuration sections"
          className="flex flex-wrap gap-1 border-b border-border bg-bg-soft p-2"
        >
          {(
            [
              { id: "publish", label: "Publish, Taxonomy & Schedule" },
              {
                id: "seo",
                label: `SEO, Social Preview & Diagnostics (${seoWarnings.length})`,
              },
              { id: "links", label: "Internal Service & Related Links" },
              {
                id: "revisions",
                label: `Revision History (${initialPost?.revisions.length ?? 0})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={inspectorTab === tab.id}
              onClick={() => setInspectorTab(tab.id)}
              className={`cursor-pointer rounded-btn px-3.5 py-2 text-xs font-semibold transition-colors ${
                inspectorTab === tab.id
                  ? "bg-accent text-white"
                  : "text-muted hover:bg-white hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {inspectorTab === "publish" && (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-4">
                <Select
                  label="Publication Status"
                  value={status}
                  disabled={!canPublish}
                  onChange={(e) => {
                    setStatus(e.target.value as BlogPostStatus);
                    setDirty(true);
                  }}
                >
                  <option value="DRAFT">Draft (Hidden from public)</option>
                  {canPublish && (
                    <>
                      <option value="SCHEDULED">Scheduled (Future timestamp)</option>
                      <option value="PUBLISHED">Published (Live on /blog)</option>
                      <option value="ARCHIVED">Archived (Removed from public)</option>
                    </>
                  )}
                </Select>

                {status === "SCHEDULED" && (
                  <div className="space-y-1.5">
                    <Input
                      type="datetime-local"
                      label="Schedule Date & Time"
                      value={scheduledLocal}
                      onChange={(e) => {
                        setScheduledLocal(e.target.value);
                        setDirty(true);
                      }}
                    />
                    <p className="text-xs text-muted">
                      Stored as UTC · IST display: {scheduledUtcPreview || "Not set"}. Note: Automatic scheduled promotion runs via server cron when configured.
                    </p>
                  </div>
                )}

                <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => {
                      setIsFeatured(e.target.checked);
                      setDirty(true);
                    }}
                    className="h-4 w-4 accent-accent"
                  />
                  Feature on `/blog` top spotlight
                </label>

                <Input
                  type="number"
                  min={0}
                  max={999999}
                  label="Sort Priority (lower shows higher)"
                  value={String(sortOrder)}
                  onChange={(e) => {
                    setSortOrder(Number(e.target.value) || 0);
                    setDirty(true);
                  }}
                />
              </div>

              <div className="space-y-4">
                <Select
                  label="Author Profile"
                  value={authorId}
                  onChange={(e) => {
                    setAuthorId(e.target.value);
                    setDirty(true);
                  }}
                >
                  <option value="">Unassigned (defaults to WebSpark360)</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} — {a.designation}
                    </option>
                  ))}
                </Select>

                <Select
                  label="Blog Category"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setDirty(true);
                  }}
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-3">
                <Input
                  label="Tags (comma-separated)"
                  value={tagInput}
                  placeholder="nextjs, business website, seo"
                  onChange={(e) => {
                    setTagInput(e.target.value);
                    setDirty(true);
                  }}
                />
                {tags.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-muted">
                      Quick toggle existing tags:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {tags.slice(0, 20).map((t) => {
                        const active = tagList.some(
                          (chosen) => chosen.toLowerCase() === t.name.toLowerCase(),
                        );
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => toggleTagChip(t.name)}
                            className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                              active
                                ? "border-accent bg-accent/10 font-semibold text-accent"
                                : "border-border bg-bg-soft text-muted hover:text-ink"
                            }`}
                          >
                            {t.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {inspectorTab === "seo" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <Input
                  label={`SEO Title (${seoTitle.trim().length}/60 recommended chars)`}
                  value={seoTitle}
                  placeholder="Defaults to article headline"
                  onChange={(e) => {
                    setSeoTitle(e.target.value);
                    setDirty(true);
                  }}
                />
                <Textarea
                  label={`Meta Description (${seoDescription.trim().length}/160 recommended chars)`}
                  value={seoDescription}
                  placeholder="Defaults to article excerpt"
                  className="min-h-[82px]"
                  onChange={(e) => {
                    setSeoDescription(e.target.value);
                    setDirty(true);
                  }}
                />
                <Input
                  label="Primary Planning Keyword (internal editorial use)"
                  value={primaryKeyword}
                  placeholder="e.g., business website cost in india"
                  onChange={(e) => {
                    setPrimaryKeyword(e.target.value);
                    setDirty(true);
                  }}
                />
                <Input
                  label="Canonical URL Override (optional, must start with https://webspark360.com/)"
                  value={canonicalOverride}
                  placeholder="Leave blank to use default article URL"
                  onChange={(e) => {
                    setCanonicalOverride(e.target.value);
                    setDirty(true);
                  }}
                />
                <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={noindex}
                    onChange={(e) => {
                      setNoindex(e.target.checked);
                      setDirty(true);
                    }}
                    className="h-4 w-4 accent-accent"
                  />
                  Mark article <code className="font-mono text-xs">noindex</code> (excludes from sitemap &amp; IndexNow)
                </label>

                <div className="space-y-3 border-t border-border pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">Featured Image</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setMediaTarget("cover");
                        mediaDialogRef.current?.showModal();
                      }}
                    >
                      Choose from Media Library
                    </Button>
                  </div>
                  <Input
                    label="Featured Image Path or HTTPS URL"
                    value={coverImage}
                    placeholder="/images/services/website-development.webp"
                    onChange={(e) => {
                      setCoverImage(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Image Alt Text (required for a11y)"
                      value={coverImageAlt}
                      placeholder="Describe the visual clearly"
                      onChange={(e) => {
                        setCoverImageAlt(e.target.value);
                        setDirty(true);
                      }}
                    />
                    <Input
                      label="Caption (optional)"
                      value={coverImageCaption}
                      placeholder="Photo credit or context"
                      onChange={(e) => {
                        setCoverImageCaption(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Input
                        label="Social OG Image Override (optional 1200x630)"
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
                </div>
              </div>

              <div className="space-y-5 lg:col-span-6">
                {/* Search Snippet Preview */}
                <div className="rounded-card border border-border bg-bg-soft p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                    Search Snippet Preview
                  </p>
                  <div className="rounded-btn border border-border bg-white p-4">
                    <p className="truncate text-xs text-muted">{previewCanonical}</p>
                    <p className="mt-1 truncate text-base font-medium text-[#1a0dab]">
                      {effectiveSeoTitle}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4d5156]">
                      {effectiveSeoDesc}
                    </p>
                  </div>
                </div>

                {/* Social Share Card Preview */}
                <div className="rounded-card border border-border bg-bg-soft p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                    Social Card Preview (Open Graph)
                  </p>
                  <div className="overflow-hidden rounded-btn border border-border bg-white">
                    <div className="relative aspect-[16/9] w-full bg-bg-soft">
                      <Image
                        src={
                          ogImage.trim() || coverImage.trim() || "/opengraph-image"
                        }
                        alt={coverImageAlt || effectiveSeoTitle}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="p-3">
                      <p className="text-[11px] uppercase text-muted">
                        webspark360.com
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-ink">
                        {seoTitle.trim() || title.trim() || "Article Title"}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted">
                        {effectiveSeoDesc}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Editorial SEO Warnings */}
                <div className="rounded-card border border-border bg-white p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink">
                    Editorial &amp; SEO Checklist
                  </p>
                  {seoWarnings.length === 0 ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      All editorial SEO, alt-text, heading hierarchy, and internal service checks look solid!
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {seoWarnings.map((w) => (
                        <li
                          key={w.code}
                          className={`flex items-start gap-2 rounded border px-3 py-2 text-xs ${
                            w.severity === "warning"
                              ? "border-amber-200 bg-amber-50 text-amber-900"
                              : "border-sky-200 bg-sky-50 text-sky-900"
                          }`}
                        >
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{w.message}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {inspectorTab === "links" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-ink">
                  Connect WebSpark360 Services (shows &quot;Related Services&quot; CTA)
                </p>
                <div className="space-y-2">
                  {SERVICES.map((svc) => {
                    const checked = relatedServices.includes(svc.slug);
                    return (
                      <div
                        key={svc.slug}
                        className="flex items-center justify-between rounded-btn border border-border px-3 py-2"
                      >
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRelatedService(svc.slug)}
                            className="h-4 w-4 accent-accent"
                          />
                          <span>
                            {svc.title}{" "}
                            <span className="text-xs text-muted">
                              (/services/{svc.slug})
                            </span>
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            wrapOrInsertMarkdown(
                              `[${svc.title}](/services/${svc.slug})`,
                              "",
                              "",
                            )
                          }
                          className="cursor-pointer rounded border border-border px-2 py-1 text-[11px] font-medium text-accent hover:bg-bg-soft"
                        >
                          Insert link
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-ink">
                  Related Articles (manual override, max 6)
                </p>
                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {otherPosts
                    .filter((p) => p.id !== postId)
                    .map((p) => (
                      <label
                        key={p.id}
                        className="flex cursor-pointer items-center justify-between rounded-btn border border-border px-3 py-2 text-sm"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={relatedPostIds.includes(p.id)}
                            onChange={() => toggleRelatedPost(p.id)}
                            className="h-4 w-4 accent-accent"
                          />
                          <span className="line-clamp-1 font-medium text-ink">
                            {p.title}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-muted">
                          {p.status}
                        </span>
                      </label>
                    ))}
                  {otherPosts.filter((p) => p.id !== postId).length === 0 && (
                    <p className="text-xs text-muted">
                      No other posts available yet. Category-based recommendations are computed automatically when posts are published.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {inspectorTab === "revisions" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-accent" aria-hidden="true" />
                <p className="text-sm font-semibold text-ink">
                  Saved Version Snapshots
                </p>
              </div>
              {!initialPost || initialPost.revisions.length === 0 ? (
                <p className="text-sm text-muted">
                  Revisions are recorded automatically every time you save, schedule, publish, or restore an article.
                </p>
              ) : (
                <div className="divide-y divide-border rounded-btn border border-border">
                  {initialPost.revisions.map((rev) => (
                    <div
                      key={rev.id}
                      className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {rev.title}
                        </p>
                        <p className="text-xs text-muted">
                          {formatIstTimestamp(rev.createdAt)} ·{" "}
                          {rev.savedByName || "Editor"} · {rev.status}
                          {rev.note ? ` · "${rev.note}"` : ""}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pending}
                        onClick={() => setRestoreTarget(rev)}
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Restore
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Media Picker Dialog */}
      <dialog
        ref={mediaDialogRef}
        aria-labelledby={mediaDialogTitleId}
        className="m-auto w-11/12 max-w-3xl rounded-card border border-border bg-white p-6 text-ink shadow-xl backdrop:bg-ink/50"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 id={mediaDialogTitleId} className="font-heading text-lg font-bold">
            Select Image ({mediaTarget === "body" ? "Insert in Markdown" : mediaTarget === "cover" ? "Featured Cover" : "Open Graph"})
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
          {combinedMediaChoices.map((item) => (
            <button
              key={item.url}
              type="button"
              onClick={() => handleSelectMedia(item)}
              className="group cursor-pointer overflow-hidden rounded-card border border-border bg-bg-soft text-left transition-colors hover:border-accent"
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
                <p className="line-clamp-1 text-xs font-semibold text-ink group-hover:text-accent">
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

      {/* Link Helper Dialog */}
      <dialog
        ref={linkDialogRef}
        aria-labelledby={linkDialogTitleId}
        className="m-auto w-11/12 max-w-md rounded-card border border-border bg-white p-6 text-ink shadow-xl backdrop:bg-ink/50"
      >
        <form onSubmit={confirmInsertLink} className="space-y-4">
          <h2 id={linkDialogTitleId} className="font-heading text-lg font-bold">
            Insert Safe Link
          </h2>
          <Input
            label="Anchor Label"
            value={linkTextInput}
            placeholder="website development packages"
            onChange={(e) => setLinkTextInput(e.target.value)}
          />
          <Input
            label="Path or HTTPS URL"
            value={linkHrefInput}
            placeholder="/services/website-development"
            onChange={(e) => setLinkHrefInput(e.target.value)}
          />
          <div className="flex flex-wrap gap-1.5">
            {SERVICES.slice(0, 6).map((svc) => (
              <button
                key={svc.slug}
                type="button"
                onClick={() => {
                  setLinkHrefInput(`/services/${svc.slug}`);
                  if (!linkTextInput.trim()) setLinkTextInput(svc.title);
                }}
                className="cursor-pointer rounded border border-border bg-bg-soft px-2 py-1 text-[11px] font-medium text-ink hover:border-accent"
              >
                {svc.title}
              </button>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => linkDialogRef.current?.close()}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Insert Link
            </Button>
          </div>
        </form>
      </dialog>

      {restoreTarget && (
        <ConfirmDialog
          title="Restore this revision?"
          description={`Replace current headline, excerpt, content, SEO title, and meta description with the snapshot saved on ${formatIstTimestamp(restoreTarget.createdAt)}? Your current state will also be saved as a revision before restoring.`}
          loading={pending}
          onCancel={() => setRestoreTarget(null)}
          onConfirm={confirmRestoreRevision}
        />
      )}

      {toastMsg && <Toast message={toastMsg} dismiss={() => setToastMsg("")} />}
    </div>
  );
}
