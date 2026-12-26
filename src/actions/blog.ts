"use server";

import { revalidatePath } from "next/cache";
import { PostStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { notifyIndexNowPaths } from "@/lib/indexnow";
import { DEFAULT_BLOG_CATEGORIES } from "@/config/blog";
import { parseMarkdownArticle } from "@/lib/blog-markdown";
import {
  blogAuthorSchema,
  blogCategorySchema,
  blogPostPayloadSchema,
  buildDuplicateSlug,
  computePostIndexNowPaths,
  mediaAssetSchema,
  POST_STATUSES,
  resolveWorkflowState,
  slugifyText,
  type BlogPostStatus,
} from "@/lib/blog-workflow";

const BLOG_AUTHORING_ROLES = ["ADMIN", "DEVELOPER"] as const;

export async function saveBlogPostAction(rawPayload: unknown) {
  const session = await requireRole([...BLOG_AUTHORING_ROLES]);
  const parsed = blogPostPayloadSchema.safeParse(rawPayload);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      error: `${String(issue.path[0] || "Field")} — ${issue.message}`,
    };
  }
  const data = parsed.data;
  const isAdmin = session.user.role === "ADMIN";

  const existing = data.id
    ? await prisma.post.findUnique({
        where: { id: data.id },
        select: {
          id: true,
          slug: true,
          status: true,
          isPublished: true,
          publishedAt: true,
          noindex: true,
        },
      })
    : null;

  if (data.id && !existing) {
    return { error: "Post not found or deleted." };
  }

  if (!isAdmin) {
    if (data.status !== "DRAFT") {
      return {
        error:
          "Only administrators can publish, schedule, or archive articles. Save as Draft for review.",
      };
    }
    if (existing && existing.status !== PostStatus.DRAFT) {
      return {
        error:
          "Only administrators can edit published, scheduled, or archived articles. Duplicate as Draft instead.",
      };
    }
  }

  const conflictingSlug = await prisma.post.findFirst({
    where: {
      slug: data.slug,
      ...(existing ? { id: { not: existing.id } } : {}),
    },
    select: { id: true },
  });
  if (conflictingSlug) {
    return { error: `Slug "${data.slug}" is already used by another article.` };
  }

  const workflow = resolveWorkflowState({
    nextStatus: data.status,
    scheduledAt: data.scheduledAt,
    existingStatus: existing?.status,
    existingPublishedAt: existing?.publishedAt,
  });
  if (!workflow.ok) {
    return { error: workflow.error };
  }

  const articleMetrics = parseMarkdownArticle(data.content);
  const tagSlugs = Array.from(
    new Map(
      data.tagNames
        .map((name) => [slugifyText(name), name.trim()] as const)
        .filter(([slug]) => slug.length >= 2),
    ).entries(),
  );

  const savedId = await prisma.$transaction(async (tx) => {
    const upsertedTags = [];
    for (const [slug, name] of tagSlugs) {
      const tag = await tx.blogTag.upsert({
        where: { slug },
        create: { name, slug },
        update: {},
        select: { id: true },
      });
      upsertedTags.push(tag.id);
    }

    const postFields = {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      content: data.content,
      coverImage: data.coverImage,
      coverImageAlt: data.coverImageAlt,
      coverImageCaption: data.coverImageCaption,
      ogImage: data.ogImage,
      canonicalOverride: data.canonicalOverride,
      noindex: data.noindex,
      primaryKeyword: data.primaryKeyword,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      status: workflow.status as PostStatus,
      isPublished: workflow.isPublished,
      publishedAt: workflow.publishedAt,
      scheduledAt: workflow.scheduledAt,
      archivedAt: workflow.archivedAt,
      readingTimeMin: articleMetrics.readingTimeMin,
      isFeatured: data.isFeatured,
      sortOrder: data.sortOrder,
      authorId: data.authorId,
      categoryId: data.categoryId,
      relatedServices: data.relatedServices,
      relatedPostIds: data.relatedPostIds.filter((rid) => rid !== data.id),
    };

    const saved = existing
      ? await tx.post.update({
          where: { id: existing.id },
          data: {
            ...postFields,
            tags: {
              deleteMany: {},
              create: upsertedTags.map((tagId) => ({ tagId })),
            },
          },
          select: { id: true },
        })
      : await tx.post.create({
          data: {
            ...postFields,
            tags: {
              create: upsertedTags.map((tagId) => ({ tagId })),
            },
          },
          select: { id: true },
        });

    await tx.postRevision.create({
      data: {
        postId: saved.id,
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        status: workflow.status as PostStatus,
        savedById: session.user.id,
        savedByName: session.user.name || session.user.email || "Admin",
        note: data.revisionNote || (existing ? "Updated post" : "Created draft"),
      },
    });

    return saved.id;
  });

  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/blog");
  if (existing?.slug) {
    revalidatePath(`/blog/${encodeURIComponent(existing.slug)}`);
  }
  revalidatePath(`/blog/${encodeURIComponent(data.slug)}`);

  const notifyPaths = computePostIndexNowPaths({
    before: existing
      ? {
          slug: existing.slug,
          status: existing.status as BlogPostStatus,
          noindex: existing.noindex,
        }
      : null,
    after: {
      slug: data.slug,
      status: workflow.status,
      noindex: data.noindex,
    },
  });
  if (notifyPaths.length > 0) {
    notifyIndexNowPaths(notifyPaths);
  }

  return { success: true, id: savedId, status: workflow.status };
}

