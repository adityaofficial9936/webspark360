import { z } from "zod";

const SEO_CANONICAL_ORIGIN = "https://webspark360.com";

export const SOCIAL_PLATFORM_IDS = [
  "linkedin",
  "instagram",
  "facebook",
  "youtube",
  "x",
  "reddit",
  "github",
] as const;

export type SocialPlatformId = (typeof SOCIAL_PLATFORM_IDS)[number];

export interface SocialPlatformSpec {
  id: SocialPlatformId;
  label: string;
  shortLabel: string;
  companyHint: string;
  placeholder: string;
  allowedHosts: readonly string[];
  legacyAuditNote?: string;
}

export const SOCIAL_PLATFORM_SPECS: readonly SocialPlatformSpec[] = [
  {
    id: "linkedin",
    label: "LinkedIn Company Page",
    shortLabel: "LinkedIn",
    companyHint: "Use an official /company/... URL. Keep personal /in/ profiles under Founder Author settings.",
    placeholder: "https://www.linkedin.com/company/webspark360/",
    allowedHosts: ["linkedin.com", "www.linkedin.com"],
    legacyAuditNote:
      "Existing Setting (`linkedin.com/in/webspark-tech-a13086456/`) is an individual `/in/` profile and is excluded from Organization.sameAs until an official Company Page URL is configured.",
  },
  {
    id: "instagram",
    label: "Instagram Business Profile",
    shortLabel: "Instagram",
    companyHint: "Official WebSpark360 Instagram business account URL.",
    placeholder: "https://www.instagram.com/webspark.360/",
    allowedHosts: ["instagram.com", "www.instagram.com"],
    legacyAuditNote:
      "Legacy setting holds `instagram.com/webspark.360/`. Confirm Business profile status, logo, and bio link before marking Verified.",
  },
  {
    id: "facebook",
    label: "Facebook Business Page",
    shortLabel: "Facebook",
    companyHint: "Official WebSpark360 business Page URL (never link a personal profile).",
    placeholder: "https://www.facebook.com/profile.php?id=61597652620595",
    allowedHosts: ["facebook.com", "www.facebook.com", "fb.com"],
    legacyAuditNote:
      "Audit conflict detected: DB `Setting.facebook` has ID `61597652620595` (resolves to Webspark360), while old hardcoded code used `61598089490283` (resolves to personal Aditya-Yadav). Confirm official business page explicitly.",
  },
  {
    id: "youtube",
    label: "YouTube Company Channel",
    shortLabel: "YouTube",
    companyHint: "Official WebSpark360 brand channel URL. Keep personal founder channel on Founder profile.",
    placeholder: "https://www.youtube.com/@webspark360",
    allowedHosts: ["youtube.com", "www.youtube.com"],
    legacyAuditNote:
      "Existing `@adityayadav-d6m4z` resolves to Founder Aditya Yadav's channel. Keep under Founder profile or enter dedicated company channel.",
  },
  {
    id: "x",
    label: "X (Twitter) Company Profile",
    shortLabel: "X (Twitter)",
    companyHint: "Official WebSpark360 X handle URL.",
    placeholder: "https://x.com/webspark3600",
    allowedHosts: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"],
    legacyAuditNote:
      "Old code referenced `x.com/webspark3600`. Verify brand handle, logo, and bio link before marking Verified.",
  },
  {
    id: "reddit",
    label: "Reddit Brand Profile",
    shortLabel: "Reddit",
    companyHint: "Official Reddit brand profile or community URL.",
    placeholder: "https://www.reddit.com/user/webspark360/",
    allowedHosts: ["reddit.com", "www.reddit.com"],
    legacyAuditNote:
      "Old code referenced `reddit.com/user/webspakr360/` (possible spelling discrepancy `webspakr` vs `webspark`). Verify exact account before enabling.",
  },
  {
    id: "github",
    label: "GitHub Organization",
    shortLabel: "GitHub",
    companyHint: "Official WebSpark360 GitHub Organization URL.",
    placeholder: "https://github.com/webspark360",
    allowedHosts: ["github.com", "www.github.com"],
  },
] as const;

export const SOCIAL_PLATFORM_MAP = Object.fromEntries(
  SOCIAL_PLATFORM_SPECS.map((s) => [s.id, s]),
) as Record<SocialPlatformId, SocialPlatformSpec>;

export const BRAND_DEFAULTS = {
  siteName: "WebSpark360",
  alternateName: "WebSpark 360",
  canonicalUrl: SEO_CANONICAL_ORIGIN,
  brandDescription:
    "WebSpark360 provides web development, mobile apps, custom software, UI/UX design, SEO, e-commerce, CRM & chatbots, AI automation, and cloud services for growing businesses.",
  brandLogoPath: "/logo/webspark360-brand-mark.png",
  brandLogoUrl: `${SEO_CANONICAL_ORIGIN}/logo/webspark360-brand-mark.png`,
} as const;

export interface SocialProfileEntry {
  id: SocialPlatformId;
  url: string;
  enabled: boolean;
  verified: boolean;
}

