import { prisma } from "@/lib/prisma";

const publicKeys = ["phone", "whatsapp", "email", "address", "instagram", "linkedin", "facebook"];

export async function publicLayoutData() {
  const settings: Record<string, string> = { whatsapp: "" };
  try {
    const [entries, services] = await Promise.all([
      prisma.setting.findMany({ where: { key: { in: publicKeys } } }),
      prisma.service.findMany({
        where: { isActive: true }, select: { title: true, slug: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);
    for (const { key, value } of entries) {
      settings[key] = value.trim();
    }
    return { settings, services };
  } catch {
    console.warn("Public settings unavailable. Contact links hidden.");
    return { settings, services: [] };
  }
}
