"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  FilePlus2,
  Files,
  FolderTree,
  ImageIcon,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";

const CONTENT_LINKS = [
  { href: "/admin/blog", label: "All Posts", icon: Files, exact: true },
  { href: "/admin/blog/new", label: "Create New Post", icon: FilePlus2, exact: false },
  { href: "/admin/blog/categories", label: "Categories & Tags", icon: FolderTree, exact: false },
  { href: "/admin/blog/media", label: "Media Library", icon: ImageIcon, exact: false },
  { href: "/admin/blog/authors", label: "Authors", icon: Users, exact: false },
  { href: "/admin/blog/calendar", label: "Publishing Calendar", icon: CalendarDays, exact: false },
  { href: "/admin/blog/analytics", label: "SEO Analytics", icon: BarChart3, exact: false },
] as const;

export function BlogAdminNav() {
  const pathname = usePathname();

  return (
    <div className="mb-6 rounded-card border border-border bg-white p-3 shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Blog management navigation" className="flex flex-wrap items-center gap-1.5">
          <span className="mr-2 px-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
            Content Management
          </span>
          {CONTENT_LINKS.map(({ href, label, icon: Icon, exact }) => {
            const active = exact
              ? pathname === href || (/^\/admin\/blog\/[^/]+\/edit$/.test(pathname))
              : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-btn px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-accent text-white shadow-xs"
                    : "text-ink/80 hover:bg-bg-soft hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-3">
          <span className="px-1 text-[11px] font-semibold tracking-wider text-muted uppercase">
            Future
          </span>
          <Link
            href="/admin/blog/analytics#phase-13-roadmap"
            className="inline-flex min-h-8 items-center gap-1.5 rounded-btn border border-border bg-bg-soft/70 px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-accent/40 hover:text-ink"
            title="Planned for Phase 13 — data bridge ready"
          >
            <Share2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Social Publishing</span>
            <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
              Phase 13
            </span>
          </Link>
          <Link
            href="/admin/blog/analytics#phase-13-roadmap"
            className="inline-flex min-h-8 items-center gap-1.5 rounded-btn border border-border bg-bg-soft/70 px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-accent/40 hover:text-ink"
            title="Planned for Phase 13 — studio hooks reserved"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>AI Content Studio</span>
            <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
              Phase 13
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
