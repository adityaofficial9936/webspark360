import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PortalTicketsPage() {
  const session = await requireRole([Role.CLIENT]);
  const tickets = await prisma.ticket.findMany({
    where: { clientId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  async function createTicketAction(formData: FormData) {
    "use server";
    const s = await requireRole([Role.CLIENT]);
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();
    if (!subject || !message) return;

    await prisma.ticket.create({
      data: { clientId: s.user.id, subject, message },
    });
    revalidatePath("/portal/tickets");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Support Tickets</h1>

      <form action={createTicketAction} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <h2 className="text-lg font-semibold text-navy">Open a New Ticket</h2>
        <input name="subject" required placeholder="Subject" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <textarea name="message" required rows={3} placeholder="Describe your issue..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white hover:bg-electric/90">
          Submit Ticket
        </button>
      </form>

      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-navy">{t.subject}</h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {t.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{t.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
