import { prisma } from "@/lib/prisma";
import { websitePlans } from "@/lib/catalog";
import { LEGACY_SERVICE_SLUGS } from "@/config/services";
import { resolveContactConfig } from "@/config/contacts";
import { resolveBrandConfig } from "@/config/brand";

const publicKeys = [
  "siteName",
  "alternateName",
  "brandDescription",
  "brandLogoUrl",
  "brandSocialProfiles",
  "phone",
  "whatsapp",
  "founderName",
  "founderRole",
  "founderPhone",
  "founderWhatsapp",
  "email",
  "supportEmail",
  "techEmail",
  "address",
  "instagram",
  "linkedin",
  "facebook",
  "youtube",
  "x",
  "reddit",
  "github",
];

export async function publicLayoutData() {
  const settings: Record<string, string> = {};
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
    const contacts = resolveContactConfig(settings);
    const brand = resolveBrandConfig(settings);
    settings.phone = contacts.businessPhone;
    settings.whatsapp = contacts.businessWhatsapp;
    settings.founderPhone = contacts.founderPhone;
    settings.founderWhatsapp = contacts.founderWhatsapp;

    return {
      settings,
      contacts,
      brand,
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
    console.warn("Public settings unavailable. Using default business contacts.");
    const contacts = resolveContactConfig({});
    const brand = resolveBrandConfig({});
    return { settings, contacts, brand, services: [], plans: [] };
  }
}
