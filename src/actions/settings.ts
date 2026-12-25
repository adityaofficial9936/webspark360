"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { settingsSchema, settingLabels } from "@/lib/admin-settings";
import { notifyIndexNowPaths } from "@/lib/indexnow";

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
  const entries: Record<string, string> = {
    ...values,
    paymentSplit: JSON.stringify([advance, development, launch]),
  };

  const keys = Object.keys(entries);
  const existingRows = await prisma.setting.findMany({
    where: { key: { in: keys } },
    select: { key: true, value: true },
  });
  const prevMap = new Map(existingRows.map((r) => [r.key, r.value]));
  const changedKeys = keys.filter((k) => prevMap.get(k) !== entries[k]);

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

  if (changedKeys.length > 0) {
    const notifyPaths = new Set<string>();
    const homeKeys = new Set([
      "siteName",
      "email",
      "supportEmail",
      "techEmail",
      "phone",
      "whatsapp",
      "founderPhone",
      "founderWhatsapp",
      "founderName",
      "founderRole",
      "address",
      "projectsDelivered",
      "happyCustomers",
    ]);
    if (changedKeys.some((k) => homeKeys.has(k))) {
      notifyPaths.add("/");
      notifyPaths.add("/contact");
      notifyPaths.add("/about");
    }
    if (changedKeys.includes("paymentSplit")) {
      notifyPaths.add("/pricing");
      notifyPaths.add("/terms");
    }
    if (notifyPaths.size > 0) {
      notifyIndexNowPaths(Array.from(notifyPaths));
    }
  }

  return { success: true };
}