export async function transitionBlogPostStatusAction(
  id: string,
  nextStatus: BlogPostStatus,
  scheduledAtIso?: string | null,
) {
  const session = await requireRole(["ADMIN"]);
  if (!POST_STATUSES.includes(nextStatus)) {
    return { error: "Invalid status target." };
  }

  const existing = await prisma.post.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      content: true,
      seoTitle: true,
      seoDescription: true,
      status: true,
      publishedAt: true,
      noindex: true,
    },
  });
  if (!existing) return { error: "Article not found." };

  const workflow = resolveWorkflowState({
    nextStatus,
    scheduledAt: scheduledAtIso,
    existingStatus: existing.status as BlogPostStatus,
    existingPublishedAt: existing.publishedAt,
  });
  if (!workflow.ok) return { error: workflow.error };

  await prisma.$transaction(async (tx) => {
    await tx.post.update({
      where: { id },
      data: {
        status: workflow.status as PostStatus,
        isPublished: workflow.isPublished,
        publishedAt: workflow.publishedAt,
        scheduledAt: workflow.scheduledAt,
        archivedAt: workflow.archivedAt,
      },
    });
    await tx.postRevision.create({
      data: {
        postId: existing.id,
        title: existing.title,
        slug: existing.slug,
        excerpt: existing.excerpt,
        content: existing.content,
        seoTitle: existing.seoTitle,
        seoDescription: existing.seoDescription,
        status: workflow.status as PostStatus,
        savedById: session.user.id,
        savedByName: session.user.name || "Admin",
        note: `Status changed to ${workflow.status}`,
      },
    });
  });

  revalidatePath("/blog");
  revalidatePath(`/blog/${encodeURIComponent(existing.slug)}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/blog");

  const notifyPaths = computePostIndexNowPaths({
    before: {
      slug: existing.slug,
      status: existing.status as BlogPostStatus,
      noindex: existing.noindex,
    },
    after: {
      slug: existing.slug,
      status: workflow.status,
      noindex: existing.noindex,
    },
  });
  if (notifyPaths.length > 0) {
    notifyIndexNowPaths(notifyPaths);
  }

  return { success: true, status: workflow.status };
}

export async function duplicateBlogPostAction(id: string) {
  const session = await requireRole([...BLOG_AUTHORING_ROLES]);
  const source = await prisma.post.findUnique({
    where: { id },
    include: { tags: true },
  });
  if (!source) return { error: "Source article not found." };

  const existingSlugs = (
    await prisma.post.findMany({
      where: { slug: { startsWith: `${source.slug}-copy` } },
      select: { slug: true },
    })
  ).map((p) => p.slug);

  const newSlug = buildDuplicateSlug(source.slug, existingSlugs);

  const copy = await prisma.$transaction(async (tx) => {
    const created = await tx.post.create({
      data: {
        title: `${source.title} (Copy)`,
        slug: newSlug,
        excerpt: source.excerpt,
        content: source.content,
        coverImage: source.coverImage,
        coverImageAlt: source.coverImageAlt,
        coverImageCaption: source.coverImageCaption,
        ogImage: source.ogImage,
        seoTitle: source.seoTitle,
        seoDescription: source.seoDescription,
        primaryKeyword: source.primaryKeyword,
        noindex: source.noindex,
        status: PostStatus.DRAFT,
        isPublished: false,
        readingTimeMin: source.readingTimeMin,
        authorId: source.authorId,
        categoryId: source.categoryId,
        relatedServices: source.relatedServices,
        relatedPostIds: source.relatedPostIds,
        tags: {
          create: source.tags.map((t) => ({ tagId: t.tagId })),
        },
      },
      select: { id: true },
    });

    await tx.postRevision.create({
      data: {
        postId: created.id,
        title: `${source.title} (Copy)`,
        slug: newSlug,
        excerpt: source.excerpt,
        content: source.content,
        seoTitle: source.seoTitle,
        seoDescription: source.seoDescription,
        status: PostStatus.DRAFT,
        savedById: session.user.id,
        savedByName: session.user.name || "Admin",
        note: `Duplicated from ${source.slug}`,
      },
    });
    return created.id;
  });

  revalidatePath("/admin/blog");
  return { success: true, id: copy };
}

export async function restoreBlogRevisionAction(postId: string, revisionId: string) {
  const session = await requireRole([...BLOG_AUTHORING_ROLES]);
  const [post, revision] = await Promise.all([
    prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, slug: true, status: true, noindex: true },
    }),
    prisma.postRevision.findFirst({
      where: { id: revisionId, postId },
    }),
  ]);
  if (!post || !revision) return { error: "Revision not found." };
  if (post.status !== PostStatus.DRAFT && session.user.role !== "ADMIN") {
    return {
      error:
        "Only administrators can restore revisions on published, scheduled, or archived articles.",
    };
  }

  const metrics = parseMarkdownArticle(revision.content);

  await prisma.$transaction(async (tx) => {
    await tx.post.update({
      where: { id: post.id },
      data: {
        title: revision.title,
        excerpt: revision.excerpt,
        content: revision.content,
        seoTitle: revision.seoTitle,
        seoDescription: revision.seoDescription,
        readingTimeMin: metrics.readingTimeMin,
      },
    });
    await tx.postRevision.create({
      data: {
        postId: post.id,
        title: revision.title,
        slug: post.slug,
        excerpt: revision.excerpt,
        content: revision.content,
        seoTitle: revision.seoTitle,
        seoDescription: revision.seoDescription,
        status: post.status,
        savedById: session.user.id,
        savedByName: session.user.name || "Admin",
        note: `Restored revision from ${revision.createdAt.toISOString()}`,
      },
    });
  });

  revalidatePath(`/admin/blog/${post.id}/edit`);
  revalidatePath("/blog");
  if (post.status === PostStatus.PUBLISHED) {
    revalidatePath(`/blog/${encodeURIComponent(post.slug)}`);
    if (!post.noindex) {
      notifyIndexNowPaths([`/blog/${encodeURIComponent(post.slug)}`, "/blog"]);
    }
  }

  return { success: true };
}

export async function deleteBlogPostAction(id: string) {
  await requireRole(["ADMIN"]);
  const existing = await prisma.post.findUnique({
    where: { id },
    select: { slug: true, status: true, noindex: true },
  });
  if (!existing) return { error: "Article not found." };

  await prisma.post.delete({ where: { id } });

  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/blog");
  revalidatePath(`/blog/${encodeURIComponent(existing.slug)}`);

  if (existing.status === PostStatus.PUBLISHED && !existing.noindex) {
    notifyIndexNowPaths([`/blog/${encodeURIComponent(existing.slug)}`, "/blog"]);
  }
  return { success: true };
}

export async function saveBlogCategoryAction(raw: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = blogCategorySchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: `${String(issue.path[0] || "Category")} — ${issue.message}` };
  }
  const d = parsed.data;
  try {
    if (d.id) {
      await prisma.blogCategory.update({
        where: { id: d.id },
        data: {
          name: d.name,
          slug: d.slug,
          description: d.description,
          serviceSlug: d.serviceSlug,
          sortOrder: d.sortOrder,
          isActive: d.isActive,
        },
      });
    } else {
      await prisma.blogCategory.create({
        data: {
          name: d.name,
          slug: d.slug,
          description: d.description,
          serviceSlug: d.serviceSlug,
          sortOrder: d.sortOrder,
          isActive: d.isActive,
        },
      });
    }
  } catch {
    return { error: "Category slug already exists or could not be saved." };
  }
  revalidatePath("/admin/blog/categories");
  revalidatePath("/blog");
  return { success: true };
}

export async function seedDefaultBlogCategoriesAction(): Promise<{
  success?: boolean;
  error?: string;
}> {
  await requireRole(["ADMIN"]);
  try {
    await prisma.blogCategory.createMany({
      skipDuplicates: true,
      data: DEFAULT_BLOG_CATEGORIES.map((c) => ({
        name: c.name,
        slug: c.slug,
        description: c.description,
        serviceSlug: c.serviceSlug,
        sortOrder: c.sortOrder,
        isActive: true,
      })),
    });
  } catch {
    return { error: "Could not seed default categories. Ensure DB migration is applied." };
  }
  revalidatePath("/admin/blog/categories");
  revalidatePath("/blog");
  return { success: true };
}

export async function deleteBlogTagAction(tagId: string) {
  await requireRole(["ADMIN"]);
  const validId = z.string().min(1).max(120).safeParse(tagId);
  if (!validId.success) return { error: "Invalid tag ID." };
  await prisma.blogTag.delete({ where: { id: validId.data } });
  revalidatePath("/admin/blog/categories");
  return { success: true };
}

export async function saveBlogAuthorAction(raw: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = blogAuthorSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: `${String(issue.path[0] || "Author")} — ${issue.message}` };
  }
  const d = parsed.data;
  const socialLinks: Record<string, string> = {};
  if (d.linkedin) socialLinks.linkedin = d.linkedin;
  if (d.x) socialLinks.x = d.x;
  if (d.instagram) socialLinks.instagram = d.instagram;
  if (d.youtube) socialLinks.youtube = d.youtube;

  try {
    if (d.id) {
      await prisma.blogAuthor.update({
        where: { id: d.id },
        data: {
          name: d.name,
          slug: d.slug,
          designation: d.designation,
          bio: d.bio,
          avatarImage: d.avatarImage,
          expertise: d.expertise,
          schemaPersonId: d.schemaPersonId,
          socialLinks,
          isActive: d.isActive,
        },
      });
    } else {
      await prisma.blogAuthor.create({
        data: {
          name: d.name,
          slug: d.slug,
          designation: d.designation,
          bio: d.bio,
          avatarImage: d.avatarImage,
          expertise: d.expertise,
          schemaPersonId: d.schemaPersonId,
          socialLinks,
          isActive: d.isActive,
        },
      });
    }
  } catch {
    return { error: "Author slug already exists or could not be saved." };
  }
  revalidatePath("/admin/blog/authors");
  revalidatePath("/blog");
  return { success: true };
}

export async function seedFounderAuthorAction(): Promise<{
  success?: boolean;
  error?: string;
}> {
  await requireRole(["ADMIN"]);
  try {
    await prisma.blogAuthor.upsert({
      where: { slug: "aditya-yadav" },
      create: {
        name: "Aditya Yadav",
        slug: "aditya-yadav",
        designation: "Founder & CEO",
        bio: "Founder & CEO of WebSpark360 in Noida, Uttar Pradesh, leading Next.js web applications, custom software dashboards, SEO architecture, and workflow automation for growing businesses.",
        expertise: ["Next.js & React", "Technical SEO", "Custom Software", "Business Automation"],
        schemaPersonId: "https://webspark360.com/#founder",
        socialLinks: {
          linkedin: "https://www.linkedin.com/in/webspark-tech-a13086456/",
          youtube: "https://www.youtube.com/@adityayadav-d6m4z",
        },
        isActive: true,
        sortOrder: 1,
      },
      update: {},
    });
  } catch {
    return { error: "Could not initialize founder author. Ensure DB migration is applied." };
  }
  revalidatePath("/admin/blog/authors");
  return { success: true };
}

export async function saveMediaAssetAction(raw: unknown) {
  const session = await requireRole([...BLOG_AUTHORING_ROLES]);
  const parsed = mediaAssetSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: `${String(issue.path[0] || "Media")} — ${issue.message}` };
  }
  const d = parsed.data;
  if (!d.url) return { error: "Media URL is required." };

  await prisma.mediaAsset.upsert({
    where: { url: d.url },
    create: {
      url: d.url,
      altText: d.altText,
      caption: d.caption,
      width: d.width ?? null,
      height: d.height ?? null,
      mimeType: d.mimeType,
      sizeBytes: d.sizeBytes ?? null,
      source: d.source,
      uploadedById: session.user.id,
    },
    update: {
      altText: d.altText,
      caption: d.caption,
      width: d.width ?? undefined,
      height: d.height ?? undefined,
    },
  });
  revalidatePath("/admin/blog/media");
  return { success: true };
}

export async function deleteMediaAssetAction(id: string) {
  await requireRole(["ADMIN"]);
  const validId = z.string().min(1).max(120).safeParse(id);
  if (!validId.success) return { error: "Invalid asset ID." };
  await prisma.mediaAsset.delete({ where: { id: validId.data } });
  revalidatePath("/admin/blog/media");
  return { success: true };
}
