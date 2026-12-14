import { prisma } from "@/lib/prisma";

const defaults: Record<string, string> = {
  phone: "+91 99367 06276",
  whatsapp: "919936706276",
  email: "hello@webspark360.com",
  address: "Noida, Uttar Pradesh, India",
  instagram: "", linkedin: "", facebook: "",
};

export async function publicLayoutData() {
  const settings = { ...defaults };
  try {
    const [entries, services] = await Promise.all([
      prisma.setting.findMany({ where: { key: { in: Object.keys(defaults) } } }),
      prisma.service.findMany({
        where: { isActive: true }, select: { title: true, slug: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);
    for (const { key, value } of entries) {
      // Ignore the original demo seed until M2 replaces it.
      if (value.replace(/\D/g, "") === "919876543210" || value === "India & Global Remote") continue;
      settings[key] = value.trim();
    }
    return { settings, services };
  } catch {
    console.warn("Public settings unavailable. Using company defaults.");
    return { settings, services: [] };
  }
}
