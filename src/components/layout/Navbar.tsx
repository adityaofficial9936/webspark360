"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

const SERVICES = [
  { name: "Website Development", href: "/services/website-development" },
  { name: "Mobile App Development", href: "/services/mobile-app-development" },
  { name: "UI/UX Design", href: "/services/ui-ux-design" },
  { name: "SEO & Growth", href: "/services/seo-and-growth" },
  { name: "Cloud Services", href: "/services/cloud-services" },
  { name: "AI & Automation", href: "/services/ai-and-automation" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-ink bg-cream">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 font-heading text-xl font-bold text-ink">
          <Image
            src="/logo/webspark360-logo.png"
            alt="WebSpark360 logo"
            width={40}
            height={40}
            className="h-10 w-10 rounded-[10px] border-2 border-ink object-cover"
            priority
          />
          <span>WebSpark360</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-1 py-2 text-sm font-semibold text-ink hover:text-coral-dark transition-colors"
            >
              Services
              <ChevronDown className="h-4 w-4" />
            </button>
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full w-60 rounded-[16px] border-2 border-ink bg-white p-2 shadow-hard">
              {SERVICES.map((service) => (
                <Link
                  key={service.href}
                  href={service.href}
                  className="block rounded-[10px] px-3 py-2 text-sm font-medium text-ink hover:bg-cream transition-colors"
                >
                  {service.name}
                </Link>
              ))}
              <div className="mt-1 border-t-2 border-ink/10 pt-1">
                <Link
                  href="/services"
                  className="block rounded-[10px] px-3 py-2 text-sm font-bold text-coral-dark hover:bg-cream"
                >
                  View All Services →
                </Link>
              </div>
            </div>
          </div>

          <Link href="/pricing" className="text-sm font-semibold text-ink hover:text-coral-dark transition-colors">
            Pricing
          </Link>
          <Link href="/portfolio" className="text-sm font-semibold text-ink hover:text-coral-dark transition-colors">
            Portfolio
          </Link>
          <Link href="/blog" className="text-sm font-semibold text-ink hover:text-coral-dark transition-colors">
            Blog
          </Link>
          <Link href="/about" className="text-sm font-semibold text-ink hover:text-coral-dark transition-colors">
            About
          </Link>
          <Link href="/contact" className="text-sm font-semibold text-ink hover:text-coral-dark transition-colors">
            Contact
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="text-sm font-semibold text-ink hover:text-coral-dark transition-colors">
            Login
          </Link>
          <Button asChild>
            <Link href="/contact">Get a Free Quote</Link>
          </Button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border-2 border-ink bg-white text-ink md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Full-screen Mobile Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 top-[74px] z-50 flex flex-col justify-between bg-cream p-6 md:hidden overflow-y-auto">
          <div className="flex flex-col space-y-4">
            <Link href="/services" onClick={() => setMobileOpen(false)} className="font-heading text-2xl font-bold text-ink">
              Services
            </Link>
            <Link href="/pricing" onClick={() => setMobileOpen(false)} className="font-heading text-2xl font-bold text-ink">
              Pricing
            </Link>
            <Link href="/portfolio" onClick={() => setMobileOpen(false)} className="font-heading text-2xl font-bold text-ink">
              Portfolio
            </Link>
            <Link href="/blog" onClick={() => setMobileOpen(false)} className="font-heading text-2xl font-bold text-ink">
              Blog
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="font-heading text-2xl font-bold text-ink">
              About
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="font-heading text-2xl font-bold text-ink">
              Contact
            </Link>
            <Link href="/login" onClick={() => setMobileOpen(false)} className="font-heading text-2xl font-bold text-ink">
              Client Login
            </Link>
          </div>
          <Button asChild size="lg" className="w-full mt-6">
            <Link href="/contact" onClick={() => setMobileOpen(false)}>
              Get a Free Quote
            </Link>
          </Button>
        </div>
      )}
    </header>
  );
}
