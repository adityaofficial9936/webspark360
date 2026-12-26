"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, FolderKanban, Receipt, LifeBuoy, FileText } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

const links = [
  ["Dashboard", "", LayoutDashboard],
  ["Quotations", "/quotes", FileText],
  ["Projects", "/projects", FolderKanban],
  ["Invoices", "/invoices", Receipt],
  ["Tickets", "/tickets", LifeBuoy],
] as const;

export function PortalSidebar() {
  const pathname = usePathname();
  return (
    <aside className="md:w-60 shrink-0 bg-ink-950 text-white border-border-dark max-md:border-b md:border-r p-3">
      <div className="flex justify-between items-center md:block">
        <Link href="/" className="inline-flex items-center p-2">
          <BrandLogo tone="light" />
        </Link>
        <button
          className="underline min-h-11 px-2 text-xs text-cream/80 hover:text-sun"
          onClick={() => signOut({ redirectTo: "/login" })}
        >
          Sign out
        </button>
      </div>
      <nav className="flex flex-wrap md:grid gap-1 mt-2">
        {links.map(([label, path, Icon]) => (
          <Link
            key={label}
            href={"/portal" + path}
            aria-current={pathname === "/portal" + path ? "page" : undefined}
            className="flex items-center gap-2 rounded-input min-h-11 px-3 font-semibold text-sm text-cream/85 hover:bg-night-soft hover:text-cream aria-[current=page]:bg-coral aria-[current=page]:text-ink"
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
