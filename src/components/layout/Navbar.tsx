"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { MegaPanel, type MegaPanelItem } from "@/components/layout/MegaPanel";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { CONTACT_DEFAULTS, toTelHref } from "@/config/contacts";
import { SERVICES } from "@/config/services";
import { money } from "@/lib/plan-utils";

export type ServiceLink = { slug: string; title: string; shortDescription?: string };
export type PlanLink = {
  slug: string;
  name: string;
  price: number;
  isStartingFrom: boolean;
  isPopular: boolean;
};

const PLAN_DESCRIPTIONS: Record<string, string> = {
  starter: "Single-page websites",
  professional: "Business websites",
  premium: "Dynamic websites with CMS",
  elite: "Custom applications and CRM",
};

const SIMPLE_PANELS: Record<
  "Company" | "Industries" | "Resources",
  {
    eyebrow: string;
    exploreLabel: string;
    exploreHref: string;
    items: MegaPanelItem[];
  }
> = {
  Company: {
    eyebrow: "COMPANY",
    exploreLabel: "ABOUT US",
    exploreHref: "/about",
    items: [
      { title: "About Us", description: "Our Noida engineering team and story", href: "/about" },
      { title: "Our Work", description: "Live shipped websites and platforms", href: "/work" },
      { title: "Contact", description: "Request a quote or talk to our experts", href: "/contact" },
    ],
  },
  Industries: {
    eyebrow: "INDUSTRIES",
    exploreLabel: "VIEW ALL",
    exploreHref: "/#industries",
    items: [
      { title: "Retail & Shops", description: "Online stores, catalogs and local SEO", href: "/#industries" },
      { title: "Manufacturing", description: "B2B portals, product showcases and leads", href: "/#industries" },
      { title: "Engineering Firms", description: "Technical websites and project portfolios", href: "/#industries" },
      { title: "Healthcare & Clinics", description: "Appointment flows and patient portals", href: "/#industries" },
    ],
  },
  Resources: {
    eyebrow: "RESOURCES",
    exploreLabel: "READ BLOG",
    exploreHref: "/blog",
    items: [
      { title: "Blog", description: "Guides on web, SEO and automation", href: "/blog" },
      { title: "FAQ", description: "Answers on timelines, hosting and billing", href: "/services/website-development#faq" },
    ],
  },
};

type MenuKey = "Company" | "Services" | "Industries" | "Plans" | "Resources";

