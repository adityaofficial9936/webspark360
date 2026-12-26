export const PRIMARY_INDEXNOW_HOST = "webspark360.com";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const INDEXNOW_MAX_BATCH_SIZE = 10000;
const INDEXNOW_KEY_REGEX = /^[a-zA-Z0-9-]{8,128}$/;

const EXCLUDED_PATH_PREFIXES = [
  "/admin",
  "/sales",
  "/portal",
  "/api",
  "/dev",
  "/login",
  "/register",
  "/activate",
  "/forgot-password",
  "/design-system",
  "/pricing/download",
  "/blog/preview",
  "/portfolio/preview",
  "/opengraph-image",
  "/robots.txt",
  "/sitemap.xml",
];

const EXCLUDED_EXACT_PATHS = new Set([
  "/services/seo-and-growth",
  "/services/shopify-and-e-commerce",
  "/services/ai-and-automation",
  "/services/crm-solutions",
  "/services/chatbots",
]);

const TRACKING_QUERY_PARAMS = new Set([
  "fbclid",
  "gclid",
  "dclid",
  "msclkid",
  "mc_cid",
  "mc_eid",
  "_ga",
  "_gl",
  "ref",
  "source",
]);

export interface IndexNowConfig {
  host: string;
  key: string;
  keyLocation: string;
}

export function isValidIndexNowKey(key: string): boolean {
  return INDEXNOW_KEY_REGEX.test(key);
}

export function getIndexNowConfig(
  env: Record<string, string | undefined> = process.env,
): IndexNowConfig | null {
  const key = env.INDEXNOW_KEY?.trim() || "";
  const keyLocationRaw = env.INDEXNOW_KEY_LOCATION?.trim() || "";
  const host = (env.INDEXNOW_HOST?.trim() || PRIMARY_INDEXNOW_HOST).toLowerCase();

  if (host !== PRIMARY_INDEXNOW_HOST) return null;
  if (!isValidIndexNowKey(key)) return null;
  if (!keyLocationRaw) return null;

  try {
    const parsed = new URL(keyLocationRaw);
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname.toLowerCase() !== host) return null;
    if (parsed.pathname !== `/${key}.txt`) return null;
    return { host, key, keyLocation: parsed.toString() };
  } catch {
    return null;
  }
}

export function isIndexNowProduction(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.NODE_ENV === "production" && env.VERCEL_ENV === "production";
}

export function isEligibleIndexNowPath(pathname: string): boolean {
  if (!pathname.startsWith("/")) return false;
  const lower = pathname.toLowerCase();
  if (lower.endsWith(".txt")) return false;
  if (EXCLUDED_EXACT_PATHS.has(lower)) return false;
  return !EXCLUDED_PATH_PREFIXES.some(
    (prefix) => lower === prefix || lower.startsWith(`${prefix}/`),
  );
}

export function normalizeCanonicalUrl(
  rawUrl: string,
  expectedHost = PRIMARY_INDEXNOW_HOST,
): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname.toLowerCase() !== expectedHost) return null;
    if (parsed.port) return null;

    // Strip fragment and tracking parameters
    parsed.hash = "";
    for (const param of Array.from(parsed.searchParams.keys())) {
      const lower = param.toLowerCase();
      if (lower.startsWith("utm_") || TRACKING_QUERY_PARAMS.has(lower)) {
        parsed.searchParams.delete(param);
      }
    }

    const cleanPath =
      parsed.pathname === "/"
        ? "/"
        : parsed.pathname.replace(/\/+$/, "") || "/";

    if (!isEligibleIndexNowPath(cleanPath)) return null;

    parsed.pathname = cleanPath;
    const result = parsed.toString();
    return cleanPath === "/" && !parsed.search
      ? `https://${expectedHost}`
      : result;
  } catch {
    return null;
  }
}

export function validateIndexNowUrls(
  urls: string[],
  expectedHost = PRIMARY_INDEXNOW_HOST,
): { valid: string[]; rejected: string[] } {
  const seen = new Set<string>();
  const rejected: string[] = [];

  for (const raw of urls) {
    const normalized = normalizeCanonicalUrl(raw, expectedHost);
    if (!normalized) {
      rejected.push(raw);
      continue;
    }
    seen.add(normalized);
  }

  return { valid: Array.from(seen), rejected };
}

export function canonicalPublicUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `https://${PRIMARY_INDEXNOW_HOST}`;
  return `https://${PRIMARY_INDEXNOW_HOST}${normalized.replace(/\/+$/, "")}`;
}

export type IndexNowBatchResult = {
  batchIndex: number;
  count: number;
  status: number;
  ok: boolean;
  meaning: string;
};

