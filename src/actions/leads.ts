"use server";

import { revalidatePath } from "next/cache";
import { LeadStatus, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const updateLeadSchema = z.object({
  status: z.nativeEnum(LeadStatus),
  notes: z.string().trim().max(8000).optional().nullable(),
});

export async function updateLeadStatus(
  id: string,
  data: z.infer<typeof updateLeadSchema>,
) {
  await requireRole([Role.ADMIN, Role.SALES]);
  const parsed = updateLeadSchema.safeParse(data);
  if (!z.string().min(1).max(120).safeParse(id).success || !parsed.success)
    return { error: "Invalid input" };

  await prisma.lead.update({
    where: { id },
    data: {
      status: parsed.data.status,
      notes: parsed.data.notes ?? undefined,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  return { success: true };
}
