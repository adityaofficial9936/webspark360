"use client";

import { useId, useRef, type ReactNode } from "react";
import { CheckCircle, X } from "lucide-react";
import { Button } from "./button";

export function Dialog({ trigger, title, children }: { trigger: string; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <Button onClick={() => ref.current?.showModal()}>{trigger}</Button>
      <dialog ref={ref} aria-labelledby={id} className="m-auto w-11/12 max-w-md space-y-5 rounded-card border-2 border-ink bg-cream p-6 text-ink shadow-hard-lg backdrop:bg-ink/60">
        <h2 id={id} className="text-3xl font-bold">{title}</h2>
        {children}
        <Button variant="secondary" onClick={() => ref.current?.close()}>Close</Button>
      </dialog>
    </>
  );
}

export function Toast({ message, dismiss }: { message: string; dismiss: () => void }) {
  return (
    <div role="status" className="fixed bottom-24 left-1/2 z-50 flex w-max max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-card border-2 border-ink bg-sun px-4 py-2 font-semibold text-ink shadow-hard">
      <CheckCircle />{message}
      <Button aria-label="Dismiss notification" size="icon" variant="ghost" onClick={dismiss}><X /></Button>
    </div>
  );
}