export type BrandSocialProfilesRecord = Record<SocialPlatformId, SocialProfileEntry>;

export interface ResolvedBrandConfig {
  siteName: string;
  alternateName: string;
  canonicalUrl: string;
  brandDescription: string;
  brandLogoUrl: string;
  socialProfiles: BrandSocialProfilesRecord;
  /**
   * Publicly renderable & schema-eligible company profiles:
   * Strictly filtered to enabled + owner-verified + valid HTTPS official platform URLs
   * with confirmed personal profiles excluded.
   */
  verifiedCompanyProfiles: Array<SocialProfileEntry & { shortLabel: string; label: string }>;
  sameAsUrls: string[];
}

const KNOWN_PERSONAL_PROFILE_PATTERNS: ReadonlyArray<{
  platform: SocialPlatformId;
  test: (u: URL) => boolean;
  reason: string;
}> = [
  {
    platform: "linkedin",
    test: (u) => /^\/in(\/|$)/i.test(u.pathname),
    reason: "LinkedIn `/in/` URLs are personal profiles; use an official `/company/...` URL for the company Organization entity.",
  },
  {
    platform: "facebook",
    test: (u) =>
      u.searchParams.get("id") === "61598089490283" ||
      /aditya-yadav/i.test(u.pathname),
    reason: "Facebook ID `61598089490283` resolves to Aditya Yadav's personal profile rather than the WebSpark360 business page.",
  },
  {
    platform: "youtube",
    test: (u) => /^\/@adityayadav-d6m4z(\/|$)/i.test(u.pathname),
    reason: "YouTube `@adityayadav-d6m4z` is a founder personal channel; keep it under Founder Profile unless replaced with a dedicated company channel.",
  },
];

const SENSITIVE_PARAM_KEYS = [
  "access_token",
  "refresh_token",
  "token",
  "secret",
  "code",
  "state",
  "api_key",
  "oauth_token",
];

export function checkCompanyProfileEligibility(
  platform: SocialPlatformId,
  rawUrl: string,
): { valid: boolean; personalOrInvalidReason: string | null; normalizedUrl: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: true, personalOrInvalidReason: null, normalizedUrl: "" };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      personalOrInvalidReason: "Enter a valid full https:// URL.",
      normalizedUrl: "",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      valid: false,
      personalOrInvalidReason: "Only secure HTTPS social profile URLs are allowed.",
      normalizedUrl: "",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      personalOrInvalidReason: "URLs must not embed credentials.",
      normalizedUrl: "",
    };
  }

  const host = parsed.hostname.toLowerCase();
  const spec = SOCIAL_PLATFORM_MAP[platform];
  if (!spec.allowedHosts.includes(host)) {
    return {
      valid: false,
      personalOrInvalidReason: `${spec.shortLabel} URL must belong to ${spec.allowedHosts.join(" or ")}.`,
      normalizedUrl: "",
    };
  }

  for (const key of SENSITIVE_PARAM_KEYS) {
    if (parsed.searchParams.has(key)) {
      return {
        valid: false,
        personalOrInvalidReason:
          "Public profile URLs must never include OAuth tokens, codes, or credentials.",
        normalizedUrl: "",
      };
    }
  }

  for (const rule of KNOWN_PERSONAL_PROFILE_PATTERNS) {
    if (rule.platform === platform && rule.test(parsed)) {
      return {
        valid: true,
        personalOrInvalidReason: rule.reason,
        normalizedUrl: parsed.href,
      };
    }
  }

  return { valid: true, personalOrInvalidReason: null, normalizedUrl: parsed.href };
}

export const socialProfileEntrySchema = z.object({
  url: z.string().trim().max(500).default(""),
  enabled: z.boolean().default(false),
  verified: z.boolean().default(false),
});

export const brandSocialProfilesJsonSchema = z.object({
  linkedin: socialProfileEntrySchema.default({ url: "", enabled: false, verified: false }),
  instagram: socialProfileEntrySchema.default({ url: "", enabled: false, verified: false }),
  facebook: socialProfileEntrySchema.default({ url: "", enabled: false, verified: false }),
  youtube: socialProfileEntrySchema.default({ url: "", enabled: false, verified: false }),
  x: socialProfileEntrySchema.default({ url: "", enabled: false, verified: false }),
  reddit: socialProfileEntrySchema.default({ url: "", enabled: false, verified: false }),
  github: socialProfileEntrySchema.default({ url: "", enabled: false, verified: false }),
});

export function validateBrandLogoUrl(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return BRAND_DEFAULTS.brandLogoUrl;
  if (/^\/(?!\/)/.test(trimmed)) return `${SEO_CANONICAL_ORIGIN}${trimmed}`;
  try {
    const u = new URL(trimmed);
    if (u.protocol === "https:") return u.href;
  } catch {
    // fallback below
  }
  return BRAND_DEFAULTS.brandLogoUrl;
}

