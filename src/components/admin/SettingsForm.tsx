"use client";
import { useState, useTransition } from "react";
import { updateSettings } from "@/actions/settings";
import {
  settingGroups,
  settingHints,
  settingLabels,
  settingPlaceholders,
} from "@/lib/admin-settings";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";

export function SettingsForm({ values }: { values: Record<string, string> }) {
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      className="max-w-4xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setError("");
        setNotice("");
        start(async () => {
          const result = await updateSettings(form);
          if (result.error) setError(result.error);
          else setNotice("Settings saved");
        });
      }}
    >
      <h1 className="section-title">Settings</h1>
      {settingGroups.map(([title, keys]) => (
        <section
          key={title}
          className="rounded-card border border-ink bg-white p-5"
        >
          <h2 className="mb-4 text-2xl font-bold">{title}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {keys.map((key) => {
              const lower = key.toLowerCase();
              const hint = settingHints[key];
              const hintId = hint ? `${key}-hint` : undefined;
              const type = lower.includes("email")
                ? "email"
                : title === "Social profiles"
                  ? "url"
                  : lower.includes("phone") || lower.includes("whatsapp")
                    ? "tel"
                    : "text";
              return (
                <div key={key} className="space-y-1">
                  <Input
                    label={settingLabels[key]}
                    type={type}
                    name={key}
                    placeholder={settingPlaceholders[key]}
                    aria-describedby={hintId}
                    defaultValue={values[key] ?? ""}
                  />
                  {hint && (
                    <p id={hintId} className="text-xs leading-snug text-muted">
                      {hint}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="taxEnabled"
          defaultChecked={values.taxEnabled === "true"}
          className="size-5 accent-ink"
        />{" "}
        Enable tax on quotations and invoices
      </label>
      {error && (
        <p role="alert" className="font-semibold">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </Button>
      {notice && <Toast message={notice} dismiss={() => setNotice("")} />}
    </form>
  );
}
