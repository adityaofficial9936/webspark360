"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import {
  Menu,
  PanelLeft,
  LogOut,
  LayoutDashboard,
  Users,
  FolderKanban,
  Shield,
  Settings,
  Briefcase,
  Layers,
  PlusCircle,
  Heart,
  BookOpen,
  Images,
  MessageSquare,
  Receipt,
  FileText,
  LifeBuoy,
  Scale,
  UserCheck,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { BrandLogo } from "@/components/ui/BrandLogo";

const links = [
  ["Dashboard", "", LayoutDashboard],
  ["Sales Team", "salespeople", UserCheck, "admin"],
  ["Leads", "leads", Users, "sales"],
  ["Quotations", "quotes", FileText, "sales"],
  ["Services", "services", Briefcase],
  ["Plans", "plans", Layers, "sales"],
  ["Add-ons", "add-ons", PlusCircle, "sales"],
  ["Care plans", "care-plans", Heart, "sales"],
  ["Terms", "terms", Scale, "admin"],
  ["Blog", "blog", BookOpen, "editor"],
  ["Case Studies", "portfolio", Images, "editor"],
  ["Testimonials", "testimonials", MessageSquare, "sales"],
  ["Clients","clients",Users,"sales"],
  ["Projects", "projects", FolderKanban],
  ["Invoices", "invoices", Receipt, "sales"],
  ["Tickets", "tickets", LifeBuoy],
  ["Users", "users", Shield, "admin"],
  ["Settings", "settings", Settings, "admin"],
] as const;
export function AdminSidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  return (
    <aside
      className={`shrink-0 border-white/10 bg-footer-bg text-white p-3 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r max-lg:border-b ${compact ? "lg:w-20" : "lg:w-60"}`}
    >
      <div className="flex items-center justify-between">
        <Link href="/" className="px-2">
          <BrandLogo tone="light" compact={compact} />
        </Link>
        <button
          aria-label="Toggle sidebar"
          className="hidden size-11 place-items-center lg:grid"
          onClick={() => setCompact(!compact)}
        >
          <PanelLeft size={20} />
        </button>
        <button
          aria-label="Admin menu"
          aria-expanded={open}
          className="grid size-11 place-items-center lg:hidden"
          onClick={() => setOpen(!open)}
        >
          <Menu />
        </button>
      </div>
      <nav
        aria-label="Administration"
        className={`mt-3 space-y-1 ${open ? "block" : "hidden"} lg:block`}
      >
        {links.map(([label, slug, Icon, permission]) => {
          if (
            (permission === "admin" && role !== "ADMIN") ||
            (permission === "sales" && role === "DEVELOPER") ||
            (permission === "editor" && role === "SALES")
          )
            return null;
          const href = slug ? "/admin/" + slug : "/admin";
          return (
            <Link
              key={href}
              prefetch={false}
              href={href}
              aria-label={label}
              title={label}
              aria-current={
                pathname === href ||
                (href === "/admin/blog" && pathname.startsWith("/admin/blog/")) ||
                (href === "/admin/portfolio" && pathname.startsWith("/admin/portfolio/"))
                  ? "page"
                  : undefined
              }
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-btn border border-transparent px-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-white"
            >
              <Icon size={18} />
              <span className={compact ? "lg:hidden" : ""}>{label}</span>
            </Link>
          );
        })}
        <button
          className="flex min-h-11 w-full items-center gap-3 rounded-btn px-3 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Sign out"
          onClick={() => signOut({ redirectTo: "/login" })}
        >
          <LogOut size={18} />
          <span className={compact ? "lg:hidden" : ""}>Sign out</span>
        </button>
      </nav>
    </aside>
  );
}
