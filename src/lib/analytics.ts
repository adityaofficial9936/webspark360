"use client";

export const GA_MEASUREMENT_ID = (() => {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";
  return /^G-[A-Z0-9]+$/i.test(id) ? id : "";
})();

export const CONSENT_STORAGE_KEY = "webspark360_cookie_consent";
export const CONSENT_EVENT = "ws360-consent-change";
export const CONSENT_OPEN_EVENT = "ws360-consent-open";

export type ConsentChoice = "accepted" | "rejected";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const EXCLUDED_ROUTE_PREFIXES = [
  "/admin",
  "/sales",
  "/portal",
  "/api",
  "/dev",
  "/login",
  "/register",
  "/activate",
  "/forgot-password",
];

const SENSITIVE_QUERY_PARAMS = new Set([
  "token",
  "email",
  "phone",
  "mobile",
  "password",
  "key",
  "secret",
  "auth",
  "code",
  "order_id",
  "payment_id",
  "signature",
  "razorpay_order_id",
  "razorpay_payment_id",
  "razorpay_signature",
]);

export function isProductionAnalyticsOrigin(): boolean {
  if (typeof window === "undefined") return false;
  if (!GA_MEASUREMENT_ID) return false;
  if (process.env.NODE_ENV !== "production") return false;
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "preview") return false;

  const host = window.location.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.startsWith("192.168.") ||
    host.startsWith("10.") ||
    host.endsWith(".local") ||
    host.endsWith(".vercel.app")
  ) {
    return false;
  }
  return true;
}

export function isPublicTrackablePath(pathname: string): boolean {
  return !EXCLUDED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function sanitizePageLocation(
  pathname: string,
  searchParams?: URLSearchParams | null,
): { pagePath: string; pageLocation: string } {
  const cleanParams = new URLSearchParams();
  if (searchParams) {
    searchParams.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (!SENSITIVE_QUERY_PARAMS.has(lower)) {
        cleanParams.set(key, value);
      }
    });
  }
  const qs = cleanParams.toString();
  const pagePath = qs ? `${pathname}?${qs}` : pathname;
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://webspark360.com";
  return { pagePath, pageLocation: `${origin}${pagePath}` };
}

export function getConsentChoice(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return val === "accepted" || val === "rejected" ? val : null;
  } catch {
    return null;
  }
}

