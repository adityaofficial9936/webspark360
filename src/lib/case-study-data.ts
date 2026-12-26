import {
  CaseStudyProvenance,
  CaseStudyStatus,
  PostStatus,
  type Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  caseStudyBeforeAfterSchema,
  caseStudyScreenshotSchema,
  type CaseStudyBeforeAfterItem,
  type CaseStudyScreenshotItem,
} from "@/lib/case-study-workflow";

export function parseScreenshotsJson(raw: unknown): CaseStudyScreenshotItem[] {
  if (!Array.isArray(raw)) return [];
  const list: CaseStudyScreenshotItem[] = [];
  for (const item of raw) {
    const res = caseStudyScreenshotSchema.safeParse(item);
    if (res.success) list.push(res.data);
  }
  return list.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function parseBeforeAfterJson(raw: unknown): CaseStudyBeforeAfterItem[] {
  if (!Array.isArray(raw)) return [];
  const list: CaseStudyBeforeAfterItem[] = [];
  for (const item of raw) {
    const res = caseStudyBeforeAfterSchema.safeParse(item);
    if (res.success) list.push(res.data);
  }
  return list;
}

export const caseStudyPublicInclude = {
  service: {
    select: { id: true, title: true, slug: true },
  },
  testimonial: {
    select: {
      id: true,
      name: true,
      role: true,
      company: true,
      text: true,
      isActive: true,
    },
  },
} satisfies Prisma.PortfolioItemInclude;

export type CaseStudyFullRecord = Prisma.PortfolioItemGetPayload<{
  include: typeof caseStudyPublicInclude;
}>;

export async function getAdminCaseStudyStats() {
  try {
    const [total, published, drafts, archived, approvedCount] = await Promise.all([
      prisma.portfolioItem.count(),
      prisma.portfolioItem.count({ where: { status: CaseStudyStatus.PUBLISHED } }),
      prisma.portfolioItem.count({ where: { status: CaseStudyStatus.DRAFT } }),
      prisma.portfolioItem.count({ where: { status: CaseStudyStatus.ARCHIVED } }),
      prisma.portfolioItem.count({ where: { clientPermissionApproved: true } }),
    ]);
    return {
      total,
      published,
      drafts,
      archived,
      approvedCount,
      schemaReady: true,
    };
  } catch {
    try {
      const [total, active] = await Promise.all([
        prisma.portfolioItem.count(),
        prisma.portfolioItem.count({ where: { isActive: true } }),
      ]);
      return {
        total,
        published: active,
        drafts: Math.max(0, total - active),
        archived: 0,
        approvedCount: 0,
        schemaReady: false,
      };
    } catch {
      return {
        total: 0,
        published: 0,
        drafts: 0,
        archived: 0,
        approvedCount: 0,
        schemaReady: false,
      };
    }
  }
}

export async function listAdminCaseStudies(filters?: {
  q?: string;
  status?: string;
  provenance?: string;
  industry?: string;
  serviceSlug?: string;
}) {
  const q = filters?.q?.trim() || undefined;
  const status =
    filters?.status &&
    ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(filters.status)
      ? (filters.status as CaseStudyStatus)
      : undefined;
  const provenance =
    filters?.provenance &&
    ["CLIENT_PROJECT", "INTERNAL_PLATFORM", "UI_SHOWCASE", "EXPERIMENTAL"].includes(
      filters.provenance,
    )
      ? (filters.provenance as CaseStudyProvenance)
      : undefined;
  const industry = filters?.industry?.trim() || undefined;
  const serviceSlug = filters?.serviceSlug?.trim() || undefined;

  const where: Prisma.PortfolioItemWhereInput = {
    ...(status ? { status } : {}),
    ...(provenance ? { provenance } : {}),
    ...(industry ? { industry } : {}),
    ...(serviceSlug ? { relatedServices: { has: serviceSlug } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { client: { contains: q, mode: "insensitive" } },
            { slug: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  try {
    const items = await prisma.portfolioItem.findMany({
      where,
      include: caseStudyPublicInclude,
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    });
    return { items, schemaReady: true };
  } catch {
    return { items: [] as CaseStudyFullRecord[], schemaReady: false };
  }
}

export async function getAdminCaseStudyById(id: string) {
  try {
    return await prisma.portfolioItem.findUnique({
      where: { id },
      include: caseStudyPublicInclude,
    });
  } catch {
    return null;
  }
}

export async function getAdminCaseStudyWorkspaceContext() {
  try {
    const [services, approvedTestimonials, mediaAssets, publishedPosts] =
      await Promise.all([
        prisma.service.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: { id: true, title: true, slug: true },
        }),
        prisma.testimonial.findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          select: { id: true, name: true, role: true, company: true },
        }),
        prisma.mediaAsset.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
          select: { id: true, url: true, altText: true, caption: true },
        }),
        prisma.post.findMany({
          where: { status: PostStatus.PUBLISHED, isPublished: true },
          orderBy: [{ publishedAt: "desc" }],
          take: 50,
          select: { id: true, title: true, slug: true },
        }),
      ]);

    return {
      services,
      approvedTestimonials,
      mediaAssets,
      publishedPosts,
      schemaReady: true,
    };
  } catch {
    return {
      services: [],
      approvedTestimonials: [],
      mediaAssets: [],
      publishedPosts: [],
      schemaReady: false,
    };
  }
}

