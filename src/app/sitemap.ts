import { CaseStudyStatus, PostStatus } from "@prisma/client";
import type { MetadataRoute } from "next";
import { MIN_INDEXABLE_CATEGORY_POSTS } from "@/config/blog";
import { LEGACY_SERVICE_SLUGS, SERVICES } from "@/config/services";
import { isCategoryIndexable } from "@/lib/blog-workflow";
import { prisma } from "@/lib/prisma";
import { origin as baseUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

async function loadIndexableBlogEntries(): Promise<MetadataRoute.Sitemap> {
  try {
    const [posts, categories] = await Promise.all([
      prisma.post.findMany({
        where: {
          status: PostStatus.PUBLISHED,
          isPublished: true,
          noindex: false,
        },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogCategory.findMany({
        where: { isActive: true },
        select: {
          slug: true,
          updatedAt: true,
          _count: {
            select: {
              posts: {
                where: {
                  status: PostStatus.PUBLISHED,
                  isPublished: true,
                  noindex: false,
                },
              },
            },
          },
        },
      }),
    ]);

    if (posts.length === 0) return [];

    const categoryUrls = categories
      .filter((c) => isCategoryIndexable(c._count.posts, MIN_INDEXABLE_CATEGORY_POSTS))
      .map((c) => ({
        url: `${baseUrl}/blog/category/${encodeURIComponent(c.slug)}`,
        lastModified: c.updatedAt,
      }));

    return [
      { url: `${baseUrl}/blog` },
      ...categoryUrls,
      ...posts.map((p) => ({
        url: `${baseUrl}/blog/${encodeURIComponent(p.slug)}`,
        lastModified: p.updatedAt,
      })),
    ];
  } catch {
    try {
      const legacyPosts = await prisma.post.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      });
      if (legacyPosts.length === 0) return [];
      return [
        { url: `${baseUrl}/blog` },
        ...legacyPosts.map((p) => ({
          url: `${baseUrl}/blog/${encodeURIComponent(p.slug)}`,
          lastModified: p.updatedAt,
        })),
      ];
    } catch {
      return [];
    }
  }
}

async function loadIndexableCaseStudyEntries(): Promise<MetadataRoute.Sitemap> {
  try {
    const items = await prisma.portfolioItem.findMany({
      where: {
        status: CaseStudyStatus.PUBLISHED,
        isActive: true,
        noindex: false,
      },
      select: { slug: true, updatedAt: true },
    });
    return items.map((item) => ({
      url: `${baseUrl}/portfolio/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
    }));
  } catch {
    try {
      const legacy = await prisma.portfolioItem.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      });
      return legacy.map((item) => ({
        url: `${baseUrl}/portfolio/${encodeURIComponent(item.slug)}`,
        lastModified: item.updatedAt,
      }));
    } catch {
      return [];
    }
  }
}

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
    const [services, blogEntries, caseStudyEntries] = await Promise.all([
      prisma.service.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      loadIndexableBlogEntries(),
      loadIndexableCaseStudyEntries(),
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
      ...blogEntries,
      ...caseStudyEntries,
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
