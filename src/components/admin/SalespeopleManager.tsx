"use client";

import { useState, useTransition } from "react";
import { UserPlus, KeyRound, CheckCircle2, Ban, Users } from "lucide-react";
import {
  createSalesperson,
  resetSalespersonPassword,
  toggleSalespersonActive,
} from "@/actions/salespeople";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { DataTable } from "./DataTable";

export interface SalespersonRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  totalLeads: number;
  wonLeads: number;
  newLeads: number;
}

export function SalespeopleManager({
  salespeople,
}: {
  salespeople: SalespersonRow[];
}) {
  const [showCreate, setShowCreate] = useState(salespeople.length === 0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [resetTarget, setResetTarget] = useState<SalespersonRow | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const [pending, start] = useTransition();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const activeCount = salespeople.filter((s) => s.isActive).length;
  const totalFieldLeads = salespeople.reduce((s, x) => s + x.totalLeads, 0);
  const totalWon = salespeople.reduce((s, x) => s + x.wonLeads, 0);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const res = await createSalesperson({ name, email, phone, password });
      if (res.error) {
        setError(res.error);
        return;
      }
      setNotice(`Salesperson account created for ${email}`);
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setShowCreate(false);
    });
  }

  function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    setError("");
    start(async () => {
      const res = await resetSalespersonPassword({
        id: resetTarget.id,
        password: newPassword,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setNotice(`Password updated for ${resetTarget.email}`);
      setResetTarget(null);
      setNewPassword("");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="section-title text-text">Sales Team</h1>
          <p className="mt-1 text-sm text-muted">
            Create email &amp; password logins for field salespeople and track their client leads.
          </p>
        </div>
        <Button onClick={() => setShowCreate((v) => !v)}>
          <UserPlus className="h-4 w-4" />
          {showCreate ? "Hide Form" : "Add Salesperson"}
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-border bg-bg p-5 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
            Active Salespeople
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-text">
            {activeCount}
            <span className="ml-1.5 text-sm font-medium text-muted">
              / {salespeople.length}
            </span>
          </p>
        </div>
        <div className="rounded-card border border-border bg-bg p-5 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
            Field Leads Submitted
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-accent">
            {totalFieldLeads}
          </p>
        </div>
        <div className="rounded-card border border-border bg-bg p-5 shadow-sm">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
            Deals Won
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-success">
            {totalWon}
          </p>
        </div>
      </div>

      {/* Add Salesperson Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-card border border-border bg-bg p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-accent" />
            <h2 className="font-heading text-lg font-bold text-text">
              Add New Salesperson
            </h2>
          </div>
          <p className="text-sm text-muted">
            They can log in at <code className="rounded bg-bg-soft px-1.5 py-0.5 font-mono text-xs text-text">/login</code> and will be taken straight to their Field Sales Dashboard (<code className="rounded bg-bg-soft px-1.5 py-0.5 font-mono text-xs text-text">/sales</code>).
          </p>
          {error && (
            <div className="rounded-btn border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
              {error}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name *"
              placeholder="e.g. Rahul Verma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Email ID (Login) *"
              type="email"
              placeholder="rahul@webspark360.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Mobile Number (10 digits)"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="9876543210"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
            />
            <Input
              label="Password (min 8 characters) *"
              type="text"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={pending}>
              {pending ? "Creating..." : "Create Salesperson Account"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowCreate(false);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Salespeople Table */}
      {salespeople.length === 0 ? (
        <div className="rounded-card border border-border bg-bg p-10 text-center">
          <p className="font-heading text-lg font-bold text-text">
            No salespeople added yet
          </p>
          <p className="mt-1 text-sm text-muted">
            Click &ldquo;Add Salesperson&rdquo; above to create your first field sales login.
          </p>
        </div>
      ) : (
        <DataTable
          headers={["Salesperson", "Performance", "Status", "Actions"]}
          rows={salespeople.map((sp) => ({
            id: sp.id,
            cells: [
              <div key="info">
                <strong className="text-text">{sp.name}</strong>
                <p className="text-xs text-muted">{sp.email}</p>
                {sp.phone && <p className="text-xs text-muted">{sp.phone}</p>}
              </div>,
              <div key="perf" className="text-sm">
                <span className="font-semibold text-text">
                  {sp.totalLeads} leads
                </span>
                <p className="text-xs text-muted">
                  {sp.newLeads} new · {sp.wonLeads} won
                </p>
              </div>,
              <span
                key="status"
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  sp.isActive
                    ? "border-success/30 bg-success/10 text-success"
                    : "border-danger/30 bg-danger/10 text-danger"
                }`}
              >
                {sp.isActive ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Active
                  </>
                ) : (
                  <>
                    <Ban className="h-3.5 w-3.5" /> Disabled
                  </>
                )}
              </span>,
              <div key="actions" className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setResetTarget(sp);
                    setNewPassword("");
                    setError("");
                  }}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Reset Password
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      const res = await toggleSalespersonActive(
                        sp.id,
                        !sp.isActive,
                      );
                      setNotice(
                        res.error ||
                          `${sp.name} ${!sp.isActive ? "activated" : "disabled"}`,
                      );
                    })
                  }
                >
                  {sp.isActive ? "Disable" : "Activate"}
                </Button>
              </div>,
            ],
          }))}
        />
      )}

      {/* Reset Password Panel */}
      {resetTarget && (
        <form
          onSubmit={handleReset}
          className="rounded-card border border-accent/35 bg-bg p-6 shadow-md space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-bold text-text">
                Reset Password — {resetTarget.name}
              </h2>
              <p className="text-xs text-muted">{resetTarget.email}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setResetTarget(null)}
            >
              Close
            </Button>
          </div>
          {error && (
            <div className="rounded-btn border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm text-danger">
              {error}
            </div>
          )}
          <div className="max-w-sm">
            <Input
              label="New Password (min 8 characters)"
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Updating..." : "Save New Password"}
          </Button>
        </form>
      )}

      {notice && <Toast message={notice} dismiss={() => setNotice("")} />}
    </div>
  );
}
