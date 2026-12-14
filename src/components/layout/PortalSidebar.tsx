import Link from "next/link";
import { LayoutDashboard, FolderKanban, Receipt, LifeBuoy } from "lucide-react";

const PORTAL_LINKS = [
  { name: "Dashboard", href: "/portal", icon: LayoutDashboard },
  { name: "Projects", href: "/portal/projects", icon: FolderKanban },
  { name: "Invoices", href: "/portal/invoices", icon: Receipt },
  { name: "Support Tickets", href: "/portal/tickets", icon: LifeBuoy },
];

export function PortalSidebar() {
  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 bg-white min-h-screen p-5 hidden md:block">
      <Link href="/" className="block text-xl font-bold text-navy mb-8">
        WebSpark<span className="text-orange">360</span>
        <span className="ml-2 text-xs font-normal text-slate-500">Portal</span>
      </Link>
      <nav className="space-y-1.5">
        {PORTAL_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-coolgray hover:text-electric transition-colors"
            >
              <Icon className="h-4 w-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
