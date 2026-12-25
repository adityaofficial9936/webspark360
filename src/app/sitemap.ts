import { origin as baseUrl } from "@/lib/site";
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { LEGACY_SERVICE_SLUGS, SERVICES } from "@/config/services";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/services",
    "/pricing",
    "/work",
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
      ...services
        .map((s) => s.slug)
        .filter((slug) => !LEGACY_SERVICE_SLUGS.has(slug)),
    ]);

    return [
      ...staticRoutes,
      ...Array.from(serviceSlugs).map((slug) => ({
        url: `${baseUrl}/services/${encodeURIComponent(slug)}`,
      })),
      ...(posts.length > 0
        ? [
            { url: `${baseUrl}/blog` },
            ...posts.map((p) => ({
              url: `${baseUrl}/blog/${encodeURIComponent(p.slug)}`,
              lastModified: p.updatedAt,
            })),
          ]
        : []),
      ...(portfolio.length > 0
        ? [
            { url: `${baseUrl}/portfolio` },
            ...portfolio.map((item) => ({
              url: `${baseUrl}/portfolio/${encodeURIComponent(item.slug)}`,
              lastModified: item.updatedAt,
            })),
          ]
        : []),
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
