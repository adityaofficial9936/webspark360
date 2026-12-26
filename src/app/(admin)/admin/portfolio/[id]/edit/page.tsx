import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import {
  getAdminCaseStudyById,
  getAdminCaseStudyWorkspaceContext,
  parseBeforeAfterJson,
  parseScreenshotsJson,
} from "@/lib/case-study-data";
import type {
  CaseStudyProvenanceValue,
  CaseStudyStatusValue,
} from "@/lib/case-study-workflow";
import { CaseStudyEditor } from "@/components/admin/portfolio/CaseStudyEditor";

export const dynamic = "force-dynamic";

export default async function EditCaseStudyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, { id }, ctx] = await Promise.all([
    requireRole([Role.ADMIN, Role.DEVELOPER]),
    params,
    getAdminCaseStudyWorkspaceContext(),
  ]);

  const item = await getAdminCaseStudyById(id);
  if (!item) notFound();

  return (
    <CaseStudyEditor
      initialData={{
        id: item.id,
        title: item.title,
        slug: item.slug,
        client: item.client,
        clientWebsite: item.clientWebsite || "",
        industry: item.industry || "",
        projectType: item.projectType || "",
        provenance: item.provenance as CaseStudyProvenanceValue,
        summary: item.summary,
        requirements: item.requirements || "",
        challenges: item.challenges || "",
        solution: item.solution || "",
        approach: item.approach || "",
        implementedFeatures: item.implementedFeatures,
        techStack: item.techStack,
        projectDuration: item.projectDuration || "",
        completedAt: item.completedAt ? item.completedAt.toISOString() : "",
        featuredImage: item.featuredImage || item.images[0] || "",
        featuredImageAlt: item.featuredImageAlt || "",
        featuredImageCaption: item.featuredImageCaption || "",
        screenshots: parseScreenshotsJson(item.screenshots),
        beforeAfter: parseBeforeAfterJson(item.beforeAfter),
        results: item.results || "",
        verifiedOutcomes: item.verifiedOutcomes,
        serviceId: item.serviceId || "",
        testimonialId: item.testimonialId || "",
        relatedServices: item.relatedServices,
        relatedPostIds: item.relatedPostIds,
        seoTitle: item.seoTitle || "",
        seoDescription: item.seoDescription || "",
        ogImage: item.ogImage || "",
        noindex: item.noindex,
        clientPermissionApproved: item.clientPermissionApproved,
        disclosureNote: item.disclosureNote || "",
        status: item.status as CaseStudyStatusValue,
        isFeatured: item.isFeatured,
        sortOrder: item.sortOrder,
      }}
      services={ctx.services}
      approvedTestimonials={ctx.approvedTestimonials}
      mediaAssets={ctx.mediaAssets}
      publishedPosts={ctx.publishedPosts}
      canPublish={session.user.role === Role.ADMIN}
    />
  );
}
