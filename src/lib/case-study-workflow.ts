import { z } from "zod";

export const CASE_STUDY_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type CaseStudyStatusValue = (typeof CASE_STUDY_STATUSES)[number];

export const CASE_STUDY_PROVENANCES = [
  "CLIENT_PROJECT",
  "INTERNAL_PLATFORM",
  "UI_SHOWCASE",
  "EXPERIMENTAL",
] as const;
export type CaseStudyProvenanceValue = (typeof CASE_STUDY_PROVENANCES)[number];

export const PROVENANCE_LABELS: Record<CaseStudyProvenanceValue, string> = {
  CLIENT_PROJECT: "Genuine Client Project",
  INTERNAL_PLATFORM: "Internal Production Platform",
  UI_SHOWCASE: "UI & Architecture Showcase",
  EXPERIMENTAL: "Personal / Experimental Project",
};

const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters")
  .max(160)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only");

const safeAssetOrEmpty = z
  .string()
  .nullable()
  .optional()
  .transform((v) => (v ?? "").trim())
  .pipe(
    z
      .string()
      .max(2000)
      .refine(
        (s) =>
          s === "" ||
          /^\/(?!\/)/.test(s) ||
          z.url({ protocol: /^https$/ }).safeParse(s).success,
        "Use a relative `/images/...` path or HTTPS URL",
      ),
  )
  .transform((v) => v || null);

const safeHttpsUrlOrEmpty = z
  .string()
  .nullable()
  .optional()
  .transform((v) => (v ?? "").trim())
  .pipe(
    z
      .string()
      .max(500)
      .refine(
        (s) => s === "" || z.url({ protocol: /^https$/ }).safeParse(s).success,
        "Enter a full https:// URL",
      ),
  )
  .transform((v) => v || null);

const optionalText = (max = 20000) =>
  z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v ?? "").trim())
    .pipe(z.string().max(max))
    .transform((v) => v || null);

export const caseStudyScreenshotSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Screenshot URL is required")
    .max(2000)
    .refine(
      (s) =>
        /^\/(?!\/)/.test(s) ||
        z.url({ protocol: /^https$/ }).safeParse(s).success,
      "Use a local `/images/...` path or HTTPS URL",
    ),
  altText: z
    .string()
    .trim()
    .min(2, "Screenshot alt text is required for accessibility")
    .max(240),
  caption: optionalText(300),
  sortOrder: z.number().int().min(0).max(999).default(0),
  permissionConfirmed: z.boolean().default(false),
});

export type CaseStudyScreenshotItem = z.infer<typeof caseStudyScreenshotSchema>;

export const caseStudyBeforeAfterSchema = z.object({
  label: z.string().trim().min(2, "Comparison label is required").max(120),
  beforeImage: safeAssetOrEmpty,
  beforeAlt: optionalText(240),
  afterImage: safeAssetOrEmpty,
  afterAlt: optionalText(240),
  caption: optionalText(400),
});

export type CaseStudyBeforeAfterItem = z.infer<typeof caseStudyBeforeAfterSchema>;

export const caseStudyPayloadSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(3, "Project title must be at least 3 characters").max(200),
  slug: slugSchema,
  client: z.string().trim().min(2, "Client name is required").max(140),
  clientWebsite: safeHttpsUrlOrEmpty,
  industry: optionalText(120),
  projectType: optionalText(120),
  provenance: z.enum(CASE_STUDY_PROVENANCES),
  summary: z.string().trim().min(15, "Summary must be at least 15 characters").max(3000),
  requirements: optionalText(30000),
  challenges: optionalText(30000),
  solution: optionalText(30000),
  approach: optionalText(30000),
  implementedFeatures: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  techStack: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  projectDuration: optionalText(100),
  completedAt: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || null),
  featuredImage: safeAssetOrEmpty,
  featuredImageAlt: optionalText(240),
  featuredImageCaption: optionalText(300),
  screenshots: z.array(caseStudyScreenshotSchema).max(16).default([]),
  beforeAfter: z.array(caseStudyBeforeAfterSchema).max(8).default([]),
  results: optionalText(4000),
  verifiedOutcomes: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
  serviceId: optionalText(120),
  testimonialId: optionalText(120),
  relatedServices: z.array(z.string().trim().min(1).max(120)).max(9).default([]),
  relatedPostIds: z.array(z.string().trim().min(1).max(120)).max(6).default([]),
  seoTitle: optionalText(120),
  seoDescription: optionalText(320),
  ogImage: safeAssetOrEmpty,
  noindex: z.boolean().default(false),
  clientPermissionApproved: z.boolean().default(false),
  disclosureNote: optionalText(400),
  status: z.enum(CASE_STUDY_STATUSES),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999999).default(0),
});

