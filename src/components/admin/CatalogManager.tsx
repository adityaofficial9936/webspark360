"use client";
import { useState, useTransition, useRef } from "react";
import { ArrowUp, ArrowDown, Plus } from "lucide-react";
import {
  labels,
  fieldLabel,
  booleanFields,
  numberFields,
  areas,
  type Kind,
} from "@/lib/admin-catalog";
import { changeCatalog } from "@/actions/catalog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { DataTable } from "./DataTable";
import { ConfirmDialog } from "./ConfirmDialog";

type Row = Record<string, string>;
type Operation = "save" | "up" | "down" | "activate" | "deactivate" | "delete";
export function CatalogManager({
  kind,
  fields,
  rows,
  services,
  admin,
}: {
  kind: Kind;
  fields: string[];
  rows: Row[];
  services: { id: string; title: string; slug: string }[];
  admin: boolean;
}) {
  const [edit, setEdit] = useState<Row>({});
  const [remove, setRemove] = useState<Row>();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const activeKey = kind === "post" ? "isPublished" : "isActive";
  const title = (row: Row) => row[fields[0]];
  const defaults: Row = {
    sortOrder: String(Math.max(0, ...rows.map((r) => Number(r.sortOrder))) + 1),
    rating: "5",
    serviceId:
      kind === "plan"
        ? services.find((s) => s.slug === "website-development")?.id || ""
        : "",
    billingType: "ONE_TIME",
    number: String(Math.max(0, ...rows.map((r) => Number(r.number || 0))) + 1),
  };
  function open(row: Row = {}) {
    dialog.current?.querySelector("form")?.reset();
    setEdit(row);
    if (dialog.current) dialog.current.scrollTop = 0;
    setError("");
    setNotice("");
    dialog.current?.showModal();
  }
  function run(op: Operation, id?: string, form?: FormData) {
    setError("");
    setNotice("");
    start(async () => {
      const result = await changeCatalog({ kind, op, id }, form);
      setRemove(undefined);
      if (result.error) {
        setError(result.error);
        return;
      }
      dialog.current?.close();
      setNotice(op === "delete" ? "Record deleted" : "Changes saved");
    });
  }
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">
          {labels[kind]}{" "}
          <span className="text-base font-normal">({rows.length})</span>
        </h2>
        <Button onClick={() => open()} disabled={pending}>
          <Plus size={16} /> Add new
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
      <DataTable
        headers={["Order", fieldLabel(fields[0]), "Status", "Actions"]}
        rows={rows.map((row, i) => {
          const active = row[activeKey] === "true";
          const name = title(row);
          return {
            id: row.id,
            cells: [
              <div key="move" className="flex">
                {(["up", "down"] as const).map((op, n) => (
                  <Button
                    key={op}
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${name} ${op}`}
                    disabled={
                      pending || (n === 0 ? i === 0 : i === rows.length - 1)
                    }
                    onClick={() => run(op, row.id)}
                  >
                    {n === 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                  </Button>
                ))}
              </div>,
              <div key="name" className="min-w-32">
                <strong>{name}</strong>
                <p className="text-xs">
                  {row.startingPrice &&
                    "From ₹" + Number(row.startingPrice).toLocaleString("en-IN") + " · "}
                  {row.price &&
                    "₹" + Number(row.price).toLocaleString("en-IN") + " "}
                  {row.slug || row.company || row.starter}
                  {row.isPopular === "true" && " · Popular"}
                </p>
              </div>,
              <button
                key="status"
                className="min-h-11 cursor-pointer"
                disabled={pending}
                aria-label={(active ? "Deactivate " : "Activate ") + name}
                onClick={() => run(active ? "deactivate" : "activate", row.id)}
              >
                <span
                  className={`rounded-full border border-ink px-3 py-1 text-xs font-semibold ${active ? "bg-sun" : "bg-white"}`}
                >
                  {active ? "Active" : "Inactive"}
                </span>
              </button>,
              <div key="buttons" className="flex">
                <Button
                  variant="ghost"
                  disabled={pending}
                  onClick={() => open(row)}
                >
                  Edit
                </Button>
                {admin && (
                  <Button
                    variant="ghost"
                    disabled={pending}
                    onClick={() => setRemove(row)}
                  >
                    Delete
                  </Button>
                )}
              </div>,
            ],
          };
        })}
      />
      <dialog
        ref={dialog}
        aria-label={labels[kind]}
        className="m-auto max-h-[90dvh] w-11/12 max-w-3xl rounded-card border-2 border-ink bg-cream p-5 sm:p-8 backdrop:bg-ink/60"
      >
        <form
          key={edit.id || "new"}
          onSubmit={(event) => {
            event.preventDefault();
            run("save", edit.id, new FormData(event.currentTarget));
          }}
        >
          <h3 className="mb-6 text-2xl font-bold">
            {edit.id ? "Edit" : "Add"} · {labels[kind]}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => {
              const label = fieldLabel(field);
              const value = edit[field] ?? defaults[field] ?? "";
              const props = { label, name: field, defaultValue: value };
              if (booleanFields.includes(field))
                return (
                  <label
                    key={field}
                    className="flex min-h-11 items-center gap-3 text-sm font-semibold"
                  >
                    <input
                      className="size-5 accent-ink"
                      type="checkbox"
                      name={field}
                      defaultChecked={value === "true"}
                    />
                    {label}
                  </label>
                );
              if (field === "serviceId")
                return (
                  <Select key={field} {...props}>
                    <option value="">No linked service</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </Select>
                );
              if (field === "billingType")
                return (
                  <Select key={field} {...props}>
                    <option value="ONE_TIME">One time</option>
                    <option value="MONTHLY">Monthly</option>
                  </Select>
                );
              if (areas.includes(field))
                return (
                  <div key={field} className="sm:col-span-2">
                    <Textarea {...props} rows={field === "content" ? 8 : 3} />
                  </div>
                );
              return (
                <Input
                  key={field}
                  {...props}
                  type={numberFields.includes(field) ? "number" : "text"}
                  min={0}
                />
              );
            })}
          </div>
          <div className="sticky bottom-0 mt-6 space-y-2 bg-cream py-3">
            {error && (
              <p role="alert" className="font-semibold">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <Button
                variant="ghost"
                type="button"
                disabled={pending}
                onClick={() => {
                  dialog.current?.close();
                  setError("");
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Save"}
              </Button>
            </div>
          </div>
        </form>
      </dialog>
      {remove && (
        <ConfirmDialog
          title="Delete record?"
          description={`Deleting “${title(remove)}” cannot be undone.`}
          onCancel={() => setRemove(undefined)}
          onConfirm={() => run("delete", remove.id)}
          loading={pending}
        />
      )}
      {notice && <Toast message={notice} dismiss={() => setNotice("")} />}
    </section>
  );
}
