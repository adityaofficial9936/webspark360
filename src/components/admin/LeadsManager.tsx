"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateLeadStatus } from "@/actions/leads";

interface LeadRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  serviceInterest: string | null;
  budget: string | null;
  message: string;
  status: "NEW" | "CONTACTED" | "WON" | "LOST";
  source: string | null;
  notes: string | null;
  createdAt: string;
}

export function LeadsManager({ initialLeads }: { initialLeads: LeadRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = initialLeads.filter((l) => {
    const matchesStatus = statusFilter === "ALL" || l.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      (l.serviceInterest || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  async function handleStatusChange(id: string, status: LeadRow["status"]) {
    await updateLeadStatus(id, { status });
    router.refresh();
  }

  function exportCsv() {
    const headers = ["Name", "Email", "Phone", "Company", "Service", "Budget", "Status", "Source", "CreatedAt"];
    const rows = filtered.map((l) => [
      l.name,
      l.email,
      l.phone || "",
      l.company || "",
      l.serviceInterest || "",
      l.budget || "",
      l.status,
      l.source || "",
      l.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "webspark360-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy">Leads</h1>
          <p className="text-sm text-slate-600">Track quote requests and update pipeline status.</p>
        </div>
        <Button onClick={exportCsv} variant="outline">
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          placeholder="Search name, email, or service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Statuses</option>
          <option value="NEW">NEW</option>
          <option value="CONTACTED">CONTACTED</option>
          <option value="WON">WON</option>
          <option value="LOST">LOST</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-coolgray text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Service &amp; Budget</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-navy">{l.name}</p>
                  {l.company && <p className="text-xs text-slate-500">{l.company}</p>}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  <p>{l.email}</p>
                  {l.phone && <p className="text-xs">{l.phone}</p>}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  <p>{l.serviceInterest || "—"}</p>
                  {l.budget && <p className="text-xs text-slate-500">{l.budget}</p>}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={l.status}
                    onChange={(e) =>
                      handleStatusChange(l.id, e.target.value as LeadRow["status"])
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="WON">WON</option>
                    <option value="LOST">LOST</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
