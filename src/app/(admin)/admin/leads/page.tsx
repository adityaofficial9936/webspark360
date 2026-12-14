import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { LeadsManager } from "@/components/admin/LeadsManager";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  await requireRole([Role.ADMIN, Role.SALES]);
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  const serialized = leads.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
  }));

  return <LeadsManager initialLeads={serialized} />;
}
