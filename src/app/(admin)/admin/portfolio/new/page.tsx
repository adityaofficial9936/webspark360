import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { getAdminCaseStudyWorkspaceContext } from "@/lib/case-study-data";
import { createRrrEngineeringDraftTemplate } from "@/lib/case-study-workflow";
import { CaseStudyEditor } from "@/components/admin/portfolio/CaseStudyEditor";

export const dynamic = "force-dynamic";

export default async function NewCaseStudyPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const [session, sp, ctx] = await Promise.all([
    requireRole([Role.ADMIN, Role.DEVELOPER]),
    searchParams,
    getAdminCaseStudyWorkspaceContext(),
  ]);

  const useRrrTemplate = sp.template === "rrr-engineering";
  const templateData = useRrrTemplate ? createRrrEngineeringDraftTemplate() : null;
  const webDevService = ctx.services.find((s) => s.slug === "website-development");

  return (
    <CaseStudyEditor
      initialData={
        templateData
          ? {
              ...templateData,
              serviceId: webDevService?.id || "",
            }
          : null
      }
      isNewTemplate={useRrrTemplate}
      services={ctx.services}
      approvedTestimonials={ctx.approvedTestimonials}
      mediaAssets={ctx.mediaAssets}
      publishedPosts={ctx.publishedPosts}
      canPublish={session.user.role === Role.ADMIN}
    />
  );
}
