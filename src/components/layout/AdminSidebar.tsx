import Link from "next/link";
import { LayoutDashboard, Briefcase, CreditCard, Users, FileText, FolderKanban, MessageSquareQuote, Shield, Settings } from "lucide-react";

const ADMIN_LINKS = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Services", href: "/admin/services", icon: Briefcase },
  { name: "Plans", href: "/admin/plans", icon: CreditCard },
  { name: "Leads", href: "/admin/leads", icon: Users },
  { name: "Blog", href: "/admin/blog", icon: FileText },
  { name: "Portfolio", href: "/admin/portfolio", icon: FolderKanban },
  { name: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote },
  { name: "Users", href: "/admin/users", icon: Shield },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar() {
  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 bg-navy text-white min-h-screen p-5 hidden md:block">
      <Link href="/" className="block text-xl font-bold mb-8">
        WebSpark<span className="text-orange">360</span>
        <span className="ml-2 text-xs font-normal text-slate-400">Admin</span>
      </Link>
      <nav className="space-y-1.5">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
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
