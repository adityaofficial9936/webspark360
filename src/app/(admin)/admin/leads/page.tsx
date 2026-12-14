import { z } from "zod";
import { LeadStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { LeadsManager } from "@/components/admin/LeadsManager";

export default async function Leads({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole(["ADMIN", "SALES"]);
  const status = z
    .enum(LeadStatus)
    .optional()
    .catch(undefined)
    .parse((await searchParams).status);
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <LeadsManager key={status} initialStatus={status || "ALL"} leads={leads} />
  );
}
