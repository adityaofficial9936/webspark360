"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const portfolioSchema = z.object({
  title: z.string().min(2),
  slug: z.string().min(2),
  client: z.string().min(2),
  summary: z.string().min(10),
  results: z.string().optional().nullable(),
  isFeatured: z.boolean().default(false),
});

export async function createPortfolioItem(data: z.infer<typeof portfolioSchema>) {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const parsed = portfolioSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input" };

  await prisma.portfolioItem.create({ data: parsed.data });
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function deletePortfolioItem(id: string) {
  await requireRole([Role.ADMIN]);
  await prisma.portfolioItem.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/sitemap.xml");
  return { success: true };
}
