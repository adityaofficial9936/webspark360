import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { ServicesManager } from "@/components/admin/ServicesManager";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const services = await prisma.service.findMany({ orderBy: { sortOrder: "asc" } });
  return <ServicesManager initialServices={services} />;
}
