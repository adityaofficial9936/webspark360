"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Copy, ImagePlus, Link2, Sparkles, Trash2, Upload } from "lucide-react";
import { deleteMediaAssetAction, saveMediaAssetAction } from "@/actions/blog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { REPO_MEDIA_CATALOG } from "@/config/blog";

export interface MediaAssetRow {
  id: string;
  url: string;
  altText: string;
  caption: string | null;
  source: string;
  sizeBytes: number | null;
  mimeType: string | null;
}

export function MediaLibraryClient({
  assets,
  canDelete,
  schemaReady,
}: {
  assets: MediaAssetRow[];
  canDelete: boolean;
  schemaReady: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const [extUrl, setExtUrl] = useState("");
  const [extAlt, setExtAlt] = useState("");
  const [extCaption, setExtCaption] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetRow | null>(null);

  async function handleFileUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadFile) {
      setErrorMsg("Choose a WebP, PNG, or JPEG file under 2 MB.");
      return;
    }
    setErrorMsg("");
    const fd = new FormData();
    fd.append("file", uploadFile);
    fd.append("altText", uploadAlt);
    if (uploadCaption.trim()) fd.append("caption", uploadCaption.trim());

    startTransition(async () => {
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json.error || "Upload failed.");
        return;
      }
      setUploadFile(null);
      setUploadAlt("");
      setUploadCaption("");
      setToastMsg(`Uploaded ${json.url}`);
      router.refresh();
    });
  }

  function handleSaveExternal(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    startTransition(async () => {
      const res = await saveMediaAssetAction({
        url: extUrl,
        altText: extAlt,
        caption: extCaption,
        source: extUrl.startsWith("/") ? "repo" : "external",
      });
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setExtUrl("");
      setExtAlt("");
      setExtCaption("");
      setToastMsg("Media asset registered with alt text.");
      router.refresh();
    });
  }

  function syncRepoCatalog() {
    setErrorMsg("");
    startTransition(async () => {
      for (const item of REPO_MEDIA_CATALOG) {
        await saveMediaAssetAction({
          url: item.url,
          altText: item.altText,
          caption: item.caption,
          source: "repo",
        });
      }
      setToastMsg("Repo product visuals registered in Media Library.");
      router.refresh();
    });
  }

  function copyMarkdown(item: MediaAssetRow) {
    const cap = item.caption ? ` "${item.caption.replace(/"/g, "'")}"` : "";
    const snippet = `![${item.altText}](${item.url}${cap})`;
    navigator.clipboard?.writeText(snippet);
    setToastMsg("Copied Markdown image snippet.");
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    startTransition(async () => {
      const res = await deleteMediaAssetAction(id);
      setDeleteTarget(null);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Asset record removed.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">Media Library</h1>
          <p className="mt-1 text-sm text-muted">
            Store curated image metadata, descriptive alt text, and reusable article captions without bloating PostgreSQL with binary blobs.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending || !schemaReady}
          onClick={syncRepoCatalog}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Import Existing Repo Visuals
        </Button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-btn border border-danger/40 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-border bg-white p-5 shadow-xs">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
            <Upload className="h-4 w-4 text-accent" aria-hidden="true" />
            Upload Image (Local / Writable FS, max 2 MB)
          </h2>
          <p className="mt-1 text-xs text-muted">
            Accepts WebP, PNG, or JPEG validated by binary magic bytes. On read-only production serverless environments, commit assets to <code className="font-mono">public/images/blog/</code> or register an HTTPS asset on the right.
          </p>
          <form onSubmit={handleFileUpload} className="mt-4 space-y-3">
            <div>
              <label htmlFor="blog-media-file" className="mb-1.5 block text-sm font-medium text-ink">
                Image File
              </label>
              <input
                id="blog-media-file"
                type="file"
                accept="image/webp,image/png,image/jpeg"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="block w-full rounded-btn border border-border bg-bg-soft px-3 py-2 text-xs text-ink"
              />
            </div>
            <Input
              label="Descriptive Alt Text (required)"
              value={uploadAlt}
              placeholder="Next.js website architecture screenshot showing mobile and desktop views"
              onChange={(e) => setUploadAlt(e.target.value)}
            />
            <Input
              label="Caption (optional)"
              value={uploadCaption}
              placeholder="WebSpark360 responsive web layout"
              onChange={(e) => setUploadCaption(e.target.value)}
            />
            <Button type="submit" size="sm" disabled={pending || !schemaReady}>
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              Upload &amp; Register
            </Button>
          </form>
        </section>

        <section className="rounded-card border border-border bg-white p-5 shadow-xs">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
            <Link2 className="h-4 w-4 text-accent" aria-hidden="true" />
            Register Repo Path or HTTPS Image URL
          </h2>
          <p className="mt-1 text-xs text-muted">
            Register any <code className="font-mono">/images/...</code> repo file or trusted <code className="font-mono">https://</code> CDN asset URL.
          </p>
          <form onSubmit={handleSaveExternal} className="mt-4 space-y-3">
            <Input
              label="Image Path or HTTPS URL"
              value={extUrl}
              placeholder="/images/services/website-development.webp"
              onChange={(e) => setExtUrl(e.target.value)}
            />
            <Input
              label="Descriptive Alt Text (required)"
              value={extAlt}
              placeholder="Laptop showing business website and mobile screen"
              onChange={(e) => setExtAlt(e.target.value)}
            />
            <Input
              label="Caption (optional)"
              value={extCaption}
              placeholder="Figure caption shown below image"
              onChange={(e) => setExtCaption(e.target.value)}
            />
            <Button type="submit" variant="secondary" size="sm" disabled={pending || !schemaReady}>
              Save Media Record
            </Button>
          </form>
        </section>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="overflow-hidden rounded-card border border-border bg-white shadow-xs"
          >
            <div className="relative aspect-[16/10] w-full bg-bg-soft">
              <Image
                src={asset.url}
                alt={asset.altText}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <div className="space-y-2 p-4">
              <p className="text-sm font-semibold text-ink">{asset.altText}</p>
              {asset.caption && (
                <p className="text-xs text-muted">{asset.caption}</p>
              )}
              <p className="truncate font-mono text-[11px] text-accent">
                {asset.url}
              </p>
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => copyMarkdown(asset)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-btn border border-border px-2.5 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Markdown
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(asset)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-btn border border-border px-2 py-1 text-xs text-danger hover:border-danger"
                    aria-label={`Delete media ${asset.altText}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {assets.length === 0 && (
          <div className="rounded-card border border-border bg-white p-8 text-center sm:col-span-2 lg:col-span-3">
            <p className="text-sm text-muted">
              No custom media records saved yet. Use &quot;Import Existing Repo Visuals&quot; or upload an image above.
            </p>
          </div>
        )}
      </section>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete media record?"
          description={`Remove "${deleteTarget.url}" from the Media Library? Existing Markdown references using this path will remain unchanged.`}
          loading={pending}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}

      {toastMsg && <Toast message={toastMsg} dismiss={() => setToastMsg("")} />}
    </div>
  );
}
