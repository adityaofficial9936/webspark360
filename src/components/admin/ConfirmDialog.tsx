"use client";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

export function ConfirmDialog({
  title,
  description,
  onConfirm,
  onCancel,
  loading,
}: {
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={onCancel}
      aria-labelledby="confirm-title"
      className="m-auto w-11/12 max-w-md rounded-card border-2 border-ink bg-white p-6 backdrop:bg-ink/60"
    >
      <h2 id="confirm-title" className="text-2xl font-bold">
        {title}
      </h2>
      <p className="my-5">{description}</p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" disabled={loading} onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={loading} onClick={onConfirm}>
          Confirm
        </Button>
      </div>
    </dialog>
  );
}
