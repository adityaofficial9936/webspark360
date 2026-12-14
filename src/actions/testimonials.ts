"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const testimonialSchema = z.object({
  name: z.string().min(2),
  role: z.string().min(2),
  company: z.string().min(2),
  text: z.string().min(10),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isActive: z.boolean().default(true),
});

export async function createTestimonial(data: z.infer<typeof testimonialSchema>) {
  await requireRole([Role.ADMIN, Role.SALES]);
  const parsed = testimonialSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input" };

  await prisma.testimonial.create({ data: parsed.data });
  revalidatePath("/");
  return { success: true };
}

export async function toggleTestimonial(id: string, isActive: boolean) {
  await requireRole([Role.ADMIN, Role.SALES]);
  await prisma.testimonial.update({ where: { id }, data: { isActive } });
  revalidatePath("/");
  return { success: true };
}

export async function deleteTestimonial(id: string) {
  await requireRole([Role.ADMIN]);
  await prisma.testimonial.delete({ where: { id } });
  revalidatePath("/");
  return { success: true };
}