export type CaseStudyPayload = z.infer<typeof caseStudyPayloadSchema>;

const UNRESOLVED_PLACEHOLDER_RE =
  /\[(confirm with client|tbd|todo|placeholder)[^\]]*\]/i;

export function hasUnresolvedCaseStudyPlaceholders(fields: {
  summary?: string | null;
  requirements?: string | null;
  challenges?: string | null;
  solution?: string | null;
  approach?: string | null;
  results?: string | null;
  disclosureNote?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  implementedFeatures?: string[];
  verifiedOutcomes?: string[];
}): boolean {
  const corpus = [
    fields.summary,
    fields.requirements,
    fields.challenges,
    fields.solution,
    fields.approach,
    fields.results,
    fields.disclosureNote,
    fields.seoTitle,
    fields.seoDescription,
    ...(fields.implementedFeatures || []),
    ...(fields.verifiedOutcomes || []),
  ]
    .filter((s): s is string => Boolean(s))
    .join("\n");

  return UNRESOLVED_PLACEHOLDER_RE.test(corpus);
}

/**
 * Enforces confidentiality, unresolved placeholder checks, and client disclosure rules before publishing:
 * - Genuine CLIENT_PROJECT case studies cannot transition to PUBLISHED without explicit clientPermissionApproved.
 * - Unresolved [CONFIRM WITH CLIENT] / [TBD] / [TODO] placeholders block publication.
 * - Attached client gallery screenshots require explicit permissionConfirmed: true for CLIENT_PROJECT.
 * - Optional outcomes, testimonials, and project timelines are never forced.
 */
export function validateCaseStudyPublishReadiness(params: {
  status: CaseStudyStatusValue;
  provenance: CaseStudyProvenanceValue;
  clientPermissionApproved: boolean;
  summary: string;
  requirements?: string | null;
  challenges?: string | null;
  solution?: string | null;
  approach?: string | null;
  results?: string | null;
  disclosureNote?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  implementedFeatures?: string[];
  verifiedOutcomes?: string[];
  screenshots?: Array<{ permissionConfirmed?: boolean }>;
}): { ok: true } | { ok: false; error: string } {
  if (params.status !== "PUBLISHED") return { ok: true };

  if (params.provenance === "CLIENT_PROJECT" && !params.clientPermissionApproved) {
    return {
      ok: false,
      error:
        "Client permission approval is required before publishing a Genuine Client Project case study.",
    };
  }
  if (params.summary.trim().length < 20) {
    return {
      ok: false,
      error: "Add a clear summary (at least 20 characters) before publishing.",
    };
  }
  if (hasUnresolvedCaseStudyPlaceholders(params)) {
    return {
      ok: false,
      error:
        "Resolve or remove all [CONFIRM WITH CLIENT] / confirmation placeholders before publishing.",
    };
  }
  if (
    params.provenance === "CLIENT_PROJECT" &&
    Array.isArray(params.screenshots) &&
    params.screenshots.some((s) => !s.permissionConfirmed)
  ) {
    return {
      ok: false,
      error:
        "Confirm client/owner permission for every attached gallery screenshot before publishing.",
    };
  }
  return { ok: true };
}

