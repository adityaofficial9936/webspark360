"use server";

import { revalidatePath } from "next/cache";
import { CaseStudyProvenance, CaseStudyStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { buildDuplicateSlug, slugifyText } from "@/lib/blog-workflow";
import { parseScreenshotsJson } from "@/lib/case-study-data";
import {
  caseStudyPayloadSchema,
  computeCaseStudyIndexNowPaths,
  resolveCaseStudyStatusFields,
  validateCaseStudyPublishReadiness,
  type CaseStudyProvenanceValue,
  type CaseStudyStatusValue,
} from "@/lib/case-study-workflow";
import { notifyIndexNowPaths } from "@/lib/indexnow";
import { prisma } from "@/lib/prisma";

const CASE_STUDY_AUTHORING_ROLES = ["ADMIN", "DEVELOPER"] as const;

function parseOptionalDate(val: string | null | undefined): Date | null {
  if (!val) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function saveCaseStudyAction(rawPayload: unknown) {
  const session = await requireRole([...CASE_STUDY_AUTHORING_ROLES]);
  const parsed = caseStudyPayloadSchema.safeParse(rawPayload);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      error: `${String(issue.path[0] || "Field")} — ${issue.message}`,
    };
  }
  const data = parsed.data;
  const isAdmin = session.user.role === "ADMIN";

  const existing = data.id
    ? await prisma.portfolioItem.findUnique({
        where: { id: data.id },
        select: {
          id: true,
          slug: true,
          status: true,
          isActive: true,
          publishedAt: true,
          noindex: true,
        },
      })
    : null;

  if (data.id && !existing) {
    return { error: "Case study not found or deleted." };
  }

  if (!isAdmin) {
    if (data.status !== "DRAFT") {
      return {
        error:
          "Only administrators can publish or archive case studies. Save as Draft for review.",
      };
    }
    if (existing && existing.status !== CaseStudyStatus.DRAFT) {
      return {
        error:
          "Only administrators can modify published or archived case studies. Duplicate as Draft instead.",
      };
    }
  }

  const readiness = validateCaseStudyPublishReadiness({
    status: data.status,
    provenance: data.provenance,
    clientPermissionApproved: data.clientPermissionApproved,
    summary: data.summary,
    requirements: data.requirements,
    challenges: data.challenges,
    solution: data.solution,
    approach: data.approach,
    results: data.results,
    disclosureNote: data.disclosureNote,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
    implementedFeatures: data.implementedFeatures,
    verifiedOutcomes: data.verifiedOutcomes,
    screenshots: data.screenshots,
  });
  if (!readiness.ok) {
    return { error: readiness.error };
  }

  const conflictingSlug = await prisma.portfolioItem.findFirst({
    where: {
      slug: data.slug,
      ...(existing ? { id: { not: existing.id } } : {}),
    },
    select: { id: true },
  });
  if (conflictingSlug) {
    return {
      error: `Slug "${data.slug}" is already used by another case study.`,
    };
  }

  // Only allow referencing genuinely active testimonials
  let verifiedTestimonialId: string | null = null;
  if (data.testimonialId) {
    const activeTestimonial = await prisma.testimonial.findFirst({
      where: { id: data.testimonialId, isActive: true },
      select: { id: true },
    });
    if (!activeTestimonial) {
      return {
        error:
          "Selected testimonial is not active/approved. Approve the testimonial before linking it publicly.",
      };
    }
    verifiedTestimonialId = activeTestimonial.id;
  }

  // Sync legacy images[] and results cleanly for backward compatibility
  const combinedImages = Array.from(
    new Set(
      [data.featuredImage, ...data.screenshots.map((s) => s.url)].filter(
        (v): v is string => Boolean(v),
      ),
    ),
  );
  const syncedResults =
    data.results ||
    (data.verifiedOutcomes.length > 0
      ? data.verifiedOutcomes.join("\n")
      : null);

  const statusFields = resolveCaseStudyStatusFields({
    nextStatus: data.status,
    existingPublishedAt: existing?.publishedAt,
  });

  const payload = {
    title: data.title,
    slug: data.slug,
    client: data.client,
    clientWebsite: data.clientWebsite,
    industry: data.industry,
    projectType: data.projectType,
    provenance: data.provenance as CaseStudyProvenance,
    summary: data.summary,
    requirements: data.requirements,
    challenges: data.challenges,
    solution: data.solution,
    approach: data.approach,
    implementedFeatures: data.implementedFeatures,
    techStack: data.techStack,
    projectDuration: data.projectDuration,
    completedAt: parseOptionalDate(data.completedAt),
    featuredImage: data.featuredImage,
    featuredImageAlt: data.featuredImageAlt,
    featuredImageCaption: data.featuredImageCaption,
    screenshots: data.screenshots as unknown as Prisma.InputJsonValue,
    beforeAfter: data.beforeAfter as unknown as Prisma.InputJsonValue,
    results: syncedResults,
    verifiedOutcomes: data.verifiedOutcomes,
    images: combinedImages,
    serviceId: data.serviceId,
    testimonialId: verifiedTestimonialId,
    relatedServices: data.relatedServices,
    relatedPostIds: data.relatedPostIds,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
    ogImage: data.ogImage,
    noindex: data.noindex,
    clientPermissionApproved: data.clientPermissionApproved,
    disclosureNote: data.disclosureNote,
    status: statusFields.status as CaseStudyStatus,
    isActive: statusFields.isActive,
    publishedAt: statusFields.publishedAt,
    archivedAt: statusFields.archivedAt,
    isFeatured: data.isFeatured,
    sortOrder: data.sortOrder,
  };

  const saved = existing
    ? await prisma.portfolioItem.update({
        where: { id: existing.id },
        data: payload,
        select: { id: true, slug: true },
      })
    : await prisma.portfolioItem.create({
        data: payload,
        select: { id: true, slug: true },
      });

  revalidatePath("/work");
  revalidatePath("/portfolio");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/portfolio");
  if (existing?.slug) {
    revalidatePath(`/portfolio/${encodeURIComponent(existing.slug)}`);
  }
  revalidatePath(`/portfolio/${encodeURIComponent(saved.slug)}`);

  const notifyPaths = computeCaseStudyIndexNowPaths({
    before: existing
      ? {
          slug: existing.slug,
          status: existing.status as CaseStudyStatusValue,
          noindex: existing.noindex,
        }
      : null,
    after: {
      slug: saved.slug,
      status: data.status,
      noindex: data.noindex,
    },
  });
  if (notifyPaths.length > 0) {
    notifyIndexNowPaths(notifyPaths);
  }

  return { success: true, id: saved.id, status: data.status };
}

