"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FolderPlus, Layers, Sparkles, Tag, Trash2 } from "lucide-react";
import {
  deleteBlogTagAction,
  saveBlogCategoryAction,
  seedDefaultBlogCategoriesAction,
} from "@/actions/blog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { Input, Select, Textarea } from "@/components/ui/input";
import { SERVICES } from "@/config/services";
import { slugifyText } from "@/lib/blog-workflow";

export interface CategoryAdminRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  serviceSlug: string | null;
  sortOrder: number;
  isActive: boolean;
  publishedCount: number;
  isIndexable: boolean;
}

export interface TagAdminRow {
  id: string;
  name: string;
  slug: string;
  postCount: number;
}

export function CategoriesTagsClient({
  categories,
  tags,
  canDeleteTags,
  canManageCategories,
  schemaReady,
}: {
  categories: CategoryAdminRow[];
  tags: TagAdminRow[];
  canDeleteTags: boolean;
  canManageCategories: boolean;
  schemaReady: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editId, setEditId] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [serviceSlug, setServiceSlug] = useState("");
  const [sortOrder, setSortOrder] = useState(categories.length + 1);
  const [isActive, setIsActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [deleteTagTarget, setDeleteTagTarget] = useState<TagAdminRow | null>(null);

  function loadCategoryForEdit(cat: CategoryAdminRow) {
    setEditId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || "");
    setServiceSlug(cat.serviceSlug || "");
    setSortOrder(cat.sortOrder);
    setIsActive(cat.isActive);
    setErrorMsg("");
  }

  function resetForm() {
    setEditId("");
    setName("");
    setSlug("");
    setDescription("");
    setServiceSlug("");
    setSortOrder(categories.length + 1);
    setIsActive(true);
    setErrorMsg("");
  }

  function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    startTransition(async () => {
      const res = await saveBlogCategoryAction({
        id: editId || undefined,
        name,
        slug,
        description,
        serviceSlug,
        sortOrder,
        isActive,
      });
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      resetForm();
      setToastMsg("Category saved.");
      router.refresh();
    });
  }

  function handleSeedDefaults() {
    setErrorMsg("");
    startTransition(async () => {
      const res = await seedDefaultBlogCategoriesAction();
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Approved WebSpark360 categories synced safely.");
      router.refresh();
    });
  }

  function confirmDeleteTag() {
    if (!deleteTagTarget) return;
    const tid = deleteTagTarget.id;
    startTransition(async () => {
      const res = await deleteBlogTagAction(tid);
      setDeleteTagTarget(null);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Tag removed.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            Categories &amp; Tags
          </h1>
          <p className="mt-1 text-sm text-muted">
            Category archives automatically stay <code className="font-mono text-xs">noindex</code> until they have at least 3 published articles.
          </p>
        </div>
        {canManageCategories && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || !schemaReady}
            onClick={handleSeedDefaults}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Seed 10 Approved Categories
          </Button>
        )}
      </div>

      {!canManageCategories && (
        <div className="rounded-card border border-border bg-white p-4 text-sm text-muted">
          Only administrators can create, edit, or seed SEO categories and remove tags. You can assign existing categories when writing article drafts.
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

      <div className="grid gap-6 lg:grid-cols-12">
        {canManageCategories && (
          <section className="rounded-card border border-border bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
            <FolderPlus className="h-4 w-4 text-accent" aria-hidden="true" />
            {editId ? "Edit Category" : "Add New Category"}
          </h2>
          <form onSubmit={handleSaveCategory} className="mt-4 space-y-4">
            <Input
              label="Category Name"
              value={name}
              placeholder="Website Development"
              onChange={(e) => {
                setName(e.target.value);
                if (!editId) setSlug(slugifyText(e.target.value));
              }}
            />
            <Input
              label="URL Slug"
              value={slug}
              placeholder="website-development"
              onChange={(e) => setSlug(slugifyText(e.target.value))}
            />
            <Textarea
              label="Archive Description"
              value={description}
              className="min-h-[80px]"
              placeholder="Practical guides on business websites..."
              onChange={(e) => setDescription(e.target.value)}
            />
            <Select
              label="Linked Commercial Service (optional)"
              value={serviceSlug}
              onChange={(e) => setServiceSlug(e.target.value)}
            >
              <option value="">None (General Guides)</option>
              {SERVICES.map((svc) => (
                <option key={svc.slug} value={svc.slug}>
                  {svc.title} (/services/{svc.slug})
                </option>
              ))}
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="number"
                label="Sort Order"
                value={String(sortOrder)}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              />
              <label className="mt-7 flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Active
              </label>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={pending || !schemaReady} className="flex-1">
                {editId ? "Update Category" : "Create Category"}
              </Button>
              {editId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </section>
        )}

        <section
          className={`rounded-card border border-border bg-white shadow-xs ${
            canManageCategories ? "lg:col-span-7" : "lg:col-span-12"
          }`}
        >
          <div className="border-b border-border px-4 py-3">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
              <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
              Categories ({categories.length})
            </h2>
          </div>
          <div className="divide-y divide-border">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{cat.name}</span>
                    <span className="font-mono text-xs text-muted">
                      /blog/category/{cat.slug}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        cat.isIndexable
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {cat.isIndexable
                        ? `Indexable (${cat.publishedCount} posts)`
                        : `Noindex (${cat.publishedCount}/3 posts)`}
                    </span>
                  </div>
                  {cat.serviceSlug && (
                    <p className="mt-0.5 text-xs text-accent">
                      Linked service: /services/{cat.serviceSlug}
                    </p>
                  )}
                </div>
                {canManageCategories && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => loadCategoryForEdit(cat)}
                  >
                    Edit
                  </Button>
                )}
              </div>
            ))}
            {categories.length === 0 && (
              <p className="p-6 text-sm text-muted">
                No categories added yet. Click &quot;Seed 10 Approved Categories&quot; to initialize the standard WebSpark360 hierarchy.
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-card border border-border bg-white p-5 shadow-xs">
        <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
          <Tag className="h-4 w-4 text-accent" aria-hidden="true" />
          Tags ({tags.length})
        </h2>
        <p className="mt-1 text-xs text-muted">
          Tags are created automatically when editing articles and help organize cross-category topics cleanly without creating thin tag archive URLs.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {tags.map((t) => (
            <div
              key={t.id}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-soft px-3 py-1 text-xs font-medium text-ink"
            >
              <span>
                #{t.name} ({t.postCount})
              </span>
              {canDeleteTags && (
                <button
                  type="button"
                  onClick={() => setDeleteTagTarget(t)}
                  className="cursor-pointer text-muted hover:text-danger"
                  aria-label={`Delete tag ${t.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          {tags.length === 0 && (
            <p className="text-sm text-muted">No tags saved yet.</p>
          )}
        </div>
      </section>

      {deleteTagTarget && (
        <ConfirmDialog
          title="Delete tag?"
          description={`Remove "#${deleteTagTarget.name}" from all posts? Existing article content stays untouched.`}
          loading={pending}
          onCancel={() => setDeleteTagTarget(null)}
          onConfirm={confirmDeleteTag}
        />
      )}

      {toastMsg && <Toast message={toastMsg} dismiss={() => setToastMsg("")} />}
    </div>
  );
}
