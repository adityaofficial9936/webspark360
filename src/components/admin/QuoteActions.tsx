"use client";
import { useState, useTransition } from "react";
import type { QuoteStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { quoteAction } from "@/actions/quotations";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "./ConfirmDialog";
import { Toast } from "@/components/ui/feedback";

const labels = {
  send: "Send quotation",
  accept: "Mark accepted",
  reject: "Mark rejected",
  convert: "Convert to project",
};
type Operation = keyof typeof labels;
export function QuoteActions({
  id,
  version,
  email,
  status,
}: {
  id: string;
  version: string;
  email: string;
  status: QuoteStatus;
}) {
  const [op, setOp] = useState<Operation>();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const choices: Operation[] =
    status === "DRAFT"
      ? ["send", "accept", "reject"]
      : status === "SENT"
        ? ["accept", "reject"]
        : status === "ACCEPTED"
          ? ["convert"]
          : [];
  const messages = {
    send: "Email the PDF to " + email + " and lock the draft for editing?",
    accept:
      "Confirm that the client has agreed to these terms. This decision is final.",
    reject: "Record the client’s rejection? This decision is final.",
    convert:
      "Use or create the client account for " +
      email +
      ", create a project and issue three pending invoices? This can only be done once.",
  };
  return (
    <>
      {choices.map((key) => (
        <Button
          key={key}
          variant={key === "reject" ? "ghost" : "default"}
          disabled={pending}
          onClick={() => {
            setError("");
            setNotice("");
            setOp(key);
          }}
        >
          {labels[key]}
        </Button>
      ))}
      {op && (
        <ConfirmDialog
          title={labels[op]}
          description={messages[op]}
          loading={pending}
          onCancel={() => setOp(undefined)}
          onConfirm={() =>
            start(async () => {
              const result = await quoteAction({ id, version, op });
              setOp(undefined);
              if (result.error) setError(result.error);
              else setNotice("Quotation updated");
              router.refresh();
            })
          }
        />
      )}
      {error && (
        <p role="alert" className="w-full rounded-input bg-sun p-3">
          {error}
        </p>
      )}
      {notice && <Toast message={notice} dismiss={() => setNotice("")} />}
    </>
  );
}
