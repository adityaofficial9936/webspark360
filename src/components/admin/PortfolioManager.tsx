"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPortfolioItem, deletePortfolioItem } from "@/actions/portfolio";

interface PortfolioRow {
  id: string;
  title: string;
  slug: string;
  client: string;
  isFeatured: boolean;
}

export function PortfolioManager({ initialItems }: { initialItems: PortfolioRow[] }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    client: "",
    summary: "",
    results: "",
    isFeatured: true,
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await createPortfolioItem(form);
    setLoading(false);
    setCreating(false);
    setForm({ title: "", slug: "", client: "", summary: "", results: "", isFeatured: true });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy">Portfolio</h1>
          <p className="text-sm text-slate-600">Manage case studies displayed on the site.</p>
        </div>
        <Button onClick={() => setCreating(!creating)} className="bg-electric text-white">
          <Plus className="mr-2 h-4 w-4" /> Add Case Study
        </Button>
      </div>

      {creating && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input required placeholder="Project Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required placeholder="Client Name" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <textarea required rows={3} placeholder="Summary" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <textarea rows={2} placeholder="Results (optional)" value={form.results} onChange={(e) => setForm({ ...form, results: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
            Featured on Home page
          </label>
          <Button type="submit" disabled={loading} className="bg-electric text-white">
            {loading ? "Saving..." : "Save Case Study"}
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-coolgray text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialItems.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-medium text-navy">{item.title}</td>
                <td className="px-4 py-3 text-slate-600">{item.client}</td>
                <td className="px-4 py-3">{item.isFeatured ? "Yes" : "No"}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      await deletePortfolioItem(item.id);
                      router.refresh();
                    }}
                    className="text-slate-600 hover:text-red-600"
                    aria-label="Delete portfolio item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
