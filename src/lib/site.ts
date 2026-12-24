export const origin = "https://webspark360.com";
export const aliasHost = /^(?:www\.)?webspark360\.(?:in|online)(?::\d+)?$/i;

/**
 * Returns an absolute canonical URL on the primary https://webspark360.com origin,
 * stripping query strings, hash fragments, and trailing slashes.
 */
export function canonicalUrl(path = "/"): string {
  const cleanPath = path.split("?")[0]?.split("#")[0]?.trim() || "/";
  const normalized = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
  if (normalized === "/") return origin;
  return `${origin}${normalized.replace(/\/+$/, "")}`;
}