export async function transitionCaseStudyStatusAction(
  id: string,
  nextStatus: CaseStudyStatusValue,
) {
  await requireRole(["ADMIN"]);
  const existing = await prisma.portfolioItem.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      status: true,
      provenance: true,
      clientPermissionApproved: true,
      summary: true,
      requirements: true,
      challenges: true,
      solution: true,
      approach: true,
      results: true,
      disclosureNote: true,
      seoTitle: true,
      seoDescription: true,
      implementedFeatures: true,
      verifiedOutcomes: true,
      screenshots: true,
      publishedAt: true,
      noindex: true,
    },
  });
  if (!existing) return { error: "Case study not found." };

  const readiness = validateCaseStudyPublishReadiness({
    status: nextStatus,
    provenance: existing.provenance as CaseStudyProvenanceValue,
    clientPermissionApproved: existing.clientPermissionApproved,
    summary: existing.summary,
    requirements: existing.requirements,
    challenges: existing.challenges,
    solution: existing.solution,
    approach: existing.approach,
    results: existing.results,
    disclosureNote: existing.disclosureNote,
    seoTitle: existing.seoTitle,
    seoDescription: existing.seoDescription,
    implementedFeatures: existing.implementedFeatures,
    verifiedOutcomes: existing.verifiedOutcomes,
    screenshots: parseScreenshotsJson(existing.screenshots),
  });
  if (!readiness.ok) return { error: readiness.error };

  const statusFields = resolveCaseStudyStatusFields({
    nextStatus,
    existingPublishedAt: existing.publishedAt,
  });

  await prisma.portfolioItem.update({
    where: { id },
    data: {
      status: statusFields.status as CaseStudyStatus,
      isActive: statusFields.isActive,
      publishedAt: statusFields.publishedAt,
      archivedAt: statusFields.archivedAt,
    },
  });

  revalidatePath("/work");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${encodeURIComponent(existing.slug)}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/portfolio");

  const notifyPaths = computeCaseStudyIndexNowPaths({
    before: {
      slug: existing.slug,
      status: existing.status as CaseStudyStatusValue,
      noindex: existing.noindex,
    },
    after: {
      slug: existing.slug,
      status: nextStatus,
      noindex: existing.noindex,
    },
  });
  if (notifyPaths.length > 0) {
    notifyIndexNowPaths(notifyPaths);
  }

  return { success: true, status: nextStatus };
}

