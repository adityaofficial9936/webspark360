"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { settingsSchema, settingLabels } from "@/lib/admin-settings";

export async function updateSettings(form: FormData) {
  await requireRole(["ADMIN"]);
  const result = settingsSchema.safeParse({
    ...Object.fromEntries(form),
    taxEnabled: form.has("taxEnabled") ? "true" : "false",
  });
  if (!result.success) {
    const issue = result.error.issues[0];
    return {
      error: settingLabels[String(issue.path[0])] + " — " + issue.message,
    };
  }
  const { advance, development, launch, ...values } = result.data;
  const entries = {
    ...values,
    paymentSplit: JSON.stringify([advance, development, launch]),
  };
  await prisma.$transaction(
    Object.entries(entries).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      }),
    ),
  );
  revalidatePath("/", "layout");
  return { success: true };
}
