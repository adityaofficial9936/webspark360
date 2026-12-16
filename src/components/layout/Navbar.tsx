"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { usePlayfulStudio } from "@/components/studio/PlayfulStudioProvider";

export type ServiceLink = { slug: string; title: string; shortDescription?: string };

const NAV_LINKS = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/portfolio" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
];

export function Navbar({ services }: { services: ServiceLink[] }) {
  void services;
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    soundEnabled,
    toggleSound,
  } = usePlayfulStudio();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-paper/85 backdrop-blur-md hairline-b">
      <div className="container-swiss flex h-16 items-center justify-between gap-3">
        {/* Left: Clean Brand Wordmark */}
        <Link
          href="/"
          className="font-heading text-lg font-extrabold tracking-[-0.04em] text-ink"
        >
          WebSpark360
        </Link>

        {/* Right: Borderless Warm-Stone Nav Pills */}
        <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Main">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`pill hidden px-3.5 py-1.5 text-xs md:inline-flex ${
                  active ? "pill-ink" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/portal"
            className="pill hidden px-3.5 py-1.5 font-mono text-[11px] lg:inline-flex"
          >
            Portal
          </Link>

          <button
            type="button"
            onClick={toggleSound}
            className="pill px-3 py-1.5 font-mono text-xs"
            aria-pressed={soundEnabled}
          >
            <span className="hidden sm:inline">{soundEnabled ? "Sound: On" : "Sound: Off"}</span>
            <span className="sm:hidden">{soundEnabled ? "On" : "Off"}</span>
          </button>

          <Link href="/contact" className="pill pill-ink px-4 py-1.5 text-xs font-semibold">
            Say hi ↗
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="pill h-9 w-9 p-0 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="hairline-t bg-paper px-5 py-5 md:hidden">
          <div className="container-swiss flex flex-col gap-2 px-0">
            <div className="flex flex-wrap gap-2">
              {NAV_LINKS.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`pill px-4 py-2 text-xs ${active ? "pill-ink" : ""}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link href="/portal" className="pill px-4 py-2 font-mono text-xs">
                Client Portal
              </Link>
              <Link href="/login" className="pill px-4 py-2 font-mono text-xs">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
