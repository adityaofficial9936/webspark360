/**
 * Phase 13 Extension Architecture — Multi-Platform Social Media Publishing & AI Studio Contracts
 *
 * Keeps published blog article entities strictly decoupled from social-channel distribution payloads,
 * OAuth credentials, scheduled platform jobs, and engagement polling.
 * External OAuth, paid APIs, and automated job queues are intentionally deferred until Phase 13.
 */

export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "x_twitter"
  | "linkedin"
  | "reddit"
  | "youtube";

export type SocialPublishJobStatus =
  | "DRAFT"
  | "QUEUED"
  | "PUBLISHING"
  | "PUBLISHED"
  | "FAILED"
  | "CANCELLED";

export interface BlogArticleSourcePayload {
  postId: string;
  slug: string;
  canonicalUrl: string;
  title: string;
  excerpt: string;
  plainSummary: string;
  primaryKeyword: string | null;
  categoryName: string | null;
  tags: string[];
  featuredImageUrl: string | null;
  featuredImageAlt: string | null;
  authorName: string | null;
  publishedAtIso: string | null;
}

export interface SocialAccountConnectionContract {
  id: string;
  platform: SocialPlatform;
  handle: string;
  profileUrl: string;
  isConnected: boolean;
  /** Encrypted external OAuth reference (managed solely in server vaults in Phase 13) */
  credentialRefId?: string;
}

export interface SocialMediaAssetVariant {
  platform: SocialPlatform;
  imageUrl?: string;
  carouselSlideUrls?: string[];
  videoScript?: string;
  videoAssetUrl?: string;
}

export interface SocialDistributionDraft {
  id: string;
  sourcePostId: string;
  platform: SocialPlatform;
  caption: string;
  hashtags: string[];
  utmUrl: string;
  media?: SocialMediaAssetVariant;
  scheduledForUtc?: string | null;
}

export interface SocialPublishJobContract {
  id: string;
  distributionDraftId: string;
  platform: SocialPlatform;
  status: SocialPublishJobStatus;
  scheduledAtUtc: string;
  publishedAtUtc?: string | null;
  externalPostId?: string | null;
  externalPostUrl?: string | null;
  attemptCount: number;
  lastError?: string | null;
  retryAtUtc?: string | null;
  metricsSnapshot?: {
    impressions?: number;
    clicks?: number;
    likes?: number;
    comments?: number;
    shares?: number;
    capturedAtUtc: string;
  };
}

export interface BlogToSocialTransformer {
  readonly phase: "PHASE_13_FUTURE";
  buildDraftsFromPost(
    source: BlogArticleSourcePayload,
    platforms: SocialPlatform[],
  ): Promise<SocialDistributionDraft[]>;
  enqueuePublishJob(
    draft: SocialDistributionDraft,
    connection: SocialAccountConnectionContract,
  ): Promise<SocialPublishJobContract>;
}

/**
 * Pure helper generating platform-safe UTM canonical share targets from a published post
 * without coupling blog content tables to social channel state.
 */
export function buildSocialUtmUrl(
  canonicalUrl: string,
  platform: SocialPlatform,
  slug: string,
): string {
  const url = new URL(canonicalUrl);
  url.searchParams.set("utm_source", platform);
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", `blog_${slug.slice(0, 64)}`);
  return url.toString();
}

export const PHASE_13_PLATFORMS: ReadonlyArray<{
  id: SocialPlatform;
  label: string;
  supportsCarousel: boolean;
  supportsVideoScript: boolean;
}> = [
  { id: "linkedin", label: "LinkedIn", supportsCarousel: true, supportsVideoScript: true },
  { id: "instagram", label: "Instagram", supportsCarousel: true, supportsVideoScript: true },
  { id: "facebook", label: "Facebook", supportsCarousel: true, supportsVideoScript: true },
  { id: "x_twitter", label: "X / Twitter", supportsCarousel: false, supportsVideoScript: true },
  { id: "reddit", label: "Reddit", supportsCarousel: false, supportsVideoScript: false },
  { id: "youtube", label: "YouTube", supportsCarousel: false, supportsVideoScript: true },
] as const;

/**
 * Phase 13 Extension Contract — Case Study Social Syndication Bridge
 * Keeps published client case studies reusable across social platforms cleanly
 * without storing social OAuth tokens or automated job state in PortfolioItem.
 */
export interface CaseStudySourcePayload {
  caseStudyId: string;
  slug: string;
  canonicalUrl: string;
  title: string;
  client: string;
  industry: string | null;
  summary: string;
  techStack: string[];
  featuredImageUrl: string | null;
  featuredImageAlt: string | null;
  screenshotUrls: string[];
  publishedAtIso: string | null;
}

export function buildCaseStudyUtmUrl(
  canonicalUrl: string,
  platform: SocialPlatform,
  slug: string,
): string {
  const url = new URL(canonicalUrl);
  url.searchParams.set("utm_source", platform);
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", `case_study_${slug.slice(0, 64)}`);
  return url.toString();
}
