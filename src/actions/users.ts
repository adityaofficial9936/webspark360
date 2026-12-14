"use server";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function updateUser(input: unknown) {
  const session = await requireRole(["ADMIN"]);
  const parsed = z
    .object({
      id: z.string().min(1).max(120),
      role: z.enum(Role),
      isActive: z.boolean(),
    })
    .safeParse(input);
  if (!parsed.success || parsed.data.id === session.user.id)
    return { error: "Cannot change your own access or submit invalid roles." };
  const { id, ...data } = parsed.data;
  await prisma.$transaction(
    async (tx) => {
      const actor = await tx.user.findUnique({
        where: { id: session.user.id },
        select: { role: true, isActive: true },
      });
      if (!actor?.isActive || actor.role !== "ADMIN")
        throw new Error("Admin access required");
      await tx.user.update({ where: { id }, data });
    },
    { isolationLevel: "Serializable" },
  );
  revalidatePath("/admin/users");
  return { success: true };
}
