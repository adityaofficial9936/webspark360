import { PostStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DEFAULT_BLOG_CATEGORIES, MIN_INDEXABLE_CATEGORY_POSTS } from "@/config/blog";
import { isCategoryIndexable } from "@/lib/blog-workflow";

export const blogPostPublicInclude = {
  author: {
    select: {
      id: true,
      name: true,
      slug: true,
      designation: true,
      bio: true,
      avatarImage: true,
      expertise: true,
      socialLinks: true,
      schemaPersonId: true,
    },
  },
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      serviceSlug: true,
    },
  },
  tags: {
    select: {
      tag: {
        select: { id: true, name: true, slug: true },
      },
    },
  },
} satisfies Prisma.PostInclude;

export type PublicBlogPost = Prisma.PostGetPayload<{
  include: typeof blogPostPublicInclude;
}>;

export async function getPublishedPostCount(): Promise<number> {
  try {
    return await prisma.post.count({
      where: { status: PostStatus.PUBLISHED, isPublished: true },
    });
  } catch {
    try {
      return await prisma.post.count({ where: { isPublished: true } });
    } catch {
      return 0;
    }
  }
}

export async function listPublicBlogPosts(params?: {
  categorySlug?: string;
  tagSlug?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, params?.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params?.pageSize ?? 9));
  const categorySlug = params?.categorySlug?.trim() || undefined;
  const tagSlug = params?.tagSlug?.trim() || undefined;
  const searchQuery = params?.searchQuery?.trim() || undefined;

  const where: Prisma.PostWhereInput = {
    status: PostStatus.PUBLISHED,
    isPublished: true,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(tagSlug ? { tags: { some: { tag: { slug: tagSlug } } } } : {}),
    ...(searchQuery
      ? {
          OR: [
            { title: { contains: searchQuery, mode: "insensitive" } },
            { excerpt: { contains: searchQuery, mode: "insensitive" } },
            { primaryKeyword: { contains: searchQuery, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  try {
    const [total, items, featured, categories] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        include: blogPostPublicInclude,
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      !categorySlug && !tagSlug && !searchQuery && page === 1
        ? prisma.post.findFirst({
            where: { status: PostStatus.PUBLISHED, isPublished: true, isFeatured: true },
            include: blogPostPublicInclude,
            orderBy: [{ publishedAt: "desc" }],
          })
        : Promise.resolve(null),
      prisma.blogCategory.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          serviceSlug: true,
          _count: {
            select: {
              posts: { where: { status: PostStatus.PUBLISHED, isPublished: true } },
            },
          },
        },
      }),
    ]);

    return {
      items,
      total,
      featured,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        serviceSlug: c.serviceSlug,
        publishedCount: c._count.posts,
        isIndexable: isCategoryIndexable(c._count.posts, MIN_INDEXABLE_CATEGORY_POSTS),
      })),
    };
  } catch {
    return {
      items: [] as PublicBlogPost[],
      total: 0,
      featured: null as PublicBlogPost | null,
      page: 1,
      pageSize,
      totalPages: 1,
      categories: DEFAULT_BLOG_CATEGORIES.map((c) => ({
        id: c.slug,
        name: c.name,
        slug: c.slug,
        description: c.description,
        serviceSlug: c.serviceSlug,
        publishedCount: 0,
        isIndexable: false,
      })),
    };
  }
}

export async function getPublishedPostBySlug(slug: string): Promise<PublicBlogPost | null> {
  try {
    return await prisma.post.findFirst({
      where: {
        slug,
        status: PostStatus.PUBLISHED,
        isPublished: true,
      },
      include: blogPostPublicInclude,
    });
  } catch {
    return null;
  }
}

export async function getRelatedPublishedPosts(
  post: PublicBlogPost,
  limit = 3,
): Promise<PublicBlogPost[]> {
  try {
    const explicitIds = post.relatedPostIds.filter((id) => id !== post.id);
    const items: PublicBlogPost[] = [];

    if (explicitIds.length > 0) {
      const explicit = await prisma.post.findMany({
        where: {
          id: { in: explicitIds },
          status: PostStatus.PUBLISHED,
          isPublished: true,
        },
        include: blogPostPublicInclude,
        take: limit,
      });
      items.push(...explicit);
    }

    if (items.length < limit) {
      const excludeIds = [post.id, ...items.map((i) => i.id)];
      const remaining = await prisma.post.findMany({
        where: {
          id: { notIn: excludeIds },
          status: PostStatus.PUBLISHED,
          isPublished: true,
          ...(post.categoryId ? { categoryId: post.categoryId } : {}),
        },
        include: blogPostPublicInclude,
        orderBy: [{ publishedAt: "desc" }],
        take: limit - items.length,
      });
      items.push(...remaining);
    }

    return items.slice(0, limit);
  } catch {
    return [];
  }
}

