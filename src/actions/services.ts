"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const serviceSchema = z.object({
  title: z.string().min(2),
  slug: z.string().min(2),
  shortDescription: z.string().min(5),
  content: z.string().min(10),
  startingPrice: z.coerce.number().int().nonnegative().optional().nullable(),
  isActive: z.boolean().default(true),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
});

export async function createService(data: z.infer<typeof serviceSchema>) {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const parsed = serviceSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input" };

  await prisma.service.create({ data: parsed.data });
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath(`/services/${parsed.data.slug}`);
  return { success: true };
}

export async function updateService(id: string, data: z.infer<typeof serviceSchema>) {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const parsed = serviceSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input" };

  await prisma.service.update({ where: { id }, data: parsed.data });
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath(`/services/${parsed.data.slug}`);
  return { success: true };
}

export async function deleteService(id: string) {
  await requireRole([Role.ADMIN]);
  await prisma.service.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/services");
  return { success: true };
}
