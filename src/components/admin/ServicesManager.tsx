"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { createService, updateService, deleteService } from "@/actions/services";

interface ServiceRow {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  startingPrice: number | null;
  isActive: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  sortOrder: number;
}

export function ServicesManager({ initialServices }: { initialServices: ServiceRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    shortDescription: "",
    content: "",
    startingPrice: "",
    isActive: true,
    seoTitle: "",
    seoDescription: "",
    sortOrder: "0",
  });

  function openCreate() {
    setEditing(null);
    setForm({
      title: "",
      slug: "",
      shortDescription: "",
      content: "",
      startingPrice: "",
      isActive: true,
      seoTitle: "",
      seoDescription: "",
      sortOrder: "0",
    });
    setCreating(true);
  }

  function openEdit(s: ServiceRow) {
    setCreating(false);
    setEditing(s);
    setForm({
      title: s.title,
      slug: s.slug,
      shortDescription: s.shortDescription,
      content: s.content,
      startingPrice: s.startingPrice?.toString() || "",
      isActive: s.isActive,
      seoTitle: s.seoTitle || "",
      seoDescription: s.seoDescription || "",
      sortOrder: s.sortOrder.toString(),
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const payload = {
      title: form.title,
      slug: form.slug,
      shortDescription: form.shortDescription,
      content: form.content,
      startingPrice: form.startingPrice ? Number(form.startingPrice) : null,
      isActive: form.isActive,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
      sortOrder: Number(form.sortOrder) || 0,
    };

    const res = editing
      ? await updateService(editing.id, payload)
      : await createService(payload);

    setLoading(false);
    if (res.error) {
      setMessage(res.error);
      return;
    }
    setCreating(false);
    setEditing(null);
    router.refresh();
  }

  async function handleDelete() {
    if (!deleteId) return;
    setLoading(true);
    await deleteService(deleteId);
    setLoading(false);
    setDeleteId(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy">Services</h1>
          <p className="text-sm text-slate-600">Manage services displayed on the public website.</p>
        </div>
        <Button onClick={openCreate} className="bg-electric text-white hover:bg-electric/90">
          <Plus className="mr-2 h-4 w-4" /> Add Service
        </Button>
      </div>

      {message && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {message}
        </div>
      )}

      {(creating || editing) && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-semibold text-navy">
            {editing ? `Edit: ${editing.title}` : "New Service"}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              required
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Slug (e.g. website-development)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Starting Price (INR)"
              value={form.startingPrice}
              onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            required
            placeholder="Short Description"
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={4}
            placeholder="Full Content"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active (visible on website)
          </label>
          <div className="flex gap-3">
            <Button type="submit" disabled={loading} className="bg-electric text-white">
              {loading ? "Saving..." : "Save Service"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-coolgray text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialServices.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium text-navy">{s.title}</td>
                <td className="px-4 py-3 text-slate-600">{s.slug}</td>
                <td className="px-4 py-3 text-slate-600">
                  {s.startingPrice ? `₹${s.startingPrice.toLocaleString("en-IN")}` : "—"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      s.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {s.isActive ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="inline-flex items-center text-slate-600 hover:text-electric"
                    aria-label="Edit service"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(s.id)}
                    className="inline-flex items-center text-slate-600 hover:text-red-600"
                    aria-label="Delete service"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Service"
        description="Are you sure you want to delete this service? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={loading}
      />
    </div>
  );
}
