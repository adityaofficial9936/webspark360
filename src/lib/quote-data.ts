import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./prisma";
import { active } from "./catalog";
import { splitSchema } from "./quotation";
import { resolveContactConfig } from "@/config/contacts";

export const details = {
  items: { orderBy: { position: "asc" } },
  milestones: { orderBy: { position: "asc" } },
} as const;
export type FullQuote = Prisma.QuoteGetPayload<{ include: typeof details }>;
export const snapshotSchema = z.object({
  siteName: z.string(),
  phone: z.string(),
  email: z.email(),
  address: z.string(),
  domain: z.string(),
  terms: z.array(
    z.object({
      number: z.number(),
      title: z.string(),
      clauses: z.array(z.string()),
    }),
  ),
  infrastructure: z.array(z.string()),
});
export async function quoteDefaults() {
  const rows = await prisma.setting.findMany({
    where: {
      key: {
        in: [
          "siteName",
          "phone",
          "whatsapp",
          "founderPhone",
          "founderWhatsapp",
          "email",
          "address",
          "primaryDomain",
          "paymentSplit",
          "quoteValidityDays",
        ],
      },
    },
  });
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const contacts = resolveContactConfig(settings);
  return {
    split: splitSchema.parse(JSON.parse(settings.paymentSplit || "[40,30,30]")),
    validity: Number(settings.quoteValidityDays || 15),
    business: {
      siteName: contacts.siteName,
      phone: contacts.businessPhone,
      email: contacts.email,
      address: contacts.address,
      domain: settings.primaryDomain || "webspark360.com",
    },
  };
}

export async function snapshot() {
  const [defaults, terms, infra] = await Promise.all([
    quoteDefaults(),
    prisma.termsSection.findMany(active),
    prisma.infrastructureTerm.findMany(active),
  ]);
  return {
    split: defaults.split,
    content: snapshotSchema.parse({
      ...defaults.business,
      terms,
      infrastructure: infra.map((t) => t.text),
    }),
  };
}

// Expire outstanding quotes on access, including before each state transition.
export async function expireQuotes() {
  const now = new Date();
  await prisma.quote.updateMany({
    where: {
      status: { in: ["DRAFT", "SENT"] },
      validUntil: { lt: now },
      OR: [
        { sendingAt: null },
        { sendingAt: { lt: new Date(now.getTime() - 300000) } },
      ],
    },
    data: { status: "EXPIRED", sendingAt: null },
  });
}
export async function findQuote(id: string) {
  await expireQuotes();
  return prisma.quote.findUnique({ where: { id }, include: details });
}
