import Link from "next/link";
import { Role } from "@prisma/client";
import { Users, UserPlus, FolderKanban, IndianRupee } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { StatCard } from "@/components/admin/StatCard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [newLeads, totalLeads, activeProjects, paidInvoices, recentLeads] =
    await Promise.all([
      prisma.lead.count({ where: { status: "NEW" } }),
      prisma.lead.count(),
      prisma.project.count({ where: { status: { in: ["DISCOVERY", "IN_PROGRESS", "REVIEW"] } } }),
      prisma.invoice.aggregate({
        where: { status: "PAID", paidAt: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

  const revenue = paidInvoices._sum.amount || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">Overview of leads, projects, and revenue.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="New Leads" value={newLeads} icon={<UserPlus className="h-5 w-5" />} />
        <StatCard title="Total Leads" value={totalLeads} icon={<Users className="h-5 w-5" />} />
        <StatCard title="Active Projects" value={activeProjects} icon={<FolderKanban className="h-5 w-5" />} />
        <StatCard
          title="Revenue This Month"
          value={`₹${revenue.toLocaleString("en-IN")}`}
          icon={<IndianRupee className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-navy">Recent Leads</h2>
          <Link href="/admin/leads" className="text-sm font-medium text-electric hover:underline">
            View all →
          </Link>
        </div>
        {recentLeads.length === 0 ? (
          <p className="text-sm text-slate-500">No leads yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Service</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="py-3 pr-4 font-medium text-navy">{lead.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{lead.email}</td>
                    <td className="py-3 pr-4 text-slate-600">{lead.serviceInterest || "—"}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