export async function duplicateCaseStudyAction(id: string) {
  await requireRole([...CASE_STUDY_AUTHORING_ROLES]);
  const source = await prisma.portfolioItem.findUnique({ where: { id } });
  if (!source) return { error: "Source case study not found." };

  const existingSlugs = (
    await prisma.portfolioItem.findMany({
      where: { slug: { startsWith: `${source.slug}-copy` } },
      select: { slug: true },
    })
  ).map((p) => p.slug);

  const newSlug = buildDuplicateSlug(source.slug, existingSlugs);

  const copy = await prisma.portfolioItem.create({
    data: {
      title: `${source.title} (Copy)`,
      slug: slugifyText(newSlug),
      client: source.client,
      clientWebsite: source.clientWebsite,
      industry: source.industry,
      projectType: source.projectType,
      provenance: source.provenance,
      summary: source.summary,
      requirements: source.requirements,
      challenges: source.challenges,
      solution: source.solution,
      approach: source.approach,
      implementedFeatures: source.implementedFeatures,
      techStack: source.techStack,
      projectDuration: source.projectDuration,
      completedAt: source.completedAt,
      featuredImage: source.featuredImage,
      featuredImageAlt: source.featuredImageAlt,
      featuredImageCaption: source.featuredImageCaption,
      screenshots: source.screenshots as Prisma.InputJsonValue,
      beforeAfter: source.beforeAfter as Prisma.InputJsonValue,
      results: source.results,
      verifiedOutcomes: source.verifiedOutcomes,
      images: source.images,
      serviceId: source.serviceId,
      testimonialId: null,
      relatedServices: source.relatedServices,
      relatedPostIds: source.relatedPostIds,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
      ogImage: source.ogImage,
      noindex: source.noindex,
      // Safety: copies never inherit client approval flags automatically
      clientPermissionApproved: false,
      disclosureNote: source.disclosureNote,
      status: CaseStudyStatus.DRAFT,
      isActive: false,
      sortOrder: source.sortOrder,
    },
    select: { id: true },
  });

  revalidatePath("/admin/portfolio");
  return { success: true, id: copy.id };
}

export async function deleteCaseStudyAction(id: string) {
  await requireRole(["ADMIN"]);
  const validId = z.string().min(1).max(120).safeParse(id);
  if (!validId.success) return { error: "Invalid case study ID." };

  const existing = await prisma.portfolioItem.findUnique({
    where: { id: validId.data },
    select: { slug: true, status: true, noindex: true },
  });
  if (!existing) return { error: "Case study not found." };

  await prisma.portfolioItem.delete({ where: { id: validId.data } });

  revalidatePath("/work");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${encodeURIComponent(existing.slug)}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/portfolio");

  if (existing.status === CaseStudyStatus.PUBLISHED && !existing.noindex) {
    notifyIndexNowPaths([
      "/work",
      `/portfolio/${encodeURIComponent(existing.slug)}`,
    ]);
  }
  return { success: true };
}
