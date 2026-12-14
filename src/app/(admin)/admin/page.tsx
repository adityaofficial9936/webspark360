import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { money } from "@/lib/catalog";
import { StatCard } from "@/components/admin/StatCard";
import { DataTable } from "@/components/admin/DataTable";

export default async function Dashboard() {
  const session = await requireRole(["ADMIN", "SALES", "DEVELOPER"]);
  const active = await prisma.project.count({
    where: { status: { in: ["DISCOVERY", "IN_PROGRESS", "REVIEW"] } },
  });
  const projects = <StatCard title="Active projects" value={active} />;
  if (session.user.role === "DEVELOPER")
    return (
      <div className="space-y-6">
        <h1 className="section-title">Project overview</h1>
        {projects}
        <Link href="/admin/projects" className="underline">
          View projects
        </Link>
      </div>
    );

  const indiaOffset = 330 * 60 * 1000;
  const now = new Date();
  const india = new Date(now.getTime() + indiaOffset);
  const start = new Date(
    Date.UTC(india.getUTCFullYear(), india.getUTCMonth(), 1) - indiaOffset,
  );
  const [sent, accepted, groups, paid, leads] = await Promise.all([
    prisma.quote.count({ where: { sentAt: { not: null } } }),
    prisma.quote.count({ where: { status: "ACCEPTED" } }),
    prisma.lead.groupBy({ by: ["status"], _count: true }),
    prisma.invoice.aggregate({
      where: { status: "PAID", paidAt: { gte: start, lte: now } },
      _sum: { amount: true },
    }),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        name: true,
        planSlug: true,
        serviceInterest: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);
  const counts = Object.fromEntries(groups.map((g) => [g.status, g._count]));
  return (
    <div className="space-y-8">
      <h1 className="section-title">Business overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Revenue this month"
          value={money(paid._sum.amount || 0)}
          subtitle="Paid invoices · IST"
        />
        {projects}
        {["Sent", "Accepted"].map((label) => (
          <StatCard
            key={label}
            title={"Quotes " + label.toLowerCase()}
            value={label === "Sent" ? sent : accepted}
          />
        ))}
      </div>
      <section>
        <h2 className="mb-4 text-2xl font-bold">Leads by status</h2>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {["NEW", "CONTACTED", "WON", "LOST"].map((status) => (
            <Link key={status} href={"/admin/leads?status=" + status}>
              <StatCard title={status} value={counts[status] || 0} />
            </Link>
          ))}
        </div>
      </section>
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">Recent leads</h2>
          <Link className="underline" href="/admin/leads">
            All leads →
          </Link>
        </div>
        <DataTable
          headers={["Name", "Service", "Plan", "Status", "Received"]}
          rows={leads.map((l) => ({
            id: l.id,
            cells: [
              l.name,
              l.serviceInterest || "—",
              l.planSlug || "—",
              l.status,
              l.createdAt.toLocaleDateString("en-IN", {
                timeZone: "Asia/Kolkata",
              }),
            ],
          }))}
        />
      </section>
    </div>
  );
}