export async function listPublishedCaseStudies(): Promise<CaseStudyFullRecord[]> {
  try {
    return await prisma.portfolioItem.findMany({
      where: {
        status: CaseStudyStatus.PUBLISHED,
        isActive: true,
      },
      include: caseStudyPublicInclude,
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
    });
  } catch {
    try {
      const legacy = await prisma.portfolioItem.findMany({
        where: { isActive: true },
        include: { service: { select: { id: true, title: true, slug: true } } },
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return legacy.map((item) => ({
        ...item,
        status: CaseStudyStatus.PUBLISHED,
        provenance: CaseStudyProvenance.CLIENT_PROJECT,
        clientWebsite: null,
        industry: null,
        projectType: null,
        requirements: null,
        challenges: null,
        solution: null,
        approach: null,
        implementedFeatures: [],
        techStack: [],
        projectDuration: null,
        completedAt: null,
        featuredImage: item.images[0] || null,
        featuredImageAlt: item.title,
        featuredImageCaption: null,
        screenshots: [],
        beforeAfter: [],
        verifiedOutcomes: [],
        testimonialId: null,
        testimonial: null,
        relatedServices: item.service ? [item.service.slug] : [],
        relatedPostIds: [],
        seoTitle: null,
        seoDescription: null,
        ogImage: null,
        noindex: false,
        clientPermissionApproved: true,
        disclosureNote: null,
        publishedAt: item.createdAt,
        archivedAt: null,
        viewCount: 0,
        ctaClickCount: 0,
        liveSiteClickCount: 0,
      })) as CaseStudyFullRecord[];
    } catch {
      return [];
    }
  }
}

export async function getPublishedCaseStudyBySlug(
  slug: string,
): Promise<CaseStudyFullRecord | null> {
  try {
    const item = await prisma.portfolioItem.findFirst({
      where: {
        slug,
        status: CaseStudyStatus.PUBLISHED,
        isActive: true,
      },
      include: caseStudyPublicInclude,
    });
    if (!item) return null;
    if (item.testimonial && !item.testimonial.isActive) {
      return { ...item, testimonial: null, testimonialId: null };
    }
    return item;
  } catch {
    return null;
  }
}

export async function getRelatedPublishedPostsForIds(postIds: string[]) {
  if (!postIds.length) return [];
  try {
    return await prisma.post.findMany({
      where: {
        id: { in: postIds.slice(0, 6) },
        status: PostStatus.PUBLISHED,
        isPublished: true,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        coverImageAlt: true,
        readingTimeMin: true,
      },
    });
  } catch {
    return [];
  }
}
