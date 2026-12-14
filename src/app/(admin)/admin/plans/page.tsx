import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { PlansManager } from "@/components/admin/PlansManager";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  await requireRole([Role.ADMIN, Role.SALES]);
  const plans = await prisma.plan.findMany({ orderBy: { price: "asc" } });
  return <PlansManager initialPlans={plans} />;
}