export async function getPublicBlogCategoryBySlug(slug: string) {
  try {
    const row = await prisma.blogCategory.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        serviceSlug: true,
        isActive: true,
      },
    });
    if (row && row.isActive) return row;
  } catch {
    // fallback below
  }
  const fallback = DEFAULT_BLOG_CATEGORIES.find((c) => c.slug === slug);
  if (!fallback) return null;
  return {
    id: fallback.slug,
    name: fallback.name,
    slug: fallback.slug,
    description: fallback.description,
    serviceSlug: fallback.serviceSlug,
    isActive: true,
  };
}

export async function getAdminBlogStats() {
  try {
    const [total, published, drafts, scheduled, archived] = await Promise.all([
      prisma.post.count(),
      prisma.post.count({ where: { status: PostStatus.PUBLISHED } }),
      prisma.post.count({ where: { status: PostStatus.DRAFT } }),
      prisma.post.count({ where: { status: PostStatus.SCHEDULED } }),
      prisma.post.count({ where: { status: PostStatus.ARCHIVED } }),
    ]);
    return { total, published, drafts, scheduled, archived, schemaReady: true };
  } catch {
    try {
      const [total, published] = await Promise.all([
        prisma.post.count(),
        prisma.post.count({ where: { isPublished: true } }),
      ]);
      return {
        total,
        published,
        drafts: Math.max(0, total - published),
        scheduled: 0,
        archived: 0,
        schemaReady: false,
      };
    } catch {
      return {
        total: 0,
        published: 0,
        drafts: 0,
        scheduled: 0,
        archived: 0,
        schemaReady: false,
      };
    }
  }
}

/**
 * Designed for a future Cron / worker endpoint to promote scheduled posts whose UTC time is due.
 * Does NOT run automatically in browser timers or unawaited request handlers.
 */
export async function promoteDueScheduledPosts(now = new Date()) {
  const due = await prisma.post.findMany({
    where: {
      status: PostStatus.SCHEDULED,
      scheduledAt: { lte: now },
    },
    select: { id: true, slug: true, noindex: true, scheduledAt: true },
  });

  const promoted: string[] = [];
  for (const item of due) {
    const updated = await prisma.post.updateMany({
      where: { id: item.id, status: PostStatus.SCHEDULED },
      data: {
        status: PostStatus.PUBLISHED,
        isPublished: true,
        publishedAt: item.scheduledAt ?? now,
        scheduledAt: null,
      },
    });
    if (updated.count > 0 && !item.noindex) {
      promoted.push(item.slug);
    }
  }
  return promoted;
}

export interface AdminBlogListFilter {
  q?: string;
  status?: string;
  categoryId?: string;
  authorId?: string;
  page?: number;
  pageSize?: number;
}

export async function listAdminBlogPosts(filter: AdminBlogListFilter = {}) {
  const page = Math.max(1, filter.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, filter.pageSize ?? 15));
  const q = filter.q?.trim() || undefined;
  const status =
    filter.status &&
    ["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"].includes(filter.status)
      ? (filter.status as PostStatus)
      : undefined;
  const categoryId = filter.categoryId?.trim() || undefined;
  const authorId = filter.authorId?.trim() || undefined;

  const where: Prisma.PostWhereInput = {
    ...(status ? { status } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(authorId ? { authorId } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { slug: { contains: q, mode: "insensitive" } },
            { primaryKeyword: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  try {
    const [total, items] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, designation: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { revisions: true, tags: true } },
        },
        orderBy: [{ updatedAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      schemaReady: true,
    };
  } catch {
    try {
      const legacyItems = await prisma.post.findMany({
        orderBy: [{ updatedAt: "desc" }],
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          isPublished: true,
          publishedAt: true,
          updatedAt: true,
        },
        take: pageSize,
      });
      return {
        items: legacyItems.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt,
          status: (p.isPublished ? "PUBLISHED" : "DRAFT") as PostStatus,
          isPublished: p.isPublished,
          publishedAt: p.publishedAt,
          scheduledAt: null,
          archivedAt: null,
          updatedAt: p.updatedAt,
          readingTimeMin: 1,
          viewCount: 0,
          ctaClickCount: 0,
          primaryKeyword: null,
          noindex: false,
          isFeatured: false,
          author: null,
          category: null,
          _count: { revisions: 0, tags: 0 },
        })),
        total: legacyItems.length,
        page: 1,
        pageSize,
        totalPages: 1,
        schemaReady: false,
      };
    } catch {
      return {
        items: [],
        total: 0,
        page: 1,
        pageSize,
        totalPages: 1,
        schemaReady: false,
      };
    }
  }
}

