import Link from "next/link";
import type { BreadcrumbEntry } from "@/lib/seo-schema";

export function Breadcrumbs({
  items,
  tone = "light",
  className = "",
}: {
  items: BreadcrumbEntry[];
  tone?: "light" | "dark";
  className?: string;
}) {
  if (!items.length) return null;
  const isDark = tone === "dark";

  return (
    <nav
      aria-label="Breadcrumb"
      className={`text-xs ${isDark ? "text-white/70" : "text-muted"} ${className}`}
    >
      <ol className="flex flex-wrap items-center gap-y-1">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.path}-${item.label}`} className="inline-flex items-center">
              {idx > 0 && <span className="mx-2" aria-hidden="true">/</span>}
              {isLast ? (
                <span
                  aria-current="page"
                  className={isDark ? "font-medium text-white" : "font-medium text-text"}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.path}
                  className={
                    isDark
                      ? "transition-colors hover:text-white"
                      : "transition-colors hover:text-accent"
                  }
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