export interface IndexNowSubmitResult {
  submitted: boolean;
  skippedReason?: string;
  urlCount: number;
  batches: IndexNowBatchResult[];
}

export function describeIndexNowStatus(status: number): string {
  switch (status) {
    case 200:
      return "OK — URLs submitted successfully";
    case 202:
      return "Accepted — key validation pending";
    case 400:
      return "Bad Request — invalid IndexNow payload";
    case 403:
      return "Forbidden — key invalid or inaccessible at keyLocation";
    case 422:
      return "Unprocessable Entity — host/urlList/keyLocation mismatch";
    case 429:
      return "Too Many Requests — rate limited";
    default:
      return status >= 500
        ? `Upstream IndexNow server error (${status})`
        : `Unexpected HTTP status (${status})`;
  }
}

function constantTimeMatch(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function verifyKeySlug(
  slug: string,
  env: Record<string, string | undefined> = process.env,
): { status: 200 | 404; body: string } {
  const config = getIndexNowConfig(env);
  if (!config) return { status: 404, body: "" };
  const cleanSlug = slug.trim();
  if (!isValidIndexNowKey(cleanSlug)) return { status: 404, body: "" };
  if (!constantTimeMatch(cleanSlug, config.key)) {
    return { status: 404, body: "" };
  }
  return { status: 200, body: config.key };
}

export async function submitIndexNowBatch(
  urls: string[],
  options?: {
    env?: Record<string, string | undefined>;
    forceAllowNonProd?: boolean;
    dryRun?: boolean;
    batchSize?: number;
    maxRetries?: number;
    timeoutMs?: number;
    fetchImpl?: typeof fetch;
    retryDelayMs?: number;
  },
): Promise<IndexNowSubmitResult> {
  const env = options?.env ?? process.env;
  const config = getIndexNowConfig(env);
  if (!config) {
    return {
      submitted: false,
      skippedReason: "IndexNow disabled (missing or invalid INDEXNOW_* config)",
      urlCount: 0,
      batches: [],
    };
  }

  if (!options?.forceAllowNonProd && !isIndexNowProduction(env)) {
    return {
      submitted: false,
      skippedReason: "IndexNow disabled outside Vercel production environment",
      urlCount: 0,
      batches: [],
    };
  }

  const { valid } = validateIndexNowUrls(urls, config.host);
  if (valid.length === 0) {
    return {
      submitted: false,
      skippedReason: "No eligible canonical URLs to submit",
      urlCount: 0,
      batches: [],
    };
  }

  if (options?.dryRun) {
    return {
      submitted: false,
      skippedReason: "Dry run mode — external request skipped",
      urlCount: valid.length,
      batches: [],
    };
  }

  const batchSize = Math.min(
    INDEXNOW_MAX_BATCH_SIZE,
    Math.max(1, options?.batchSize ?? INDEXNOW_MAX_BATCH_SIZE),
  );
  const maxRetries = Math.max(0, Math.min(3, options?.maxRetries ?? 2));
  const timeoutMs = options?.timeoutMs ?? 8000;
  const retryDelayMs = options?.retryDelayMs ?? 600;
  const fetchFn = options?.fetchImpl ?? fetch;

  const batches: IndexNowBatchResult[] = [];

  for (let i = 0; i < valid.length; i += batchSize) {
    const chunk = valid.slice(i, i + batchSize);
    const batchIndex = Math.floor(i / batchSize);
    let finalStatus = 0;
    let ok = false;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const res = await fetchFn(INDEXNOW_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            host: config.host,
            key: config.key,
            keyLocation: config.keyLocation,
            urlList: chunk,
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });

        finalStatus = res.status;
        ok = res.status === 200 || res.status === 202;

        // Do not retry client configuration/payload errors (400, 403, 422)
        if (ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) {
          break;
        }

        // Rate limited (429) or transient 5xx: retry up to maxRetries if budget remains
        if (attempt < maxRetries) {
          const retryAfterSec = Number(res.headers?.get("retry-after") || "0");
          const waitMs =
            res.status === 429 && retryAfterSec > 0 && retryAfterSec <= 3
              ? retryAfterSec * 1000
              : retryDelayMs * (attempt + 1);
          if (res.status === 429 && retryAfterSec > 3) {
            break;
          }
          await new Promise((r) => setTimeout(r, waitMs));
        }
      } catch {
        finalStatus = 0;
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, retryDelayMs * (attempt + 1)));
        }
      }
    }

    batches.push({
      batchIndex,
      count: chunk.length,
      status: finalStatus,
      ok,
      meaning: finalStatus ? describeIndexNowStatus(finalStatus) : "Network error or timeout",
    });
  }

  return {
    submitted: true,
    urlCount: valid.length,
    batches,
  };
}
