import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { MyLeadsManager } from "@/components/sales/MyLeadsManager";

export default async function MyLeadsPage() {
  const session = await requireRole([Role.SALES, Role.ADMIN]);
  const isAdmin = session.user.role === Role.ADMIN;

  const leads = await prisma.lead.findMany({
    where: isAdmin ? {} : { salespersonId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      salesperson: { select: { name: true } },
    },
  });

  return <MyLeadsManager leads={leads} isAdmin={isAdmin} />;
}
