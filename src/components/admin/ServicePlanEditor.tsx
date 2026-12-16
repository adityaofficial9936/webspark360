"use client";

import { useState, useTransition } from "react";
import { saveServicePlan } from "@/actions/catalog";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/plan-utils";

type Plan = {
  slug: string;
  title: string;
  startingPrice: number;
  shortDescription: string;
  bullets: string[];
};

export function ServicePlanEditor({ plan }: { plan: Plan }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <details className="rounded-card border border-border bg-bg p-4">
      <summary className="cursor-pointer font-semibold">
        {plan.title} · From {money(plan.startingPrice)}
      </summary>
      <form className="mt-5 space-y-4" onChange={() => setMessage("")}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          start(async () => {
            const result = await saveServicePlan(form);
            setMessage(result.error ?? "Plan saved");
          });
        }}>
        <fieldset disabled={pending} className="space-y-4">
          <input type="hidden" name="slug" value={plan.slug} />
          <Input id={plan.slug + "-price"} label="Starting price (₹)" name="startingPrice" type="number" min={0} max={999999999} required defaultValue={plan.startingPrice} />
          <Textarea id={plan.slug + "-summary"} label="Plan description" name="shortDescription" maxLength={500} required defaultValue={plan.shortDescription} />
          <Textarea id={plan.slug + "-features"} label="Deliverables (one per line, up to 12)" name="bullets" rows={5} required defaultValue={plan.bullets.join("\n")} />
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save plan"}</Button>
        </fieldset>
        <p role="status">{message}</p>
      </form>
    </details>
  );
}
