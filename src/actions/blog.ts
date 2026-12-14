"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const postSchema = z.object({
  title: z.string().min(2),
  slug: z.string().min(2),
  excerpt: z.string().min(5),
  content: z.string().min(10),
  coverImage: z.string().optional().nullable(),
  isPublished: z.boolean().default(false),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

export async function createPost(data: z.infer<typeof postSchema>) {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const parsed = postSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input" };

  await prisma.post.create({
    data: {
      ...parsed.data,
      publishedAt: parsed.data.isPublished ? new Date() : null,
    },
  });

  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function updatePost(id: string, data: z.infer<typeof postSchema>) {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
  const parsed = postSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input" };

  await prisma.post.update({
    where: { id },
    data: {
      ...parsed.data,
      publishedAt: parsed.data.isPublished ? new Date() : null,
    },
  });

  revalidatePath("/blog");
  revalidatePath(`/blog/${parsed.data.slug}`);
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function deletePost(id: string) {
  await requireRole([Role.ADMIN]);
  await prisma.post.delete({ where: { id } });
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  return { success: true };
}
