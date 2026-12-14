import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://webspark360.com";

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
    lastModified: new Date(),
  }));

  try {
    const [services, posts, portfolio] = await Promise.all([
      prisma.service.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      prisma.post.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
      prisma.portfolioItem.findMany({ select: { slug: true, updatedAt: true } }),
    ]);

    return [
      ...staticRoutes,
      ...services.map((s) => ({ url: `${baseUrl}/services/${s.slug}`, lastModified: s.updatedAt })),
      ...posts.map((p) => ({ url: `${baseUrl}/blog/${p.slug}`, lastModified: p.updatedAt })),
      ...portfolio.map((item) => ({ url: `${baseUrl}/portfolio/${item.slug}`, lastModified: item.updatedAt })),
    ];
  } catch {
    return staticRoutes;
  }
}
