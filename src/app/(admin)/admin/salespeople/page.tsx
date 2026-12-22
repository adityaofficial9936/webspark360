import { LeadStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import {
  SalespeopleManager,
  type SalespersonRow,
} from "@/components/admin/SalespeopleManager";

export default async function SalespeoplePage() {
  await requireRole([Role.ADMIN]);

  const users = await prisma.user.findMany({
    where: { role: Role.SALES },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      salesLeads: {
        select: { status: true },
      },
    },
  });

  const rows: SalespersonRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    isActive: u.isActive,
    createdAt: u.createdAt.toISOString(),
    totalLeads: u.salesLeads.length,
    wonLeads: u.salesLeads.filter((l) => l.status === LeadStatus.WON).length,
    newLeads: u.salesLeads.filter((l) => l.status === LeadStatus.NEW).length,
  }));

  return <SalespeopleManager salespeople={rows} />;
}
