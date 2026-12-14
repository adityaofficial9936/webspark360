import { Role, TicketStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminTicketsPage() {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const tickets = await prisma.ticket.findMany({
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Support Tickets</h1>
      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-navy">{t.subject}</h3>
                <p className="text-xs text-slate-500">From: {t.client.name} ({t.client.email})</p>
              </div>
              <form
                action={async (formData: FormData) => {
                  "use server";
                  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
                  await prisma.ticket.update({
                    where: { id: t.id },
                    data: { status: formData.get("status") as TicketStatus },
                  });
                  revalidatePath("/admin/tickets");
                }}
                className="flex items-center gap-2"
              >
                <select name="status" defaultValue={t.status} className="rounded border border-slate-300 px-2 py-1 text-xs">
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
                <button type="submit" className="text-xs font-medium text-electric hover:underline">Save</button>
              </form>
            </div>
            <p className="mt-2 text-sm text-slate-600">{t.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
