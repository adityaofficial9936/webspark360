"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function updateUserRole(id: string, role: Role) {
  await requireRole([Role.ADMIN]);
  await prisma.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/users");
  return { success: true };
}

export async function toggleUserActive(id: string, isActive: boolean) {
  await requireRole([Role.ADMIN]);
  await prisma.user.update({ where: { id }, data: { isActive } });
  revalidatePath("/admin/users");
  return { success: true };
}