export function Navbar({
  services,
  plans = [],
  businessPhone = CONTACT_DEFAULTS.businessPhone,
  businessTelHref,
}: {
  services?: ServiceLink[];
  plans?: PlanLink[];
  businessPhone?: string;
  businessTelHref?: string;
}) {
  void services;
  const resolvedPhone = businessPhone || CONTACT_DEFAULTS.businessPhone;
  const resolvedTelHref =
    businessTelHref || toTelHref(resolvedPhone) || toTelHref(CONTACT_DEFAULTS.businessPhone);
  const pathname = usePathname();
  const [openMenuState, setOpenMenuState] = useState<{
    menu: MenuKey | null;
    path: string;
  }>({ menu: null, path: pathname });
  const [mobileState, setMobileState] = useState<{
    open: boolean;
    path: string;
  }>({ open: false, path: pathname });

  const openMenu = openMenuState.path === pathname ? openMenuState.menu : null;
  const mobileOpen = mobileState.path === pathname ? mobileState.open : false;

  const setOpenMenu = useCallback(
    (menu: MenuKey | null) => setOpenMenuState({ menu, path: pathname }),
    [pathname],
  );
  const setMobileOpen = useCallback(
    (open: boolean) => setMobileState({ open, path: pathname }),
    [pathname],
  );

  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (openTimer.current) clearTimeout(openTimer.current);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  function clearTimers() {
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function handleEnter(key: MenuKey) {
    clearTimers();
    if (openMenu !== key) {
      openTimer.current = setTimeout(() => setOpenMenu(key), 120);
    }
  }

  function handleLeave() {
    clearTimers();
    closeTimer.current = setTimeout(() => setOpenMenu(null), 200);
  }

  function openImmediately(key: MenuKey) {
    clearTimers();
    setOpenMenu(key);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimers();
    };
  }, [setOpenMenu, setMobileOpen]);

  const planItems: MegaPanelItem[] = [
    ...plans.map((p) => ({
      title: p.name,
      description: PLAN_DESCRIPTIONS[p.slug] ?? "Website package",
      href: `/pricing#${p.slug}`,
      meta: `${money(p.price)}${p.isStartingFrom ? "+" : ""}`,
      badge: p.isPopular ? "Most popular" : undefined,
    })),
    {
      title: "Add-ons",
      description: "Extra pages, mailboxes, chatbot",
      href: "/pricing#add-ons",
    },
    {
      title: "Care plans",
      description: "Hosting, updates and support",
      href: "/pricing#care-plans",
    },
  ];

  const serviceItems: MegaPanelItem[] = SERVICES.map((s) => ({
    title: s.title,
    description: s.shortDescription,
    href: `/services/${s.slug}`,
  }));

  return (
    <header
      className={`sticky top-0 z-50 h-[72px] transition-colors duration-150 ${
        scrolled
          ? "border-b border-border bg-bg/95 text-text backdrop-blur"
          : "border-b border-white/15 bg-accent text-white"
      }`}
    >
      <div className="relative mx-auto flex h-full max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center">
          <BrandLogo tone={scrolled ? "dark" : "light"} />
        </Link>

        {/* Desktop Mega Menu */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {(["Company", "Services", "Industries", "Plans", "Resources"] as MenuKey[]).map((key) => {
            const isOpen = openMenu === key;
            const panelId = `${key.toLowerCase()}-mega-menu`;

            const primaryHref =
              key === "Company"
                ? "/about"
                : key === "Services"
                  ? "/services"
                  : key === "Plans"
                    ? "/pricing"
                    : key === "Resources"
                      ? "/blog"
                      : null;

            const navLabel =
              key === "Company"
                ? "About Us"
                : key === "Plans"
                  ? "Pricing"
                  : key === "Resources"
                    ? "Blog"
                    : key;

            if (primaryHref) {
              return (
                <div
                  key={key}
                  className="relative"
                  onMouseEnter={() => handleEnter(key)}
                  onMouseLeave={handleLeave}
                >
                  <Link
                    href={primaryHref}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    aria-haspopup="true"
                    onFocus={() => openImmediately(key)}
                    onClick={() => setOpenMenu(null)}
                    className={`flex min-h-11 items-center gap-1 whitespace-nowrap rounded-btn px-2.5 text-sm font-medium ${
                      scrolled ? "text-text hover:text-accent" : "text-white/90 hover:text-white"
                    }`}
                  >
                    {navLabel}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-150 ${
                        isOpen ? (scrolled ? "rotate-180 text-accent" : "rotate-180 text-white") : ""
                      }`}
                    />
                  </Link>
                </div>
              );
            }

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
                  aria-controls={panelId}
                  aria-haspopup="true"
                  onClick={() => setOpenMenu(isOpen ? null : key)}
                  onFocus={() => openImmediately(key)}
                  className={`flex min-h-11 items-center gap-1 whitespace-nowrap rounded-btn px-2.5 text-sm font-medium ${
                    scrolled ? "text-text hover:text-accent" : "text-white/90 hover:text-white"
                  }`}
                >
                  {navLabel}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-150 ${
                      isOpen ? (scrolled ? "rotate-180 text-accent" : "rotate-180 text-white") : ""
                    }`}
                  />
                </button>
              </div>
            );
          })}
          <Link
            href="/work"
            onClick={() => setOpenMenu(null)}
            className={`flex min-h-11 items-center whitespace-nowrap rounded-btn px-2.5 text-sm font-medium transition-colors ${
              scrolled
                ? pathname === "/work"
                  ? "text-accent font-semibold"
                  : "text-text hover:text-accent"
                : pathname === "/work"
                  ? "text-white font-semibold"
                  : "text-white/90 hover:text-white"
            }`}
          >
            Our Work
          </Link>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <TrackedLink
            event="phone_click"
            location="navbar"
            contactType="business"
            href={resolvedTelHref}
            aria-label={`Call WebSpark360 Business ${resolvedPhone}`}
            className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-btn px-2.5 text-xs font-semibold tabular-nums transition-colors xl:text-sm ${
              scrolled
                ? "text-text hover:bg-bg-soft hover:text-accent"
                : "text-white/95 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{resolvedPhone}</span>
          </TrackedLink>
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

        {/* Desktop Mega Panels */}
        {openMenu === "Services" && (
          <MegaPanel
            id="services-mega-menu"
            eyebrow="SERVICES & SOLUTIONS"
            exploreLabel="EXPLORE ALL"
            exploreHref="/services"
            columns={3}
            items={serviceItems}
            onClose={() => setOpenMenu(null)}
            onMouseEnter={() => openImmediately("Services")}
            onMouseLeave={handleLeave}
          />
        )}

        {openMenu === "Plans" && (
          <MegaPanel
            id="plans-mega-menu"
            eyebrow="ALL PLANS"
            exploreLabel="EXPLORE PLANS"
            exploreHref="/pricing"
            columns={3}
            maxWidthPx={1040}
            items={planItems}
            footerNote={{
              text: "Not sure which plan fits? Get a free recommendation",
              href: "/pricing#finder",
            }}
            onClose={() => setOpenMenu(null)}
            onMouseEnter={() => openImmediately("Plans")}
            onMouseLeave={handleLeave}
          />
        )}

        {(openMenu === "Company" || openMenu === "Industries" || openMenu === "Resources") && (
          <MegaPanel
            id={`${openMenu.toLowerCase()}-mega-menu`}
            eyebrow={SIMPLE_PANELS[openMenu].eyebrow}
            exploreLabel={SIMPLE_PANELS[openMenu].exploreLabel}
            exploreHref={SIMPLE_PANELS[openMenu].exploreHref}
            columns={2}
            maxWidthPx={720}
            items={SIMPLE_PANELS[openMenu].items}
            onClose={() => setOpenMenu(null)}
            onMouseEnter={() => openImmediately(openMenu)}
            onMouseLeave={handleLeave}
          />
        )}
      </div>

      {/* Mobile Slide-in Drawer with Tap Accordions */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-text/40 lg:hidden">
          <div className="flex h-dvh w-full max-w-sm flex-col justify-between overflow-y-auto bg-bg p-6 shadow-lg">
            <div>
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="font-heading text-lg font-bold text-text">WebSpark360</span>
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label="Close navigation"
                  onClick={() => setMobileOpen(false)}
                >
                  <X />
                </Button>
              </div>
              <div className="mt-4 divide-y divide-border">
                {(
                  [
                    {
                      label: "Services",
                      exploreLabel: "EXPLORE ALL",
                      exploreHref: "/services",
                      items: serviceItems,
                    },
                    {
                      label: "Plans",
                      exploreLabel: "EXPLORE PLANS",
                      exploreHref: "/pricing",
                      items: planItems,
                    },
                    ...(["Company", "Industries", "Resources"] as const).map((k) => ({
                      label: k,
                      exploreLabel: SIMPLE_PANELS[k].exploreLabel,
                      exploreHref: SIMPLE_PANELS[k].exploreHref,
                      items: SIMPLE_PANELS[k].items,
                    })),
                  ] as const
                ).map((section) => (
                  <details key={section.label} className="py-2">
                    <summary className="flex min-h-11 cursor-pointer items-center justify-between font-heading text-base font-bold text-text">
                      {section.label} <ChevronDown className="h-4 w-4" />
                    </summary>
                    <div className="mt-2 space-y-1 pl-2">
                      <Link
                        href={section.exploreHref}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.12em] text-primary underline underline-offset-2"
                      >
                        {section.exploreLabel}
                      </Link>
                      {section.items.map((item) => (
                        <Link
                          key={`${item.href}-${item.title}`}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-btn px-2 py-2.5 hover:bg-bg-soft"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-medium text-text">{item.title}</span>
                            {item.meta && (
                              <span className="whitespace-nowrap text-xs font-medium tabular-nums text-muted">
                                {item.meta}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted">{item.description}</p>
                        </Link>
                      ))}
                    </div>
                  </details>
                ))}
                <Link
                  href="/work"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center py-3 font-heading text-base font-bold text-text hover:text-accent"
                >
                  Work
                </Link>
              </div>
            </div>
            <div className="space-y-2.5 pt-6">
              <TrackedLink
                event="phone_click"
                location="navbar"
                contactType="business"
                href={resolvedTelHref}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-btn border border-border bg-bg-soft px-4 text-sm font-semibold tabular-nums text-text hover:border-accent hover:text-accent"
              >
                <Phone aria-hidden="true" className="h-4 w-4 text-accent" />
                <span>Call Business: {resolvedPhone}</span>
              </TrackedLink>
              <Button asChild size="lg" className="w-full">
                <Link href="/contact" onClick={() => setMobileOpen(false)}>
                  Contact Us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Scroll Progress Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] overflow-hidden"
      >
        <div
          className={`h-full w-full origin-left transition-transform duration-75 ease-out ${
            scrolled
              ? "bg-gradient-to-r from-[#93C5FD] via-[#60A5FA] to-[#3B82F6]"
              : "bg-white/80"
          }`}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </header>
  );
}