function expireGaCookies() {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const host = window.location.hostname;
  const domains = [host, `.${host}`];
  const parts = host.split(".");
  if (parts.length > 2) {
    domains.push(`.${parts.slice(-2).join(".")}`);
  }
  for (const raw of document.cookie.split(";")) {
    const name = raw.split("=")[0]?.trim();
    if (!name) continue;
    if (name === "_ga" || name.startsWith("_ga_") || name === "_gid" || name.startsWith("_gat")) {
      document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      for (const domain of domains) {
        document.cookie = `${name}=; path=/; domain=${domain}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      }
    }
  }
}

export function setConsentChoice(choice: ConsentChoice) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    document.cookie = `ws360_consent=${choice}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // ignore storage errors
  }

  if (GA_MEASUREMENT_ID) {
    window[`ga-disable-${GA_MEASUREMENT_ID}`] = choice !== "accepted";
    window.gtag?.("consent", "update", {
      analytics_storage: choice === "accepted" ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }

  if (choice !== "accepted") {
    expireGaCookies();
  }

  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function openCookiePreferences() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

function canDispatchAnalytics(): boolean {
  return isProductionAnalyticsOrigin() && getConsentChoice() === "accepted";
}

function sendEvent(
  eventName: string,
  params: Record<string, string | number | boolean | undefined>,
) {
  if (!canDispatchAnalytics()) return;
  if (typeof window.gtag !== "function") return;

  const clean: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== "") {
      clean[key] = val;
    }
  }
  window.gtag("event", eventName, clean);
}

export function trackPageView(
  pathname: string,
  searchParams?: URLSearchParams | null,
) {
  if (!isPublicTrackablePath(pathname)) return;
  const { pagePath, pageLocation } = sanitizePageLocation(pathname, searchParams);
  sendEvent("page_view", {
    page_title: typeof document !== "undefined" ? document.title : undefined,
    page_path: pagePath,
    page_location: pageLocation,
  });
}

export function trackGenerateLead(params: {
  source: string;
  service?: string;
  plan?: string;
}) {
  sendEvent("generate_lead", {
    lead_source: params.source,
    service_category: params.service || "general",
    plan_slug: params.plan || "custom",
  });
}

export function trackQuoteRequest(params: {
  source: string;
  service?: string;
  plan?: string;
  budget?: string;
}) {
  sendEvent("quote_request", {
    lead_source: params.source,
    service_category: params.service || "general",
    plan_slug: params.plan || "custom",
    budget_tier: params.budget || "unspecified",
  });
}

export type ContactType = "business" | "founder";
export type ContactMethod = "phone" | "whatsapp";

function safePlacement(value: string): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .slice(0, 40);
  // Guard against accidental PII / numeric phone strings ever entering GA4 params
  if (!cleaned || /\d{5,}/.test(cleaned)) return "website";
  return cleaned;
}

export function trackWhatsappClick(
  location: string,
  contactType: ContactType = "business",
) {
  const placement = safePlacement(location);
  sendEvent("whatsapp_click", {
    contact_type: contactType,
    contact_method: "whatsapp",
    placement,
  });
}

export function trackPhoneClick(
  location: string,
  contactType: ContactType = "business",
) {
  const placement = safePlacement(location);
  sendEvent("phone_click", {
    contact_type: contactType,
    contact_method: "phone",
    placement,
  });
}

export function trackEmailClick(location: string) {
  sendEvent("email_click", { click_location: location });
}

export function trackViewService(params: {
  serviceSlug: string;
  serviceName: string;
}) {
  sendEvent("view_service", {
    service_slug: params.serviceSlug,
    service_name: params.serviceName,
  });
}

export function trackPricingView(section = "pricing_page") {
  sendEvent("pricing_view", { section });
}

export function trackSelectPlan(params: {
  planSlug: string;
  planName: string;
  billingType?: string;
  value?: number;
}) {
  sendEvent("select_plan", {
    plan_slug: params.planSlug,
    plan_name: params.planName,
    billing_type: params.billingType || "one_time",
    value: params.value,
    currency: params.value !== undefined ? "INR" : undefined,
  });
}

export function trackBeginCheckout(params: { invoiceId: string; value: number }) {
  sendEvent("begin_checkout", {
    invoice_id: params.invoiceId,
    value: params.value,
    currency: "INR",
  });
}

function sanitizeSlugOrToken(val: string | undefined, fallback = "none"): string {
  const cleaned = (val || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_")
    .slice(0, 80);
  if (!cleaned || /\d{6,}/.test(cleaned)) return fallback;
  return cleaned;
}

export function trackBlogView(params: { slug: string; category?: string }) {
  sendEvent("view_blog_post", {
    article_slug: sanitizeSlugOrToken(params.slug, "article"),
    article_category: sanitizeSlugOrToken(params.category, "general"),
  });
}

export function trackBlogCtaClick(params: {
  slug: string;
  category?: string;
  destinationCategory?: string;
}) {
  sendEvent("blog_cta_click", {
    article_slug: sanitizeSlugOrToken(params.slug, "article"),
    article_category: sanitizeSlugOrToken(params.category, "general"),
    cta_destination_category: sanitizeSlugOrToken(
      params.destinationCategory,
      "contact",
    ),
  });
}

export function trackBlogShareClick(params: {
  slug: string;
  category?: string;
  platform: string;
}) {
  sendEvent("blog_share_click", {
    article_slug: sanitizeSlugOrToken(params.slug, "article"),
    article_category: sanitizeSlugOrToken(params.category, "general"),
    share_platform: sanitizeSlugOrToken(params.platform, "copy_link"),
  });
}

export function trackCaseStudyView(params: {
  slug: string;
  industry?: string;
  service?: string;
}) {
  sendEvent("view_case_study", {
    project_slug: sanitizeSlugOrToken(params.slug, "case_study"),
    project_industry: sanitizeSlugOrToken(params.industry, "general"),
    project_service: sanitizeSlugOrToken(params.service, "general"),
  });
}

export function trackCaseStudyCtaClick(params: {
  slug: string;
  industry?: string;
  service?: string;
  destination?: string;
}) {
  sendEvent("case_study_cta_click", {
    project_slug: sanitizeSlugOrToken(params.slug, "case_study"),
    project_industry: sanitizeSlugOrToken(params.industry, "general"),
    project_service: sanitizeSlugOrToken(params.service, "general"),
    cta_destination: sanitizeSlugOrToken(params.destination, "contact"),
  });
}

export function trackCaseStudyLiveSiteClick(params: {
  slug: string;
  industry?: string;
  service?: string;
}) {
  sendEvent("case_study_live_site_click", {
    project_slug: sanitizeSlugOrToken(params.slug, "case_study"),
    project_industry: sanitizeSlugOrToken(params.industry, "general"),
    project_service: sanitizeSlugOrToken(params.service, "general"),
  });
}

export function trackSocialProfileClick(params: {
  platform: string;
  placement: string;
}) {
  sendEvent("social_profile_click", {
    social_platform: sanitizeSlugOrToken(params.platform, "social"),
    placement: sanitizeSlugOrToken(params.placement, "footer"),
  });
}

export function trackPurchase(params: {
  transactionId: string;
  value: number;
}) {
  if (!canDispatchAnalytics()) return;
  const dedupeKey = `ws360_ga_purchase_${params.transactionId}`;
  try {
    if (window.sessionStorage.getItem(dedupeKey)) return;
    window.sessionStorage.setItem(dedupeKey, "1");
  } catch {
    // ignore storage limits
  }

  sendEvent("purchase", {
    transaction_id: params.transactionId,
    value: params.value,
    currency: "INR",
  });
}
