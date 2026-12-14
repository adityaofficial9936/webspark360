"use server";

import { revalidatePath } from "next/cache";
import { BillingType, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const planSchema = z.object({
  name: z.string().min(2),
  price: z.coerce.number().int().nonnegative(),
  billingType: z.nativeEnum(BillingType),
  description: z.string().min(5),
  features: z.array(z.string()).min(1),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export async function createPlan(data: z.infer<typeof planSchema>) {
  await requireRole([Role.ADMIN, Role.SALES]);
  const parsed = planSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input" };

  await prisma.plan.create({ data: parsed.data });
  revalidatePath("/");
  revalidatePath("/pricing");
  return { success: true };
}

export async function updatePlan(id: string, data: z.infer<typeof planSchema>) {
  await requireRole([Role.ADMIN, Role.SALES]);
  const parsed = planSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input" };

  await prisma.plan.update({ where: { id }, data: parsed.data });
  revalidatePath("/");
  revalidatePath("/pricing");
  return { success: true };
}

export async function deletePlan(id: string) {
  await requireRole([Role.ADMIN]);
  await prisma.plan.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/pricing");
  return { success: true };
}
