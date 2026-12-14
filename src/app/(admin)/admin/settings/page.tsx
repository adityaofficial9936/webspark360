import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { settingGroups } from "@/lib/admin-settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function Settings() {
  await requireRole(["ADMIN"]);
  const keys = [
    ...settingGroups.flatMap(([, keys]) => [...keys]),
    "paymentSplit",
    "taxEnabled",
  ];
  const records = await prisma.setting.findMany({
    where: { key: { in: keys } },
  });
  const values = Object.fromEntries(records.map((r) => [r.key, r.value]));
  const [advance, development, launch] = JSON.parse(
    values.paymentSplit || "[40,30,30]",
  );
  return <SettingsForm values={{ ...values, advance, development, launch }} />;
}
