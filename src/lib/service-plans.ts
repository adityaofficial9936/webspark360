import { cache } from "react";
import { z } from "zod";
import { SERVICES } from "@/config/services";
import { prisma } from "./prisma";

export const planFields = z.object({
  startingPrice: z.int().min(0).max(999999999),
  shortDescription: z.string().trim().min(1).max(500),
  bullets: z.array(z.string().trim().min(1).max(200)).min(1).max(12),
});

export const planKey = (slug: string) => "service-plan:" + slug;

export const servicePlans = cache(async () => {
  const [rows, settings] = await Promise.all([
    prisma.service.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, title: true, startingPrice: true },
    }),
    prisma.setting.findMany({ where: { key: { startsWith: "service-plan:" } } }),
  ]);
  return SERVICES.filter((s) => s.slug !== "website-development").map((s) => {
    const row = rows.find((r) => r.slug === s.slug) ?? rows.find((r) => r.title === s.title);
    const setting = settings.find((item) => item.key === planKey(s.slug));
    const saved = setting && planFields.parse(JSON.parse(setting.value));
    return {
      slug: s.slug,
      title: s.title,
      serviceId: row?.id,
      startingPrice: row?.startingPrice ?? saved?.startingPrice ?? s.startingPrice,
      shortDescription: saved?.shortDescription ?? s.shortDescription,
      bullets: saved?.bullets ?? s.bullets,
    };
  });
});
