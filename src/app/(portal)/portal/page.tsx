import Link from "next/link";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { StatCard } from "@/components/admin/StatCard";

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  const session = await requireRole([Role.CLIENT]);

  const [projectsCount, pendingInvoices, openTickets] = await Promise.all([
    prisma.project.count({ where: { clientId: session.user.id } }),
    prisma.invoice.count({ where: { clientId: session.user.id, status: "PENDING" } }),
    prisma.ticket.count({ where: { clientId: session.user.id, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy">Client Portal</h1>
        <p className="mt-1 text-sm text-slate-600">
          Welcome back, <span className="font-medium">{session.user.name || session.user.email}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="My Projects" value={projectsCount} />
        <StatCard title="Pending Invoices" value={pendingInvoices} />
        <StatCard title="Open Tickets" value={openTickets} />
      </div>

      <div className="flex flex-wrap gap-4">
        <Link href="/portal/projects" className="rounded-lg bg-white border border-slate-200 px-4 py-2 text-sm font-medium text-navy hover:border-electric">
          View Projects →
        </Link>
        <Link href="/portal/invoices" className="rounded-lg bg-white border border-slate-200 px-4 py-2 text-sm font-medium text-navy hover:border-electric">
          View Invoices →
        </Link>
        <Link href="/portal/tickets" className="rounded-lg bg-white border border-slate-200 px-4 py-2 text-sm font-medium text-navy hover:border-electric">
          Support Tickets →
        </Link>
      </div>
    </div>
  );
}
