import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { PortfolioManager } from "@/components/admin/PortfolioManager";

export const dynamic = "force-dynamic";

export default async function AdminPortfolioPage() {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const items = await prisma.portfolioItem.findMany({ orderBy: { createdAt: "desc" } });
  return <PortfolioManager initialItems={items} />;
}
