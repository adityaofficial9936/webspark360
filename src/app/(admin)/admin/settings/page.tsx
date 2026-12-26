import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { settingGroups } from "@/lib/admin-settings";
import { resolveBrandConfig } from "@/config/brand";
import { resolveContactConfig } from "@/config/contacts";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function Settings() {
  await requireRole(["ADMIN"]);
  const keys = [
    ...settingGroups.flatMap(([, keys]) => [...keys]),
    "alternateName",
    "brandDescription",
    "brandLogoUrl",
    "brandSocialProfiles",
    "instagram",
    "linkedin",
    "facebook",
    "youtube",
    "x",
    "reddit",
    "github",
    "paymentSplit",
    "taxEnabled",
  ];
  const records = await prisma.setting.findMany({
    where: { key: { in: keys } },
  });
  const values = Object.fromEntries(records.map((r) => [r.key, r.value]));
  const contacts = resolveContactConfig(values);
  const brand = resolveBrandConfig(values);
  const [advance, development, launch] = JSON.parse(
    values.paymentSplit || "[40,30,30]",
  );
  return (
    <SettingsForm
      values={{
        ...values,
        alternateName: brand.alternateName,
        brandDescription: brand.brandDescription,
        brandLogoUrl: brand.brandLogoUrl,
        phone: contacts.businessPhone,
        whatsapp: contacts.businessWhatsapp,
        founderPhone: contacts.founderPhone,
        founderWhatsapp: contacts.founderWhatsapp,
        founderName: contacts.founderName,
        founderRole: contacts.founderRole,
        advance,
        development,
        launch,
      }}
      initialBrand={brand}
    />
  );
}