export function resolveCaseStudyStatusFields(params: {
  nextStatus: CaseStudyStatusValue;
  existingPublishedAt?: Date | null;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  if (params.nextStatus === "PUBLISHED") {
    return {
      status: "PUBLISHED" as const,
      isActive: true,
      publishedAt: params.existingPublishedAt ?? now,
      archivedAt: null,
    };
  }
  if (params.nextStatus === "ARCHIVED") {
    return {
      status: "ARCHIVED" as const,
      isActive: false,
      publishedAt: params.existingPublishedAt ?? null,
      archivedAt: now,
    };
  }
  return {
    status: "DRAFT" as const,
    isActive: false,
    publishedAt: params.existingPublishedAt ?? null,
    archivedAt: null,
  };
}

export function computeCaseStudyIndexNowPaths(params: {
  before: { slug: string; status: CaseStudyStatusValue; noindex: boolean } | null;
  after: { slug: string; status: CaseStudyStatusValue; noindex: boolean } | null;
}): string[] {
  const beforePublic = Boolean(
    params.before &&
      params.before.status === "PUBLISHED" &&
      !params.before.noindex,
  );
  const afterPublic = Boolean(
    params.after &&
      params.after.status === "PUBLISHED" &&
      !params.after.noindex,
  );

  if (!beforePublic && !afterPublic) return [];

  const paths = new Set<string>(["/work"]);
  if (beforePublic && params.before) {
    paths.add(`/portfolio/${encodeURIComponent(params.before.slug)}`);
  }
  if (afterPublic && params.after) {
    paths.add(`/portfolio/${encodeURIComponent(params.after.slug)}`);
  }
  return Array.from(paths);
}

export interface CaseStudySeoWarning {
  severity: "warning" | "info";
  code: string;
  message: string;
}

export function evaluateCaseStudySeoWarnings(params: {
  title: string;
  provenance: CaseStudyProvenanceValue;
  clientPermissionApproved: boolean;
  summary: string;
  requirements?: string | null;
  challenges?: string | null;
  solution?: string | null;
  approach?: string | null;
  results?: string | null;
  disclosureNote?: string | null;
  featuredImage?: string | null;
  featuredImageAlt?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  relatedServices?: string[];
  screenshots?: Array<{ url: string; altText: string; permissionConfirmed?: boolean }>;
}): CaseStudySeoWarning[] {
  const warnings: CaseStudySeoWarning[] = [];

  if (params.provenance === "CLIENT_PROJECT" && !params.clientPermissionApproved) {
    warnings.push({
      severity: "warning",
      code: "CLIENT_PERMISSION_REQUIRED",
      message: "Confirm client approval before publishing this genuine client case study.",
    });
  }
  if (hasUnresolvedCaseStudyPlaceholders(params)) {
    warnings.push({
      severity: "warning",
      code: "UNRESOLVED_PLACEHOLDERS",
      message:
        "Replace all [CONFIRM WITH CLIENT] placeholders with verified facts before publishing.",
    });
  }
  if (
    params.provenance === "CLIENT_PROJECT" &&
    (params.screenshots?.some((s) => !s.permissionConfirmed) ?? false)
  ) {
    warnings.push({
      severity: "warning",
      code: "UNCONFIRMED_SCREENSHOT_MEDIA",
      message:
        "Confirm owner/client permission on every gallery screenshot before publishing.",
    });
  }
  if (!params.seoTitle?.trim()) {
    warnings.push({
      severity: "info",
      code: "MISSING_SEO_TITLE",
      message: "Custom SEO title empty; project title + WebSpark360 will be used.",
    });
  }
  if (!params.seoDescription?.trim()) {
    warnings.push({
      severity: "info",
      code: "MISSING_META_DESC",
      message: "Meta description empty; project summary will be used.",
    });
  }
  if (params.featuredImage?.trim() && !params.featuredImageAlt?.trim()) {
    warnings.push({
      severity: "warning",
      code: "MISSING_FEATURED_ALT",
      message: "Add descriptive alt text for the featured image.",
    });
  }
  if (!params.requirements?.trim() || !params.solution?.trim()) {
    warnings.push({
      severity: "info",
      code: "INCOMPLETE_NARRATIVE",
      message: "Fill in Client Requirements and Proposed Solution for stronger buyer trust.",
    });
  }
  if ((params.relatedServices?.length ?? 0) === 0) {
    warnings.push({
      severity: "info",
      code: "NO_RELATED_SERVICES",
      message: "Link at least one WebSpark360 service (e.g. Website Development) to convert readers.",
    });
  }
  if ((params.screenshots?.length ?? 0) === 0 && !params.featuredImage?.trim()) {
    warnings.push({
      severity: "info",
      code: "NO_VISUAL_ASSETS",
      message: "Attach verified screenshots from the Media Library.",
    });
  }
  return warnings;
}

/**
 * Generates an honest pre-filled draft template for WebSpark360's verified
 * RRR Engineering Private Limited client engagement using ONLY confirmed public facts.
 * Leaves all unverified metrics, timelines, and client permission strictly blank/false.
 */
export function createRrrEngineeringDraftTemplate() {
  return {
    title: "RRR Engineering Private Limited — Corporate Website Development",
    slug: "rrr-engineering-corporate-website",
    client: "RRR Engineering Private Limited",
    clientWebsite: "https://rrrengineeringpvtltd.com",
    industry: "Engineering & Industrial",
    projectType: "Corporate Business Website",
    provenance: "CLIENT_PROJECT" as const,
    summary:
      "Responsive corporate website built for RRR Engineering Private Limited showcasing 5 to 1010 kVA power generation equipment, electrical panels, and transformers with WhatsApp enquiry integration.",
    requirements:
      "## Client Requirements\n\n- [CONFIRM WITH CLIENT] Document RRR Engineering's core digital goals and product catalog priorities.\n- [CONFIRM WITH CLIENT] Capture buyer enquiry channels (WhatsApp / email / phone).",
    challenges:
      "## Business Challenges\n\n- [CONFIRM WITH CLIENT] Summarize legacy visibility bottlenecks or technical constraints addressed before launch.",
    solution:
      "## Proposed Solution & Architecture\n\n- Built a fast, responsive Next.js corporate showcase organizing power solution categories clearly for industrial buyers.\n- Integrated direct WhatsApp and quotation enquiry pathways accessible cleanly on mobile and desktop.",
    approach:
      "## Development Approach\n\n1. Scope alignment around industrial product lines.\n2. Mobile-first UI implementation and responsive verification.\n3. Production deployment on custom business domain.",
    implementedFeatures: [
      "Product & Service Showcase (5 to 1010 kVA Systems)",
      "Mobile-Responsive Corporate Layout",
      "WhatsApp Enquiry Integration",
      "SEO-Ready Metadata & Clean URL Structure",
    ],
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    projectDuration: "",
    completedAt: "",
    featuredImage: "/images/work/rrr-engineering.webp",
    featuredImageAlt: "RRR Engineering Private Limited corporate website homepage",
    featuredImageCaption: "RRR Engineering Pvt. Ltd. homepage live preview",
    screenshots: [
      {
        url: "/images/work/rrr-engineering.webp",
        altText: "RRR Engineering Private Limited desktop homepage showcase",
        caption: "Homepage hero and industrial power solutions overview",
        sortOrder: 0,
        permissionConfirmed: false,
      },
      {
        url: "/images/work/rrr-engineering-2.webp",
        altText: "RRR Engineering Private Limited product and client section view",
        caption: "Secondary product showcase and supplied brand highlights",
        sortOrder: 1,
        permissionConfirmed: false,
      },
    ],
    beforeAfter: [],
    results: "",
    verifiedOutcomes: [],
    serviceId: "",
    testimonialId: "",
    relatedServices: ["website-development", "seo-growth", "crm-chatbots"],
    relatedPostIds: [],
    seoTitle: "RRR Engineering Private Limited Case Study | WebSpark360",
    seoDescription:
      "How WebSpark360 engineered a responsive corporate website for RRR Engineering Private Limited showcasing industrial power systems and direct buyer enquiry flows.",
    ogImage: "/images/work/rrr-engineering.webp",
    noindex: false,
    clientPermissionApproved: false,
    disclosureNote: "",
    status: "DRAFT" as const,
    isFeatured: true,
    sortOrder: 1,
  };
}
