import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expireQuotes } from "@/lib/quote-data";
import { formatINR, dateLabel } from "@/lib/quotation";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";

export default async function Quotations() {
  await requireRole(["ADMIN", "SALES"]);
  await expireQuotes();
  const rows = await prisma.quote.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      ref: true,
      contact: true,
      company: true,
      planName: true,
      validUntil: true,
      total: true,
      status: true,
    },
  });
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="section-title">Quotations</h1>
        <Button asChild>
          <Link href="/admin/quotes/new">New quotation</Link>
        </Button>
      </header>
      <DataTable
        headers={[
          "Reference",
          "Client",
          "Package",
          "Total",
          "Valid through",
          "Status",
        ]}
        rows={rows.map((q) => ({
          id: q.id,
          cells: [
            <Link
              key="ref"
              className="inline-flex min-h-11 items-center font-bold whitespace-nowrap underline"
              href={"/admin/quotes/" + q.id}
            >
              {q.ref}
            </Link>,
            q.company || q.contact,
            q.planName,
            formatINR(q.total),
            dateLabel(q.validUntil),
            q.status,
          ],
        }))}
      />
    </div>
  );
}
