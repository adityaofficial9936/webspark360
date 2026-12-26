import { z } from "zod";

export const POST_STATUSES = ["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"] as const;
export type BlogPostStatus = (typeof POST_STATUSES)[number];

export function slugifyText(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(160)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only");

const safeAssetOrEmpty = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (s) =>
      s === "" ||
      /^\/(?!\/)/.test(s) ||
      z.url({ protocol: /^https$/ }).safeParse(s).success,
    "Use a relative `/images/...` path or HTTPS URL",
  )
  .transform((v) => v || null);

const canonicalOverrideSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (s) =>
      s === "" ||
      s === "https://webspark360.com" ||
      s.startsWith("https://webspark360.com/"),
    "Canonical override must be blank or start with https://webspark360.com/",
  )
  .transform((v) => v || null);

const optionalShort = (max = 240) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

export const blogPostPayloadSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(3).max(200),
  slug: slugSchema,
  excerpt: z.string().trim().min(10).max(600),
  content: z.string().trim().min(20).max(100000),
  coverImage: safeAssetOrEmpty,
  coverImageAlt: optionalShort(240),
  coverImageCaption: optionalShort(300),
  ogImage: safeAssetOrEmpty,
  seoTitle: optionalShort(120),
  seoDescription: optionalShort(320),
  canonicalOverride: canonicalOverrideSchema,
  noindex: z.boolean().default(false),
  primaryKeyword: optionalShort(140),
  status: z.enum(POST_STATUSES),
  scheduledAt: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || null),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999999).default(0),
  authorId: optionalShort(120),
  categoryId: optionalShort(120),
  tagNames: z.array(z.string().trim().min(1).max(60)).max(15).default([]),
  relatedServices: z.array(z.string().trim().min(1).max(120)).max(9).default([]),
  relatedPostIds: z.array(z.string().trim().min(1).max(120)).max(6).default([]),
  revisionNote: optionalShort(200),
});

export type BlogPostPayload = z.infer<typeof blogPostPayloadSchema>;

export const ALLOWED_STATUS_TRANSITIONS: Record<
  BlogPostStatus,
  readonly BlogPostStatus[]
> = {
  DRAFT: ["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"],
  SCHEDULED: ["SCHEDULED", "DRAFT", "PUBLISHED", "ARCHIVED"],
  PUBLISHED: ["PUBLISHED", "DRAFT", "ARCHIVED"],
  ARCHIVED: ["ARCHIVED", "DRAFT", "PUBLISHED"],
};

export function canTransitionStatus(
  from: BlogPostStatus,
  to: BlogPostStatus,
): boolean {
  return ALLOWED_STATUS_TRANSITIONS[from].includes(to);
}

export function resolveWorkflowState(params: {
  nextStatus: BlogPostStatus;
  scheduledAt?: Date | string | null;
  existingStatus?: BlogPostStatus | null;
  existingPublishedAt?: Date | null;
  now?: Date;
}):
  | {
      ok: true;
      status: BlogPostStatus;
      isPublished: boolean;
      publishedAt: Date | null;
      scheduledAt: Date | null;
      archivedAt: Date | null;
    }
  | { ok: false; error: string } {
  const now = params.now ?? new Date();
  const prevStatus = params.existingStatus ?? "DRAFT";

  if (!canTransitionStatus(prevStatus, params.nextStatus)) {
    return {
      ok: false,
      error: `Cannot move article directly from ${prevStatus} to ${params.nextStatus}.`,
    };
  }

  if (params.nextStatus === "SCHEDULED") {
    const parsedDate =
      params.scheduledAt instanceof Date
        ? params.scheduledAt
        : params.scheduledAt
          ? new Date(params.scheduledAt)
          : null;
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      return {
        ok: false,
        error: "Select a valid UTC publication date & time to schedule.",
      };
    }
    if (parsedDate.getTime() <= now.getTime()) {
      return {
        ok: false,
        error: "Scheduled publication time must be in the future.",
      };
    }
    return {
      ok: true,
      status: "SCHEDULED",
      isPublished: false,
      publishedAt: params.existingPublishedAt ?? null,
      scheduledAt: parsedDate,
      archivedAt: null,
    };
  }

  if (params.nextStatus === "PUBLISHED") {
    return {
      ok: true,
      status: "PUBLISHED",
      isPublished: true,
      publishedAt: params.existingPublishedAt ?? now,
      scheduledAt: null,
      archivedAt: null,
    };
  }

  if (params.nextStatus === "ARCHIVED") {
    return {
      ok: true,
      status: "ARCHIVED",
      isPublished: false,
      publishedAt: params.existingPublishedAt ?? null,
      scheduledAt: null,
      archivedAt: now,
    };
  }

  // DRAFT
  return {
    ok: true,
    status: "DRAFT",
    isPublished: false,
    publishedAt: params.existingPublishedAt ?? null,
    scheduledAt: null,
    archivedAt: null,
  };
}

