"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import type { Lead } from "@prisma/client";
import { PlusCircle, MapPin } from "lucide-react";
import { updateOwnFieldLead } from "@/actions/sales-leads";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";

const statuses = ["NEW", "CONTACTED", "WON", "LOST"] as const;

export function MyLeadsManager({
  leads,
  isAdmin,
}: {
  leads: (Lead & { salesperson?: { name: string } | null })[];
  isAdmin: boolean;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState("");
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState("");

  const filtered = leads.filter(
    (l) =>
      (statusFilter === "ALL" || l.status === statusFilter) &&
      [
        l.name,
        l.company,
        l.phone,
        l.location,
        l.businessType,
        l.serviceInterest,
        l.planSlug,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  const activeLead = leads.find((l) => l.id === selectedId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">
            {isAdmin ? "All Field Leads" : "My Client Leads"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Track follow-ups, update deal statuses, and manage meeting notes.
          </p>
        </div>
        <Button asChild>
          <Link href="/sales/new-lead">
            <PlusCircle className="h-4 w-4" />
            New Client Lead
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Input
          label="Search leads"
          type="search"
          placeholder="Client name, shop, phone, area or service"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          label="Filter status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-card border border-border bg-bg p-10 text-center">
          <p className="font-heading text-lg font-bold text-text">
            No matching leads yet
          </p>
          <p className="mt-1 text-sm text-muted">
            Start capturing client requirements from your meetings.
          </p>
          <Button asChild className="mt-5">
            <Link href="/sales/new-lead">Add First Client Lead</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-col justify-between rounded-card border border-border bg-bg p-5 shadow-sm transition-colors hover:border-accent/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-text">
                      {lead.company || lead.name}
                    </h2>
                    <p className="text-xs text-muted">
                      {lead.name}
                      {lead.phone ? ` · ${lead.phone}` : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      lead.status === "WON"
                        ? "border-success/30 bg-success/10 text-success"
                        : lead.status === "NEW"
                          ? "border-accent/30 bg-accent/10 text-accent"
                          : "border-border bg-bg-soft text-muted"
                    }`}
                  >
                    {lead.status}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                  {lead.businessType && (
                    <span className="rounded-full bg-bg-soft px-2.5 py-1 font-medium text-text/80">
                      {lead.businessType}
                    </span>
                  )}
                  {lead.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-accent" />
                      {lead.location}
                    </span>
                  )}
                </div>

                {lead.serviceInterest && (
                  <p className="mt-3 text-sm font-medium text-text">
                    {lead.serviceInterest}
                  </p>
                )}
                {lead.budget && (
                  <p className="mt-1 text-xs text-muted">
                    Budget: {lead.budget}
                  </p>
                )}
                {isAdmin && lead.salesperson?.name && (
                  <p className="mt-2 text-xs font-semibold text-accent">
                    Submitted by: {lead.salesperson.name}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <span className="text-xs text-muted">
                  {lead.createdAt.toLocaleDateString("en-IN")}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedId(lead.id)}
                >
                  Update / Notes
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeLead && (
        <section
          key={activeLead.id}
          className="space-y-4 rounded-card border border-accent/40 bg-bg p-6 shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-xl font-bold text-text">
                {activeLead.company || activeLead.name}
              </h2>
              <p className="text-xs text-muted">
                {[
                  activeLead.name,
                  activeLead.phone,
                  activeLead.email !== "no-email@field-lead.local"
                    ? activeLead.email
                    : null,
                  activeLead.location,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSelectedId("")}>
              Close
            </Button>
          </div>

          <p className="whitespace-pre-line rounded-btn bg-bg-soft p-3.5 text-sm text-text/90">
            {activeLead.message}
          </p>

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              start(async () => {
                const res = await updateOwnFieldLead(activeLead.id, {
                  status: fd.get("status") as Lead["status"],
                  notes: String(fd.get("notes") || ""),
                });
                setNotice(res.error || "Lead updated!");
                if (!res.error) setSelectedId("");
              });
            }}
          >
            <Select
              label="Status"
              name="status"
              defaultValue={activeLead.status}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
            <Textarea
              label="Follow-up notes"
              name="notes"
              rows={3}
              defaultValue={activeLead.notes || ""}
            />
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </section>
      )}

      {notice && <Toast message={notice} dismiss={() => setNotice("")} />}
    </div>
  );
}
