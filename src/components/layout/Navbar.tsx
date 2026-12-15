"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  ChevronDown,
  Globe,
  Smartphone,
  Code2,
  Palette,
  TrendingUp,
  Bot,
  MessageSquare,
  Cloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export type ServiceLink = { slug: string; title: string; shortDescription?: string };

const SERVICE_COLUMNS = [
  {
    heading: "Build",
    items: [
      { title: "Website Development", desc: "Fast, SEO-ready business websites.", href: "/services/website-development", icon: Globe },
      { title: "Mobile App Development", desc: "iOS & Android apps built to scale.", href: "/services/mobile-app-development", icon: Smartphone },
      { title: "Custom Software", desc: "Tailored internal tools & portals.", href: "/services/custom-software", icon: Code2 },
    ],
  },
  {
    heading: "Design & Grow",
    items: [
      { title: "UI/UX Design", desc: "Clean interfaces that convert.", href: "/services/ui-ux-design", icon: Palette },
      { title: "SEO & Growth", desc: "Technical SEO & search visibility.", href: "/services/seo-and-growth", icon: TrendingUp },
    ],
  },
  {
    heading: "Automate & Scale",
    items: [
      { title: "AI & Automation", desc: "Workflows that save hours weekly.", href: "/services/ai-and-automation", icon: Bot },
      { title: "CRM & Chatbots", desc: "Lead pipelines & 24/7 chat.", href: "/services/crm-solutions", icon: MessageSquare },
      { title: "Cloud Services", desc: "Hosting, DNS, SSL & deployments.", href: "/services/cloud-services", icon: Cloud },
    ],
  },
];

const SIMPLE_MENUS = {
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Our Work", href: "/portfolio" },
    { label: "Contact", href: "/contact" },
  ],
  Industries: [
    { label: "Retail & Shops", href: "/#industries" },
    { label: "Manufacturing", href: "/#industries" },
    { label: "Engineering Firms", href: "/#industries" },
    { label: "Healthcare & Clinics", href: "/#industries" },
  ],
  Plans: [
    { label: "Starter", href: "/pricing" },
    { label: "Professional", href: "/pricing" },
    { label: "Premium", href: "/pricing" },
    { label: "Elite", href: "/pricing" },
  ],
  Resources: [
    { label: "Blog", href: "/blog" },
    { label: "FAQ", href: "/#faq" },
  ],
};

type MenuKey = "Company" | "Services" | "Industries" | "Plans" | "Resources";

export function Navbar({ services }: { services: ServiceLink[] }) {
  void services;
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleEnter(key: MenuKey) {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(key);
  }

  function handleLeave() {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 150);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 h-[72px] transition-colors duration-150 ${
        scrolled
          ? "border-b border-border bg-bg/95 text-text backdrop-blur"
          : "border-b border-white/15 bg-accent text-white"
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className={`flex items-center gap-2.5 font-heading text-xl font-bold ${
            scrolled ? "text-text" : "text-white"
          }`}
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-bg p-1.5 shadow-sm">
            <Image
              src="/logo/webspark360-logo.png"
              alt="WebSpark360 logo"
              width={28}
              height={28}
              className="h-full w-full object-contain"
              priority
            />
          </span>
          <span>WebSpark360</span>
        </Link>

        {/* Desktop Mega Menu */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {(["Company", "Services", "Industries", "Plans", "Resources"] as MenuKey[]).map((key) => {
            const isOpen = openMenu === key;
            return (
              <div
                key={key}
                className="relative"
                onMouseEnter={() => handleEnter(key)}
                onMouseLeave={handleLeave}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenMenu(isOpen ? null : key)}
                  onFocus={() => handleEnter(key)}
                  className={`flex min-h-11 items-center gap-1 rounded-btn px-3 text-sm font-medium ${
                    scrolled ? "text-text hover:text-accent" : "text-white/90 hover:text-white"
                  }`}
                >
                  {key}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      isOpen ? (scrolled ? "rotate-180 text-accent" : "rotate-180 text-white") : ""
                    }`}
                  />
                </button>

                {isOpen && key === "Services" && (
                  <div className="absolute left-1/2 top-full pt-2 -translate-x-1/2">
                    <div className="grid w-[720px] grid-cols-3 gap-6 rounded-card border border-border bg-bg p-6 shadow-lg">
                      {SERVICE_COLUMNS.map((col) => (
                        <div key={col.heading}>
                          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                            {col.heading}
                          </p>
                          <div className="mt-3 space-y-2">
                            {col.items.map(({ title, desc, href, icon: Icon }) => (
                              <Link
                                key={href}
                                href={href}
                                onClick={() => setOpenMenu(null)}
                                className="flex items-start gap-3 rounded-btn p-2 hover:bg-bg-soft transition-colors"
                              >
                                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                                <div>
                                  <p className="text-sm font-semibold text-text">{title}</p>
                                  <p className="text-xs text-muted">{desc}</p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {isOpen && key !== "Services" && (
                  <div className="absolute left-0 top-full pt-2">
                    <div className="w-56 rounded-card border border-border bg-bg p-2 shadow-lg">
                      {SIMPLE_MENUS[key].map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="flex min-h-10 items-center rounded-btn px-3 text-sm font-medium text-text hover:bg-bg-soft hover:text-accent"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button asChild size="default" variant={scrolled ? "default" : "secondary"}>
            <Link href="/contact">Contact Us</Link>
          </Button>
        </div>

        <Button
          className="lg:hidden"
          size="icon"
          variant={scrolled ? "secondary" : "ghost-on-dark"}
          aria-label="Open navigation"
          onClick={() => setMobileOpen(true)}
        >
          <Menu />
        </Button>
      </div>

      {/* Mobile Slide-in Drawer with Tap Accordions */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-text/40 lg:hidden">
          <div className="flex h-dvh w-full max-w-sm flex-col justify-between overflow-y-auto bg-bg p-6 shadow-lg">
            <div>
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="font-heading text-lg font-bold text-text">WebSpark360</span>
                <Button size="icon" variant="secondary" aria-label="Close navigation" onClick={() => setMobileOpen(false)}>
                  <X />
                </Button>
              </div>
              <div className="mt-4 divide-y divide-border">
                <details className="py-2">
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between font-heading text-base font-bold text-text">
                    Services <ChevronDown className="h-4 w-4" />
                  </summary>
                  <div className="mt-2 space-y-1 pl-3">
                    {SERVICE_COLUMNS.flatMap((c) => c.items).map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-11 items-center text-sm text-muted hover:text-accent"
                      >
                        {item.title}
                      </Link>
                    ))}
                  </div>
                </details>
                {(Object.keys(SIMPLE_MENUS) as Array<keyof typeof SIMPLE_MENUS>).map((key) => (
                  <details key={key} className="py-2">
                    <summary className="flex min-h-11 cursor-pointer items-center justify-between font-heading text-base font-bold text-text">
                      {key} <ChevronDown className="h-4 w-4" />
                    </summary>
                    <div className="mt-2 space-y-1 pl-3">
                      {SIMPLE_MENUS[key].map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex min-h-11 items-center text-sm text-muted hover:text-accent"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </div>
            <div className="pt-6">
              <Button asChild size="lg" className="w-full">
                <Link href="/contact" onClick={() => setMobileOpen(false)}>
                  Contact Us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
