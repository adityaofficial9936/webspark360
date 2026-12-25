import { prisma } from "@/lib/prisma";
import { websitePlans } from "@/lib/catalog";
import { LEGACY_SERVICE_SLUGS } from "@/config/services";

const publicKeys = ["phone", "whatsapp", "email", "address", "instagram", "linkedin", "facebook"];

export async function publicLayoutData() {
  const settings: Record<string, string> = { whatsapp: "" };
  try {
    const [entries, services, plans] = await Promise.all([
      prisma.setting.findMany({ where: { key: { in: publicKeys } } }),
      prisma.service.findMany({
        where: { isActive: true, slug: { notIn: Array.from(LEGACY_SERVICE_SLUGS) } },
        select: { title: true, slug: true },
        orderBy: { sortOrder: "asc" },
      }),
      websitePlans(),
    ]);
    for (const { key, value } of entries) {
      settings[key] = value.trim();
    }
    return {
      settings,
      services,
      plans: plans.map((p) => ({
        slug: p.slug,
        name: p.name,
        price: p.price,
        isStartingFrom: p.isStartingFrom,
        isPopular: p.isPopular,
      })),
    };
  } catch {
    console.warn("Public settings unavailable. Contact links hidden.");
    return { settings, services: [], plans: [] };
  }
}
