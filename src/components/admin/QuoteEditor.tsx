"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { saveDraft } from "@/actions/quotations";
import {
  calculate,
  formatINR,
  type Draft,
  type PackageOption,
  type Split,
} from "@/lib/quotation";

function applyPlan(draft: Draft, plan?: PackageOption): Draft {
  if (!plan) return draft;
  return {
    ...draft,
    planId: plan.id,
    scope: plan.scope,
    structure: plan.structure,
    deliveryMinDays: plan.deliveryMinDays,
    deliveryMaxDays: plan.deliveryMaxDays,
    deliveryOpenEnded: plan.deliveryOpenEnded,
    items: [
      {
        description: plan.name + " website package",
        qty: 1,
        amount: plan.price,
      },
    ],
  };
}
const panel = "space-y-5 rounded-card border border-ink bg-white p-5";
export function QuoteEditor({
  initial,
  plans,
  split,
}: {
  initial: Draft;
  plans: PackageOption[];
  split: Split;
}) {
  const [draft, setDraft] = useState(() =>
    initial.id
      ? initial
      : applyPlan(
          initial,
          plans.find((p) => p.id === initial.planId),
        ),
  );
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();
  const { total, milestones } = calculate(draft.items, split);
  const update = (fields: Partial<Draft>) =>
    setDraft((d) => ({ ...d, ...fields }));
  function change(index: number, key: string, value: string | number) {
    update({
      items: draft.items.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    });
  }
  return (
    <form
      className="grid items-start gap-6 xl:grid-cols-[1fr_19rem]"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        start(async () => {
          const response = await saveDraft(draft);
          if ("error" in response) setError(response.error);
          else router.replace("/admin/quotes/" + response.id);
        });
      }}
    >
      <fieldset disabled={pending} className="min-w-0 space-y-6">
        <section className={panel}>
          <h2 className="text-2xl font-bold">Prepared for</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                "company",
                "contact",
                "title",
                "email",
                "phone",
                "address",
              ] as const
            ).map((k, i) => (
              <Input
                key={k}
                name={k}
                label={
                  [
                    "Company",
                    "Contact person *",
                    "Job title",
                    "Email *",
                    "Phone",
                    "Address",
                  ][i]
                }
                type={k === "email" ? "email" : "text"}
                required={k === "contact" || k === "email"}
                value={draft[k]}
                onChange={(e) => update({ [k]: e.target.value })}
              />
            ))}
          </div>
        </section>
        <section className={panel}>
          <h2 className="text-2xl font-bold">Scope and delivery</h2>
          <Select
            label="Website package *"
            name="planId"
            required
            value={draft.planId}
            onChange={(e) => {
              const plan = plans.find((p) => p.id === e.target.value);
              if (
                plan &&
                (!draft.items.length ||
                  window.confirm(
                    "Replace scope, delivery and line items with this plan’s defaults?",
                  ))
              )
                setDraft(applyPlan(draft, plan));
            }}
          >
            <option value="" disabled>
              Select a plan
            </option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {formatINR(p.price)}
              </option>
            ))}
          </Select>
          <Textarea
            label="Deliverables *"
            required
            rows={6}
            value={draft.scope}
            onChange={(e) => update({ scope: e.target.value })}
          />
          <Textarea
            label="Website structure *"
            required
            rows={4}
            value={draft.structure}
            onChange={(e) => update({ structure: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {(["deliveryMinDays", "deliveryMaxDays", "validity"] as const).map(
              (k, i) => (
                <Input
                  key={k}
                  label={
                    [
                      "Min. working days",
                      "Max. working days",
                      "Validity (days)",
                    ][i]
                  }
                  name={k}
                  type="number"
                  min={1}
                  required
                  value={draft[k] || ""}
                  onChange={(e) => update({ [k]: Number(e.target.value) })}
                />
              ),
            )}
          </div>
          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={draft.deliveryOpenEnded}
              onChange={(e) => update({ deliveryOpenEnded: e.target.checked })}
            />
            Show + after maximum delivery days
          </label>
          <Textarea
            label="Client-facing notes"
            rows={3}
            value={draft.notes}
            onChange={(e) => update({ notes: e.target.value })}
          />
        </section>
        <section className={panel}>
          <h2 className="text-2xl font-bold">Investment</h2>
          {draft.items.map((item, i) => (
            <div key={i} className="space-y-3 border-t border-ink/20 pt-4">
              <Input
                required
                label={"Line " + (i + 1)}
                maxLength={180}
                value={item.description}
                onChange={(e) => change(i, "description", e.target.value)}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  required
                  label="Quantity"
                  type="number"
                  min={1}
                  value={item.qty || ""}
                  onChange={(e) => change(i, "qty", Number(e.target.value))}
                />
                <Input
                  required
                  label="Unit price (₹)"
                  type="number"
                  min={0}
                  value={item.amount}
                  onChange={(e) => change(i, "amount", Number(e.target.value))}
                />
              </div>
              <div className="flex items-center justify-between">
                <strong>{formatINR(item.qty * item.amount)}</strong>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={draft.items.length === 1}
                  onClick={() =>
                    update({ items: draft.items.filter((_, j) => i !== j) })
                  }
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            disabled={draft.items.length >= 50}
            onClick={() =>
              update({
                items: [...draft.items, { description: "", qty: 1, amount: 0 }],
              })
            }
          >
            Add line
          </Button>
        </section>
      </fieldset>
      <aside className={panel + " xl:sticky xl:top-5"}>
        <h2 className="text-xl font-bold">Total investment</h2>
        <p className="font-heading text-4xl font-bold">{formatINR(total)}</p>
        {milestones.map((m) => (
          <div key={m.label} className="border-t border-ink/20 pt-3 text-sm">
            <p>
              {m.label} · {m.percent}%
            </p>
            <strong>{formatINR(m.amount)}</strong>
          </div>
        ))}
        <p className="text-sm">
          Saving uses the current business settings and terms. Review the PDF
          before sending.
        </p>
        {error && (
          <p role="alert" className="rounded-input bg-sun p-3">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Saving…" : "Save draft"}
        </Button>
      </aside>
    </form>
  );
}
