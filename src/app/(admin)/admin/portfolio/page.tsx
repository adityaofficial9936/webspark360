import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import {
  getAdminCaseStudyStats,
  listAdminCaseStudies,
} from "@/lib/case-study-data";
import type {
  CaseStudyProvenanceValue,
  CaseStudyStatusValue,
} from "@/lib/case-study-workflow";
import {
  CaseStudiesDashboard,
  type AdminCaseStudyRow,
} from "@/components/admin/portfolio/CaseStudiesDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    provenance?: string;
    industry?: string;
    serviceSlug?: string;
  }>;
}) {
  const [session, sp, stats] = await Promise.all([
    requireRole([Role.ADMIN, Role.DEVELOPER]),
    searchParams,
    getAdminCaseStudyStats(),
  ]);

  const { items } = await listAdminCaseStudies(sp);

  const rows: AdminCaseStudyRow[] = items.map((item) => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    client: item.client,
    clientWebsite: item.clientWebsite,
    industry: item.industry,
    provenance: item.provenance as CaseStudyProvenanceValue,
    status: item.status as CaseStudyStatusValue,
    clientPermissionApproved: item.clientPermissionApproved,
    noindex: item.noindex,
    isFeatured: item.isFeatured,
    viewCount: item.viewCount,
    ctaClickCount: item.ctaClickCount,
    liveSiteClickCount: item.liveSiteClickCount,
    relatedServices: item.relatedServices,
    updatedAt: item.updatedAt.toISOString(),
  }));

  const industries = Array.from(
    new Set(
      items
        .map((i) => i.industry)
        .filter((x): x is string => Boolean(x?.trim())),
    ),
  );

  return (
    <CaseStudiesDashboard
      stats={stats}
      items={rows}
      filters={{
        q: sp.q || "",
        status: sp.status || "",
        provenance: sp.provenance || "",
        industry: sp.industry || "",
        serviceSlug: sp.serviceSlug || "",
      }}
      industries={industries}
      canDelete={session.user.role === Role.ADMIN}
      canPublish={session.user.role === Role.ADMIN}
    />
  );
}