export async function getAdminBlogPostById(id: string) {
  try {
    return await prisma.post.findUnique({
      where: { id },
      include: {
        author: true,
        category: true,
        tags: { include: { tag: true } },
        revisions: {
          orderBy: { createdAt: "desc" },
          take: 25,
        },
      },
    });
  } catch {
    return null;
  }
}

export async function getAdminBlogWorkspaceContext() {
  try {
    const [authors, categories, tags, mediaAssets, otherPosts] = await Promise.all([
      prisma.blogAuthor.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
      prisma.blogCategory.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: {
          _count: {
            select: {
              posts: { where: { status: PostStatus.PUBLISHED, isPublished: true } },
            },
          },
        },
      }),
      prisma.blogTag.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { posts: true } } },
      }),
      prisma.mediaAsset.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.post.findMany({
        orderBy: [{ updatedAt: "desc" }],
        select: { id: true, title: true, slug: true, status: true },
        take: 100,
      }),
    ]);

    return {
      authors,
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        serviceSlug: c.serviceSlug,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
        publishedCount: c._count.posts,
        isIndexable: isCategoryIndexable(c._count.posts, MIN_INDEXABLE_CATEGORY_POSTS),
      })),
      tags: tags.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        postCount: t._count.posts,
      })),
      mediaAssets,
      otherPosts,
      schemaReady: true,
    };
  } catch {
    return {
      authors: [],
      categories: [],
      tags: [],
      mediaAssets: [],
      otherPosts: [],
      schemaReady: false,
    };
  }
}

export async function listAdminScheduledAndRecentPosts() {
  const snapshotMs = Date.now();
  try {
    const [scheduled, drafts, recentlyPublished] = await Promise.all([
      prisma.post.findMany({
        where: { status: PostStatus.SCHEDULED },
        include: {
          author: { select: { name: true } },
          category: { select: { name: true } },
        },
        orderBy: [{ scheduledAt: "asc" }],
      }),
      prisma.post.findMany({
        where: { status: PostStatus.DRAFT },
        include: {
          author: { select: { name: true } },
          category: { select: { name: true } },
        },
        orderBy: [{ updatedAt: "desc" }],
        take: 20,
      }),
      prisma.post.findMany({
        where: { status: PostStatus.PUBLISHED },
        include: {
          author: { select: { name: true } },
          category: { select: { name: true } },
        },
        orderBy: [{ publishedAt: "desc" }],
        take: 20,
      }),
    ]);
    return { scheduled, drafts, recentlyPublished, snapshotMs, schemaReady: true };
  } catch {
    return {
      scheduled: [],
      drafts: [],
      recentlyPublished: [],
      snapshotMs,
      schemaReady: false,
    };
  }
}

export async function getAdminBlogAnalyticsData() {
  try {
    const [posts, categories] = await Promise.all([
      prisma.post.findMany({
        orderBy: [{ viewCount: "desc" }, { ctaClickCount: "desc" }, { updatedAt: "desc" }],
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          viewCount: true,
          ctaClickCount: true,
          readingTimeMin: true,
          primaryKeyword: true,
          seoTitle: true,
          seoDescription: true,
          coverImage: true,
          coverImageAlt: true,
          relatedServices: true,
          publishedAt: true,
          noindex: true,
          category: { select: { name: true, slug: true } },
        },
      }),
      prisma.blogCategory.findMany({
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          serviceSlug: true,
          _count: {
            select: {
              posts: { where: { status: PostStatus.PUBLISHED, isPublished: true } },
            },
          },
        },
      }),
    ]);

    return {
      posts,
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        serviceSlug: c.serviceSlug,
        publishedCount: c._count.posts,
        isIndexable: isCategoryIndexable(c._count.posts, MIN_INDEXABLE_CATEGORY_POSTS),
      })),
      schemaReady: true,
    };
  } catch {
    return { posts: [], categories: [], schemaReady: false };
  }
}