/**
 * Resolves company identity and verified social links cleanly from DB `Setting` rows.
 * Never auto-verifies legacy URLs, excludes personal/invalid URLs from `sameAsUrls`,
 * and keeps OAuth/credentials completely separate for future Phase 13 support.
 */
export function resolveBrandConfig(
  settings?: Record<string, string | undefined>,
): ResolvedBrandConfig {
  const legacyUrls: Partial<Record<SocialPlatformId, string>> = {
    linkedin: settings?.linkedin?.trim() || "",
    instagram: settings?.instagram?.trim() || "",
    facebook: settings?.facebook?.trim() || "",
    youtube: settings?.youtube?.trim() || "",
    x: settings?.x?.trim() || "",
    reddit: settings?.reddit?.trim() || "",
    github: settings?.github?.trim() || "",
  };

  let parsedMeta: Partial<BrandSocialProfilesRecord> = {};
  if (settings?.brandSocialProfiles) {
    try {
      const json = JSON.parse(settings.brandSocialProfiles);
      const res = brandSocialProfilesJsonSchema.safeParse(json);
      if (res.success) {
        parsedMeta = {
          linkedin: { id: "linkedin", ...res.data.linkedin },
          instagram: { id: "instagram", ...res.data.instagram },
          facebook: { id: "facebook", ...res.data.facebook },
          youtube: { id: "youtube", ...res.data.youtube },
          x: { id: "x", ...res.data.x },
          reddit: { id: "reddit", ...res.data.reddit },
          github: { id: "github", ...res.data.github },
        };
      }
    } catch {
      parsedMeta = {};
    }
  }

  const socialProfiles = {} as BrandSocialProfilesRecord;
  const verifiedCompanyProfiles: ResolvedBrandConfig["verifiedCompanyProfiles"] = [];

  for (const spec of SOCIAL_PLATFORM_SPECS) {
    const stored = parsedMeta[spec.id];
    const url = stored ? stored.url.trim() : legacyUrls[spec.id] || "";
    const enabled = stored ? Boolean(stored.enabled) : false;
    // Verification MUST be explicitly saved via brandSocialProfiles; never auto-verified from legacy fields.
    const verified = stored ? Boolean(stored.verified) : false;

    socialProfiles[spec.id] = {
      id: spec.id,
      url,
      enabled,
      verified,
    };

    if (enabled && verified && url) {
      const check = checkCompanyProfileEligibility(spec.id, url);
      if (check.valid && !check.personalOrInvalidReason && check.normalizedUrl) {
        verifiedCompanyProfiles.push({
          id: spec.id,
          url: check.normalizedUrl,
          enabled: true,
          verified: true,
          shortLabel: spec.shortLabel,
          label: spec.label,
        });
      }
    }
  }

  return {
    siteName: settings?.siteName?.trim() || BRAND_DEFAULTS.siteName,
    alternateName: settings?.alternateName?.trim() || BRAND_DEFAULTS.alternateName,
    canonicalUrl: BRAND_DEFAULTS.canonicalUrl,
    brandDescription:
      settings?.brandDescription?.trim() || BRAND_DEFAULTS.brandDescription,
    brandLogoUrl: validateBrandLogoUrl(settings?.brandLogoUrl),
    socialProfiles,
    verifiedCompanyProfiles,
    sameAsUrls: verifiedCompanyProfiles.map((p) => p.url),
  };
}

export function parseAndValidateBrandSocialProfiles(
  rawJson?: string,
): { ok: true; record: BrandSocialProfilesRecord } | { ok: false; error: string } {
  let rawObj: unknown = {};
  if (rawJson?.trim()) {
    try {
      rawObj = JSON.parse(rawJson);
    } catch {
      return { ok: false, error: "Social profile configuration payload is malformed." };
    }
  }
  const parsed = brandSocialProfilesJsonSchema.safeParse(rawObj);
  if (!parsed.success) {
    return { ok: false, error: "Invalid social profile settings payload." };
  }

  const out = {} as BrandSocialProfilesRecord;
  for (const id of SOCIAL_PLATFORM_IDS) {
    const entry = parsed.data[id];
    const check = checkCompanyProfileEligibility(id, entry.url);
    if (!check.valid) {
      return {
        ok: false,
        error: `${SOCIAL_PLATFORM_MAP[id].label} — ${check.personalOrInvalidReason}`,
      };
    }
    if (entry.verified && !check.normalizedUrl) {
      return {
        ok: false,
        error: `${SOCIAL_PLATFORM_MAP[id].label} — Enter an official HTTPS URL before marking Verified.`,
      };
    }
    if (entry.verified && check.personalOrInvalidReason) {
      return {
        ok: false,
        error: `${SOCIAL_PLATFORM_MAP[id].label} — ${check.personalOrInvalidReason}`,
      };
    }
    out[id] = {
      id,
      url: check.normalizedUrl,
      enabled: Boolean(check.normalizedUrl && entry.enabled),
      verified: Boolean(check.normalizedUrl && entry.verified),
    };
  }
  return { ok: true, record: out };
}
