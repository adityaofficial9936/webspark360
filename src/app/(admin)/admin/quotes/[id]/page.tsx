import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { findQuote } from "@/lib/quote-data";
import { dateLabel, formatINR, idSchema, timeline } from "@/lib/quotation";
import { QuoteActions } from "@/components/admin/QuoteActions";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";

export default async function QuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["ADMIN", "SALES"]);
  const id = idSchema.safeParse((await params).id);
  const q = id.success ? await findQuote(id.data) : null;
  if (!q) notFound();
  return (
    <div className="max-w-5xl space-y-7 wrap-anywhere">
      <Link className="underline" href="/admin/quotes">
        ← All quotations
      </Link>
      <header className="flex flex-wrap items-center gap-4">
        <h1 className="section-title">{q.ref}</h1>
        <strong className="rounded-full border border-ink bg-sun px-3 py-1 text-sm">
          {q.status}
        </strong>
      </header>
      <div className="grid gap-5 rounded-card border border-ink bg-white p-6 sm:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">{q.company || q.contact}</h2>
          <p>{[q.contact, q.title].filter(Boolean).join(" · ")}</p>
          <p>
            {q.email} {q.phone}
          </p>
          <p>{q.address}</p>
        </div>
        <div>
          <strong>
            {q.planName} · {formatINR(q.total)}
          </strong>
          <p>{timeline(q)}</p>
          <p>Issued {dateLabel(q.issueDate)}</p>
          <p>Valid through {dateLabel(q.validUntil)} IST</p>
          {q.sentAt && (
            <p>
              Sent{" "}
              {q.sentAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}{" "}
              IST
            </p>
          )}
          {q.decidedAt && <p>{q.acceptedName ? "Accepted by "+q.acceptedName : "Decision recorded"} · {q.decidedAt.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        <Button asChild variant="secondary">
          <a href={`/admin/quotes/${q.id}/pdf`} download>
            Download PDF
          </a>
        </Button>
        {q.status === "DRAFT" && (
          <Button asChild variant="secondary">
            <Link href={"/admin/quotes/new?draft=" + q.id}>Edit draft</Link>
          </Button>
        )}
        {q.projectId ? (
          <Link href="/admin/projects" className="py-3 font-bold underline">
            Project created →
          </Link>
        ) : (
          <QuoteActions
            id={q.id}
            version={q.updatedAt.toISOString()}
            email={q.email}
            status={q.status}
          />
        )}
      </div>
      <DataTable
        headers={["Description", "Qty", "Unit price", "Amount"]}
        rows={q.items.map((i) => ({
          id: i.id,
          cells: [
            i.description,
            i.qty,
            formatINR(i.amount),
            formatINR(i.amount * i.qty),
          ],
        }))}
      />
      <h2 className="text-2xl font-bold">Payment schedule</h2>
      <DataTable
        headers={["Milestone", "Share", "Amount", "Invoice"]}
        rows={q.milestones.map((m) => ({
          id: m.id,
          cells: [
            m.label,
            m.percent + "%",
            formatINR(m.amount),
            m.invoiceId ? (
              <Link
                key="invoice"
                className="underline"
                href={"/admin/invoices#" + m.invoiceId}
              >
                View invoice
              </Link>
            ) : (
              "—"
            ),
          ],
        }))}
      />
      <section className="space-y-4 whitespace-pre-line">
        <h2 className="text-2xl font-bold">Scope and structure</h2>
        <p>{q.scope}</p>
        <p>{q.structure}</p>
        <p>{q.notes}</p>
      </section>
    </div>
  );
}
