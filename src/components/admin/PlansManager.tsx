"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { createPlan, updatePlan, deletePlan } from "@/actions/plans";

interface PlanRow {
  id: string;
  name: string;
  price: number;
  billingType: "ONE_TIME" | "MONTHLY";
  description: string;
  features: string[];
  isPopular: boolean;
  isActive: boolean;
}

export function PlansManager({ initialPlans }: { initialPlans: PlanRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<PlanRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    price: "",
    billingType: "ONE_TIME" as "ONE_TIME" | "MONTHLY",
    description: "",
    featuresText: "",
    isPopular: false,
    isActive: true,
  });

  function openCreate() {
    setEditing(null);
    setForm({
      name: "",
      price: "",
      billingType: "ONE_TIME",
      description: "",
      featuresText: "",
      isPopular: false,
      isActive: true,
    });
    setCreating(true);
  }

  function openEdit(p: PlanRow) {
    setCreating(false);
    setEditing(p);
    setForm({
      name: p.name,
      price: p.price.toString(),
      billingType: p.billingType,
      description: p.description,
      featuresText: p.features.join("\n"),
      isPopular: p.isPopular,
      isActive: p.isActive,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const payload = {
      name: form.name,
      price: Number(form.price) || 0,
      billingType: form.billingType,
      description: form.description,
      features: form.featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
      isPopular: form.isPopular,
      isActive: form.isActive,
    };

    if (editing) {
      await updatePlan(editing.id, payload);
    } else {
      await createPlan(payload);
    }
    setLoading(false);
    setCreating(false);
    setEditing(null);
    router.refresh();
  }

  async function handleDelete() {
    if (!deleteId) return;
    setLoading(true);
    await deletePlan(deleteId);
    setLoading(false);
    setDeleteId(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy">Pricing Plans</h1>
          <p className="text-sm text-slate-600">Changes update the public pricing page immediately.</p>
        </div>
        <Button onClick={openCreate} className="bg-electric text-white hover:bg-electric/90">
          <Plus className="mr-2 h-4 w-4" /> Add Plan
        </Button>
      </div>

      {(creating || editing) && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-semibold text-navy">
            {editing ? `Edit: ${editing.name}` : "New Plan"}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="Plan Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              placeholder="Price (INR)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={form.billingType}
              onChange={(e) =>
                setForm({ ...form, billingType: e.target.value as "ONE_TIME" | "MONTHLY" })
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="ONE_TIME">One-Time</option>
              <option value="MONTHLY">Monthly</option>
            </select>
          </div>
          <input
            required
            placeholder="Short Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={4}
            placeholder="Features (one per line)"
            value={form.featuresText}
            onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPopular}
                onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
              />
              Mark as Popular
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Active
            </label>
          </div>
          <div className="flex gap-3">
            <Button type="submit" disabled={loading} className="bg-electric text-white">
              {loading ? "Saving..." : "Save Plan"}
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
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Billing</th>
              <th className="px-4 py-3">Popular</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialPlans.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium text-navy">{p.name}</td>
                <td className="px-4 py-3 text-slate-600">₹{p.price.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 text-slate-600">{p.billingType}</td>
                <td className="px-4 py-3">{p.isPopular ? "Yes" : "No"}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center text-slate-600 hover:text-electric"
                    aria-label="Edit plan"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(p.id)}
                    className="inline-flex items-center text-slate-600 hover:text-red-600"
                    aria-label="Delete plan"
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
        title="Delete Plan"
        description="Are you sure you want to delete this pricing plan?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={loading}
      />
    </div>
  );
}
