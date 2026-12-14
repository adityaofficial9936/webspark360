"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPost, deletePost } from "@/actions/blog";

interface PostRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  isPublished: boolean;
}

export function BlogManager({ initialPosts }: { initialPosts: PostRow[] }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    isPublished: true,
    seoTitle: "",
    seoDescription: "",
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await createPost(form);
    setLoading(false);
    setCreating(false);
    setForm({ title: "", slug: "", excerpt: "", content: "", isPublished: true, seoTitle: "", seoDescription: "" });
    router.refresh();
  }

  async function handleDelete(id: string) {
    await deletePost(id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy">Blog Posts</h1>
          <p className="text-sm text-slate-600">Published posts appear on /blog and in sitemap.xml.</p>
        </div>
        <Button onClick={() => setCreating(!creating)} className="bg-electric text-white">
          <Plus className="mr-2 h-4 w-4" /> New Post
        </Button>
      </div>

      {creating && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              required
              placeholder="Post Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Slug (e.g. nextjs-seo-guide)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            required
            placeholder="Excerpt"
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={5}
            placeholder="Article Content"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Publish immediately
          </label>
          <Button type="submit" disabled={loading} className="bg-electric text-white">
            {loading ? "Saving..." : "Save Post"}
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-coolgray text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialPosts.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium text-navy">{p.title}</td>
                <td className="px-4 py-3 text-slate-600">{p.slug}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${p.isPublished ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {p.isPublished ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => handleDelete(p.id)} className="text-slate-600 hover:text-red-600" aria-label="Delete post">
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
