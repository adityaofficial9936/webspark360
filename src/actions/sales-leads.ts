"use server";

import { revalidatePath } from "next/cache";
import { LeadStatus, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const fieldLeadSchema = z.object({
  name: z.string().trim().min(2, "Client name is required").max(100),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => /^\d{10}$/.test(v.replace(/\D/g, "")),
      "Enter a valid 10-digit mobile number",
    ),
  email: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || z.string().email().safeParse(v).success,
      "Enter a valid email address",
    ),
  company: z.string().trim().max(120).optional(),
  businessType: z.string().trim().min(1, "Select business type").max(80),
  location: z.string().trim().max(160).optional(),
  services: z
    .array(z.string().trim().min(1).max(80))
    .min(1, "Select at least one requirement"),
  planSlug: z.string().trim().max(80).optional(),
  budget: z.string().trim().max(80).optional(),
  message: z.string().trim().max(4000).optional(),
  notes: z.string().trim().max(4000).optional(),
});

export async function submitFieldLead(
  input: z.infer<typeof fieldLeadSchema>,
) {
  const session = await requireRole([Role.SALES, Role.ADMIN]);
  const parsed = fieldLeadSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid input" };
  }

  const d = parsed.data;
  const cleanPhone = d.phone.replace(/\D/g, "");

  const lead = await prisma.lead.create({
    data: {
      name: d.name,
      phone: cleanPhone,
      email: d.email && d.email.length > 0 ? d.email.toLowerCase() : "no-email@field-lead.local",
      company: d.company || null,
      businessType: d.businessType,
      location: d.location || null,
      serviceInterest: d.services.join(", "),
      planSlug: d.planSlug || null,
      budget: d.budget || null,
      message: d.message || "Captured during in-person field visit.",
      notes: d.notes || null,
      status: LeadStatus.NEW,
      source: "field-sales",
      salespersonId: session.user.id,
    },
  });

  revalidatePath("/sales");
  revalidatePath("/sales/leads");
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  revalidatePath("/admin/salespeople");
  return { success: true, id: lead.id };
}

const updateOwnLeadSchema = z.object({
  status: z.nativeEnum(LeadStatus),
  notes: z.string().trim().max(8000).optional().nullable(),
});

export async function updateOwnFieldLead(
  id: string,
  data: z.infer<typeof updateOwnLeadSchema>,
) {
  const session = await requireRole([Role.SALES, Role.ADMIN]);
  const parsed = updateOwnLeadSchema.safeParse(data);
  if (!z.string().min(1).max(120).safeParse(id).success || !parsed.success) {
    return { error: "Invalid input" };
  }

  const existing = await prisma.lead.findUnique({
    where: { id },
    select: { id: true, salespersonId: true },
  });
  if (!existing) return { error: "Lead not found." };

  if (
    session.user.role !== Role.ADMIN &&
    existing.salespersonId !== session.user.id
  ) {
    return { error: "You can only update leads you submitted." };
  }

  await prisma.lead.update({
    where: { id },
    data: {
      status: parsed.data.status,
      notes: parsed.data.notes ?? undefined,
    },
  });

  revalidatePath("/sales");
  revalidatePath("/sales/leads");
  revalidatePath("/admin/leads");
  revalidatePath("/admin/salespeople");
  return { success: true };
}
