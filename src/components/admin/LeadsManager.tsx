"use client";
import { useEffect, useState, useTransition } from "react";
import type { Lead } from "@prisma/client";
import { updateLeadStatus } from "@/actions/leads";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { DataTable } from "./DataTable";

const statuses = ["NEW", "CONTACTED", "WON", "LOST"] as const;
function exportCsv(leads: Lead[]) {
  const keys = [
    "name",
    "email",
    "phone",
    "company",
    "businessType",
    "serviceInterest",
    "planSlug",
    "budget",
    "message",
    "source",
    "status",
    "notes",
    "createdAt",
  ] as const;
  const lines = [
    keys,
    ...leads.map((l) =>
      keys.map((k) =>
        k === "createdAt" ? l.createdAt.toISOString() : (l[k] ?? ""),
      ),
    ),
  ];
  const csv = lines
    .map((line) =>
      line
        .map((value) => {
          const safe = /^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
          return '"' + safe.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "webspark360-leads.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function LeadsManager({
  leads,
  initialStatus,
}: {
  leads: Lead[];
  initialStatus: string;
}) {
  const [filter, setFilter] = useState(initialStatus);
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState("");
  const [brief, setBrief] = useState(false);
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState("");
  const filtered = leads.filter(
    (l) =>
      (filter === "ALL" || l.status === filter) &&
      [l.name, l.email, l.phone, l.company, l.serviceInterest, l.planSlug]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    if (current) document.getElementById("lead-editor")?.focus();
  }, [current]);
  const lead = leads.find((l) => l.id === current);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-4">
        <h1 className="section-title">Leads</h1>
        <Button disabled={!filtered.length} onClick={() => exportCsv(filtered)}>
          Export CSV ({filtered.length})
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Input
          label="Search leads"
          type="search"
          placeholder="Name, phone, company, plan or service"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          label="Filter status"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="ALL">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      </div>
      <DataTable
        headers={["Contact", "Request", "Status", "Actions"]}
        rows={filtered.map((l) => ({
          id: l.id,
          cells: [
            <div key="name">
              <strong>{l.name}</strong>
              <p>{l.email}</p>
              <p>{l.phone}</p>
            </div>,
            <div key="service">
              {l.serviceInterest}
              <p>
                {l.planSlug} {l.budget}
              </p>
            </div>,
            <span
              key="status"
              className={
                "rounded-full border border-ink px-2 py-1 text-xs font-semibold " +
                (l.status === "NEW" ? "bg-sun" : "bg-white")
              }
            >
              {l.status}
            </span>,
            <Button
              key="open"
              variant="ghost"
              onClick={() => {
                setCurrent(l.id);
                setBrief(false);
              }}
            >
              Review
            </Button>,
          ],
        }))}
      />
      {lead && (
        <section
          id="lead-editor"
          tabIndex={-1}
          key={lead.id}
          className="space-y-4 rounded-card border border-ink bg-white p-5 wrap-anywhere"
        >
          <div className="flex flex-wrap items-center justify-between">
            <h2 className="text-2xl font-bold">{lead.name}</h2>
            <Button variant="ghost" onClick={() => setCurrent("")}>
              Close
            </Button>
          </div>
          <p>
            {[lead.company, lead.businessType, lead.email, lead.phone]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="whitespace-pre-line">{lead.message}</p>
          <p className="text-sm">
            {lead.createdAt.toLocaleDateString("en-IN")} · {lead.source}
          </p>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              start(async () => {
                const result = await updateLeadStatus(lead.id, {
                  status: data.get("status") as Lead["status"],
                  notes: String(data.get("notes") || ""),
                });
                setNotice(result.error || "Lead updated");
              });
            }}
          >
            <Select
              label="Lead status"
              name="status"
              defaultValue={lead.status}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
            <Textarea
              label="Internal notes"
              rows={4}
              name="notes"
              maxLength={8000}
              defaultValue={lead.notes || ""}
            />
            <div className="flex flex-wrap gap-4">
              <Button type="submit" disabled={pending}>
                Save lead
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setBrief(!brief)}
              >
                Create quotation
              </Button>
            </div>
          </form>
          {brief && (
            <div className="space-y-3 rounded-input bg-cream p-4">
              <h3 className="text-xl font-bold">Quotation brief</h3>
              <p>
                Copy these details for a manual quotation. The quotation editor
                is pending. No quotation has been issued.
              </p>
              <Textarea
                label="Client requirements"
                readOnly
                rows={6}
                value={[
                  lead.company,
                  lead.name,
                  lead.email,
                  lead.phone,
                  lead.serviceInterest,
                  lead.planSlug,
                  lead.budget,
                  lead.message,
                ]
                  .filter(Boolean)
                  .join("\n")}
              />
            </div>
          )}
        </section>
      )}
      {notice && <Toast message={notice} dismiss={() => setNotice("")} />}
    </div>
  );
}
