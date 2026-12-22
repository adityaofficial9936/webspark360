"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const createSalespersonSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Enter a valid email").max(160),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || /^\d{10}$/.test(v.replace(/\D/g, "")),
      "Enter a valid 10-digit mobile number",
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

const resetPasswordSchema = z.object({
  id: z.string().min(1).max(120),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export async function createSalesperson(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}) {
  await requireRole([Role.ADMIN]);

  const parsed = createSalespersonSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid input" };
  }

  const email = parsed.data.email.toLowerCase();
  const phone = parsed.data.phone
    ? parsed.data.phone.replace(/\D/g, "")
    : null;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      phone,
      passwordHash,
      role: Role.SALES,
      isActive: true,
      verifiedAt: new Date(),
    },
  });

  revalidatePath("/admin/salespeople");
  revalidatePath("/admin/users");
  return { success: true };
}

export async function toggleSalespersonActive(id: string, isActive: boolean) {
  await requireRole([Role.ADMIN]);
  if (!z.string().min(1).max(120).safeParse(id).success) {
    return { error: "Invalid user ID" };
  }

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!target || target.role !== Role.SALES) {
    return { error: "Salesperson account not found." };
  }

  await prisma.user.update({
    where: { id },
    data: {
      isActive,
      accessVersion: { increment: 1 },
    },
  });

  revalidatePath("/admin/salespeople");
  revalidatePath("/admin/users");
  return { success: true };
}

export async function resetSalespersonPassword(input: {
  id: string;
  password: string;
}) {
  await requireRole([Role.ADMIN]);
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid password" };
  }

  const target = await prisma.user.findUnique({
    where: { id: parsed.data.id },
    select: { id: true, role: true },
  });
  if (!target || target.role !== Role.SALES) {
    return { error: "Salesperson account not found." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  await prisma.user.update({
    where: { id: parsed.data.id },
    data: {
      passwordHash,
      accessVersion: { increment: 1 },
    },
  });

  revalidatePath("/admin/salespeople");
  return { success: true };
}
