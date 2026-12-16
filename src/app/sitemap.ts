import { origin as baseUrl } from "@/lib/site";
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SERVICES } from "@/config/services";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/services",
    "/pricing",
    "/portfolio",
    "/blog",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/refund-policy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
  }));

  try {
    const [services, posts, portfolio] = await Promise.all([
      prisma.service.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.post.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.portfolioItem.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const serviceSlugs = new Set([
      ...SERVICES.map((s) => s.slug),
      ...services.map((s) => s.slug),
    ]);

    return [
      ...staticRoutes,
      ...Array.from(serviceSlugs).map((slug) => ({
        url: `${baseUrl}/services/${encodeURIComponent(slug)}`,
      })),
      ...posts.map((p) => ({
        url: `${baseUrl}/blog/${encodeURIComponent(p.slug)}`,
        lastModified: p.updatedAt,
      })),
      ...portfolio.map((item) => ({
        url: `${baseUrl}/portfolio/${encodeURIComponent(item.slug)}`,
        lastModified: item.updatedAt,
      })),
    ];
  } catch {
    return [
      ...staticRoutes,
      ...SERVICES.map((s) => ({
        url: `${baseUrl}/services/${encodeURIComponent(s.slug)}`,
      })),
    ];
  }
}
