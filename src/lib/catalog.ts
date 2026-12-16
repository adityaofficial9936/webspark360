import { cache } from "react";
import { z } from "zod";
import { prisma } from "./prisma";

export const active = {
  where: { isActive: true },
  orderBy: { sortOrder: "asc" },
} as const;
export const copy = cache(async () => {
  const rows = await prisma.setting
    .findMany({
      where: {
        key: {
          in: [
            "siteName",
            "tagline",
            "heroSubtitle",
            "ctaTitle",
            "ctaDescription",
            "projectsDelivered",
            "happyCustomers",
            "trustMessage",
            "about",
            "address",
            "phone",
            "primaryDomain",
            "email",
            "privacyCopy",
            "refundCopy",
            "websiteTech",
            "websiteProblem",
            "websiteSolution",
            "process",
            "websiteFAQ",
          ],
        },
      },
    })
    .catch(() => []);
  const values: Record<string, string> = Object.fromEntries(
    rows.map(({ key, value }) => [key, value]),
  );
  return {
    siteName: values.siteName,
    tagline: values.tagline,
    heroSubtitle: values.heroSubtitle,
    ctaTitle: values.ctaTitle,
    ctaDescription: values.ctaDescription,
    projectsDelivered: values.projectsDelivered,
    happyCustomers: values.happyCustomers,
    trustMessage: values.trustMessage,
    about: values.about,
    address: values.address,
    phone: values.phone || "",
    primaryDomain: values.primaryDomain,
    email: values.email,
    privacyCopy: values.privacyCopy,
    refundCopy: values.refundCopy,
    websiteTech: values.websiteTech,
    websiteProblem: values.websiteProblem,
    websiteSolution: values.websiteSolution,
    process: z
      .array(z.tuple([z.string(), z.string()]))
      .parse(JSON.parse(values.process || "[]")),
    faq: z
      .array(z.object({ question: z.string(), answer: z.string() }))
      .parse(JSON.parse(values.websiteFAQ || "[]")),
  };
});

export const websitePlans = cache(() =>
  prisma.plan
    .findMany({
      ...active,
      where: {
        isActive: true,
        billingType: "ONE_TIME",
        service: { slug: "website-development", isActive: true },
      },
    })
    .catch(() => []),
);

export async function catalog() {
  const [plans, comparison, extras, care, infrastructure] = await Promise.all([
    websitePlans(),
    prisma.planFeatureRow.findMany(active).catch(() => []),
    prisma.addOn.findMany(active).catch(() => []),
    prisma.carePlan.findMany(active).catch(() => []),
    prisma.infrastructureTerm.findMany(active).catch(() => []),
  ]);
  return { plans, comparison, extras, care, infrastructure };
}

export type Catalog = Awaited<ReturnType<typeof catalog>>;
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const delivery = (p: Catalog["plans"][number]) =>
  `${p.deliveryMin}–${p.deliveryMax}${p.deliveryOpenEnded ? "+" : ""} working days`;
export const mailbox = (count: number) =>
  count === 0
    ? "Add-on"
    : count === 1
      ? "1 mailbox"
      : "Up to " + count + " mailboxes";

export function tables({ plans, comparison, extras, care }: Catalog) {
  const columns = plans.filter((p) =>
    ["starter", "professional", "premium", "elite"].includes(p.slug),
  );
  return [
    {
      title: "Compare packages",
      headers: ["Feature", ...columns.map((p) => p.name)],
      rows: columns.length
        ? comparison.map((row) => [
            row.label,
            ...columns.map(
              (p) =>
                row[p.slug as "starter" | "professional" | "premium" | "elite"],
            ),
          ])
        : [],
    },
    {
      title: "Add-ons",
      headers: ["Extra work", "Starting price"],
      rows: extras.map((item) => [
        item.name,
        money(item.price) + (item.unit ? " per " + item.unit : ""),
      ]),
    },
    {
      title: "Monthly care",
      headers: ["Care plan", "Included", "Time", "Per month"],
      rows: care.map((item) => [
        item.name,
        item.features.join(", "),
        item.supportMinutes + " min",
        money(item.price),
      ]),
    },
  ].filter((table) => table.rows.length);
}

export function commonFeatures(plans: Catalog["plans"]) {
  return (
    plans[0]?.features.filter(
      (feature) =>
        feature !== plans[0].scope &&
        plans.every((p) => p.features.includes(feature)),
    ) ?? []
  );
}

type Package = Catalog["plans"][number];

export function planSummary(plan: Package) {
  const audience = plan.bestFor ? "Best for " + plan.bestFor + "." : "";
  return [audience, plan.description === audience ? "" : plan.description]
    .filter(Boolean)
    .join(" ");
}

export function planScope(plan: Package, included: string[]) {
  return [
    plan.scope,
    ...plan.features.filter(
      (feature) => feature !== plan.scope && !included.includes(feature),
    ),
  ]
    .filter(Boolean)
    .join(" · ");
}
