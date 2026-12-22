"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Presentation,
  LogOut,
  Menu,
  Shield,
  ExternalLink,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { BrandLogo } from "@/components/ui/BrandLogo";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/sales", icon: LayoutDashboard },
  { label: "New Client Lead", href: "/sales/new-lead", icon: PlusCircle },
  { label: "My Leads", href: "/sales/leads", icon: ClipboardList },
  { label: "Plans & Pitch", href: "/sales/plans", icon: Presentation },
];

export function SalesSidebar({
  role,
  userName,
}: {
  role: Role;
  userName: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <aside className="shrink-0 border-white/10 bg-footer-bg p-3 text-white max-lg:border-b lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:flex-col lg:overflow-y-auto lg:border-r">
      <div className="flex items-center justify-between">
        <Link
          href="/sales"
          className="inline-flex items-center rounded-btn bg-white px-3 py-1.5 shadow-sm transition-opacity hover:opacity-95"
        >
          <BrandLogo tone="dark" />
        </Link>
        <button
          aria-label="Sales menu"
          aria-expanded={open}
          className="grid size-11 place-items-center lg:hidden"
          onClick={() => setOpen(!open)}
        >
          <Menu />
        </button>
      </div>

      <div className="mt-4 hidden rounded-btn border border-white/10 bg-white/5 px-3 py-2.5 lg:block">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-sky-300">
          Field Sales Portal
        </p>
        <p className="mt-0.5 truncate text-sm font-semibold text-white">
          {userName}
        </p>
      </div>

      <nav
        aria-label="Sales portal"
        className={`mt-4 flex-1 space-y-1 ${open ? "block" : "hidden"} lg:block`}
      >
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              prefetch
              aria-current={active ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-btn px-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-white"
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}

        <div className="my-3 border-t border-white/10" />

        <Link
          href="/"
          target="_blank"
          onClick={() => setOpen(false)}
          className="flex min-h-11 items-center gap-3 rounded-btn px-3 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ExternalLink size={18} />
          <span>Open Live Website</span>
        </Link>

        {role === "ADMIN" && (
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center gap-3 rounded-btn px-3 text-sm text-sky-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Shield size={18} />
            <span>Back to Admin</span>
          </Link>
        )}

        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-3 rounded-btn px-3 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          onClick={() => signOut({ redirectTo: "/login" })}
        >
          <LogOut size={18} />
          <span>Sign out</span>
        </button>
      </nav>
    </aside>
  );
}
