"use client";

import { useId, type ComponentProps } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldProps = { label?: string; error?: string };
type Control = { as: "input" } & ComponentProps<"input">
  | { as: "textarea" } & ComponentProps<"textarea">
  | { as: "select" } & ComponentProps<"select">;

function Field({ label, error, id, className, ...control }: FieldProps & Control) {
  const generated = useId();
  const fieldId = id || generated;
  const common = {
    id: fieldId,
    "aria-invalid": error ? true : control["aria-invalid"],
    "aria-describedby": [control["aria-describedby"], error && fieldId + "-error"].filter(Boolean).join(" ") || undefined,
    className: cn("min-h-11 w-full rounded-input border-2 border-ink bg-white px-3 py-2 text-ink focus:ring-2 focus:ring-coral focus:ring-offset-1", error && "border-coral-dark", className),
  };
  const { as, ...props } = control;
  return (
    <div className="space-y-2">
      {label && <label htmlFor={fieldId} className="block text-sm font-semibold">{label}</label>}
      {as === "input" ? <input {...props as ComponentProps<"input">} {...common} />
        : as === "textarea" ? <textarea {...props as ComponentProps<"textarea">} {...common} />
        : <select {...props as ComponentProps<"select">} {...common} />}
      {error && <p id={fieldId + "-error"} className="flex items-center gap-2 text-sm font-semibold text-ink">
        <AlertCircle className="size-5 shrink-0 text-coral-dark" />{error}
      </p>}
    </div>
  );
}

export function Input(props: ComponentProps<"input"> & FieldProps) {
  return <Field as="input" {...props} />;
}
export function Textarea(props: ComponentProps<"textarea"> & FieldProps) {
  return <Field as="textarea" {...props} />;
}
export function Select(props: ComponentProps<"select"> & FieldProps) {
  return <Field as="select" {...props} />;
}
