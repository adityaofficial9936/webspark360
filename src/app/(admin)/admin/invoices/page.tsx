import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminInvoicesPage() {
  await requireRole([Role.ADMIN, Role.SALES]);

  const [invoices, clients] = await Promise.all([
    prisma.invoice.findMany({ include: { client: { select: {name:true} }, milestone:{select:{label:true,quote:{select:{ref:true}}}} }, orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({ where: { role: "CLIENT" }, orderBy: { name: "asc" } }),
  ]);

  async function createInvoice(formData: FormData) {
    "use server";
    await requireRole([Role.ADMIN, Role.SALES]);
    const clientId = String(formData.get("clientId") || "");
    const amount = Number(formData.get("amount") || 0);
    if (!clientId || amount <= 0) return;
    await prisma.invoice.create({ data: { clientId, amount } });
    revalidatePath("/admin/invoices");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Invoices</h1>

      <form action={createInvoice} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <h2 className="text-lg font-semibold text-navy">Create Invoice</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <select name="clientId" required className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Select client...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
            ))}
          </select>
          <input name="amount" type="number" required min={1} placeholder="Amount (INR)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white">
          Create Invoice
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-coolgray text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <tr key={inv.id} id={inv.id} className="target:bg-sun">
                <td className="px-4 py-3 font-medium text-navy">{inv.client.name}
                  {inv.milestone && <p className="text-xs">{inv.milestone.quote.ref} · {inv.milestone.label}</p>}
                </td>
                <td className="px-4 py-3">₹{inv.amount.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3">{inv.status}</td>
                <td className="px-4 py-3 text-right">
                  {inv.status === "PENDING" && (
                    <form
                      action={async () => {
                        "use server";
                        await requireRole([Role.ADMIN]);
                        await prisma.invoice.update({
                          where: { id: inv.id },
                          data: { status: "PAID", paidAt: new Date() },
                        });
                        revalidatePath("/admin/invoices");
                      }}
                    >
                      <button type="submit" className="text-xs font-medium text-electric hover:underline">
                        Mark Paid
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
