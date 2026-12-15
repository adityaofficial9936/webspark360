"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PlanFinder() {
  const [type, setType] = useState<"one" | "biz" | "cms" | "crm">("biz");
  const [selfEdit, setSelfEdit] = useState(false);
  const [needsPortal, setNeedsPortal] = useState(false);

  const recommended =
    type === "crm" || needsPortal
      ? { slug: "elite", name: "Elite", reason: "Best for custom CRM, role-based login, and workflows." }
      : type === "cms" || selfEdit
      ? { slug: "premium", name: "Premium", reason: "Includes database, CMS, and admin dashboard." }
      : type === "one"
      ? { slug: "starter", name: "Starter", reason: "Fast single-page launch in 5–7 working days." }
      : { slug: "professional", name: "Professional", reason: "Ideal 5-page business website with technical SEO." };

  return (
    <div className="rounded-card border border-border bg-bg-soft p-6 shadow-sm sm:p-8">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            PLAN FINDER
          </p>
          <h3 className="font-heading text-xl font-bold text-text">
            Not sure which plan fits?
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              aria-label="What do you need?"
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
              className="h-11 rounded-btn border border-border bg-bg px-3 text-sm text-text"
            >
              <option value="one">One-page site</option>
              <option value="biz">Business website</option>
              <option value="cms">Website with CMS/admin</option>
              <option value="crm">CRM or custom app</option>
            </select>
            <label className="flex h-11 items-center gap-2 rounded-btn border border-border bg-bg px-3 text-sm text-text">
              <input
                type="checkbox"
                checked={selfEdit}
                onChange={(e) => setSelfEdit(e.target.checked)}
                className="accent-accent"
              />
              Update content myself
            </label>
            <label className="flex h-11 items-center gap-2 rounded-btn border border-border bg-bg px-3 text-sm text-text">
              <input
                type="checkbox"
                checked={needsPortal}
                onChange={(e) => setNeedsPortal(e.target.checked)}
                className="accent-accent"
              />
              Payments / user login
            </label>
          </div>
        </div>

        <div className="rounded-card border border-border bg-bg p-5 lg:col-span-4">
          <p className="font-mono text-xs text-muted">RECOMMENDED</p>
          <p className="mt-1 font-heading text-2xl font-bold text-accent">{recommended.name}</p>
          <p className="mt-1 text-xs text-muted">{recommended.reason}</p>
          <Button asChild size="sm" className="mt-4 w-full">
            <Link href={`/contact?plan=${recommended.slug}`}>Get this plan</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