export function buildDuplicateSlug(
  baseSlug: string,
  existingSlugs: Iterable<string>,
): string {
  const taken = new Set(existingSlugs);
  const candidate = `${baseSlug}-copy`;
  if (!taken.has(candidate)) return candidate;
  let counter = 2;
  while (taken.has(`${baseSlug}-copy-${counter}`)) {
    counter += 1;
  }
  return `${baseSlug}-copy-${counter}`;
}

export function isCategoryIndexable(
  publishedPostCount: number,
  minPosts = 3,
): boolean {
  return publishedPostCount >= minPosts;
}

export function computePostIndexNowPaths(params: {
  before: { slug: string; status: BlogPostStatus; noindex: boolean } | null;
  after: { slug: string; status: BlogPostStatus; noindex: boolean } | null;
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

  if (!beforePublic && !afterPublic) {
    return [];
  }

  const paths = new Set<string>(["/blog"]);
  if (beforePublic && params.before) {
    paths.add(`/blog/${encodeURIComponent(params.before.slug)}`);
  }
  if (afterPublic && params.after) {
    paths.add(`/blog/${encodeURIComponent(params.after.slug)}`);
  }
  return Array.from(paths);
}

export function formatIstTimestamp(date?: Date | string | null): string {
  if (!date) return "—";
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export const blogCategorySchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  name: z.string().trim().min(2).max(100),
  slug: slugSchema,
  description: optionalShort(500),
  serviceSlug: optionalShort(120),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const blogAuthorSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be at most 120 characters"),
  slug: slugSchema,
  designation: z
    .string()
    .trim()
    .min(2, "Designation must be at least 2 characters (e.g., Founder & CEO)")
    .max(120, "Designation must be at most 120 characters"),
  bio: z
    .string()
    .trim()
    .min(10, "Author bio must be at least 10 characters")
    .max(2000, "Author bio must be at most 2000 characters"),
  avatarImage: safeAssetOrEmpty,
  expertise: z.array(z.string().trim().min(1).max(60)).max(12).default([]),
  schemaPersonId: z
    .string()
    .trim()
    .max(200)
    .refine(
      (s) => s === "" || s.startsWith("https://webspark360.com/"),
      "Must be blank or a canonical webspark360.com/#... identifier",
    )
    .transform((v) => v || null),
  linkedin: safeAssetOrEmpty,
  x: safeAssetOrEmpty,
  instagram: safeAssetOrEmpty,
  youtube: safeAssetOrEmpty,
  isActive: z.boolean().default(true),
});

export type AuthorFormFieldErrors = Partial<
  Record<
    "name" | "slug" | "designation" | "bio" | "avatarImage" | "schemaPersonId" | "linkedin" | "x" | "instagram" | "youtube",
    string
  >
>;

export function validateAuthorFormClient(input: {
  id?: string;
  name: string;
  slug: string;
  designation: string;
  bio: string;
  avatarImage: string;
  expertise: string[];
  schemaPersonId: string;
  linkedin: string;
  x: string;
  instagram: string;
  youtube: string;
  isActive: boolean;
}): { ok: true } | { ok: false; fieldErrors: AuthorFormFieldErrors; summary: string } {
  const parsed = blogAuthorSchema.safeParse(input);
  if (parsed.success) return { ok: true };

  const fieldErrors: AuthorFormFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] || "") as keyof AuthorFormFieldErrors;
    if (key && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  const first = parsed.error.issues[0];
  return {
    ok: false,
    fieldErrors,
    summary: first?.message || "Please review the highlighted author fields.",
  };
}

export const mediaAssetSchema = z.object({
  url: safeAssetOrEmpty.refine((v) => Boolean(v), "Image URL or path is required"),
  altText: z.string().trim().min(2, "Alt text is required for accessibility").max(240),
  caption: optionalShort(300),
  width: z.number().int().positive().max(8000).nullable().optional(),
  height: z.number().int().positive().max(8000).nullable().optional(),
  mimeType: optionalShort(80),
  sizeBytes: z.number().int().min(0).max(50000000).nullable().optional(),
  source: z.enum(["repo", "upload", "external"]).default("external"),
});
