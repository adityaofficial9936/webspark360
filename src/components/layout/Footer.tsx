import Link from "next/link";
import type { ServiceLink } from "./Navbar";
import { FooterCopyEmailButton, FooterWordmark } from "@/components/studio/FooterWordmark";

export function Footer({
  settings,
  services,
}: {
  settings: Record<string, string>;
  services: ServiceLink[];
}) {
  void services;
  const email = settings.email || "hello@webspark360.com";
  const phone = settings.phone || "+91 99367 06276";
  const whatsapp = (settings.whatsapp || "919936706276").replace(/[^0-9]/g, "");
  const address = settings.address || "Noida, Uttar Pradesh, India";

  return (
    <footer id="site-footer" className="relative z-10 hairline-t bg-paper pt-14 pb-10 sm:pt-20">
      <div className="container-swiss">
        {/* Top Row: Email + Copy Pill on Left, Warm-Stone Route & Social Pills on Right */}
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="space-y-3">
            <span className="block text-sm font-medium text-muted">Say hello</span>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${email}`}
                className="font-heading text-2xl font-extrabold tracking-[-0.035em] text-ink transition-opacity hover:opacity-75 sm:text-[32px]"
              >
                {email}
              </a>
              <FooterCopyEmailButton email={email} />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-xs text-muted">
              <a href={`tel:${phone.replace(/[^+0-9]/g, "")}`} className="hover:text-ink">
                {phone}
              </a>
              <span>·</span>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                WhatsApp
              </a>
              <span>·</span>
              <span>{address}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:max-w-md md:justify-end">
            <Link href="/services" className="pill px-4 py-2 text-xs sm:text-sm">
              Services
            </Link>
            <Link href="/portfolio" className="pill px-4 py-2 text-xs sm:text-sm">
              Work
            </Link>
            <Link href="/pricing" className="pill px-4 py-2 text-xs sm:text-sm">
              Pricing
            </Link>
            <Link href="/about" className="pill px-4 py-2 text-xs sm:text-sm">
              About
            </Link>
            <Link href="/portal" className="pill px-4 py-2 text-xs sm:text-sm">
              Client Portal
            </Link>
            <a
              href="https://www.instagram.com/webspark.360"
              target="_blank"
              rel="noopener noreferrer"
              className="pill px-4 py-2 text-xs sm:text-sm"
            >
              Instagram
            </a>
            <a
              href="https://www.linkedin.com/in/webspark-tech-a13086456/"
              target="_blank"
              rel="noopener noreferrer"
              className="pill px-4 py-2 text-xs sm:text-sm"
            >
              LinkedIn
            </a>
            <a
              href="https://x.com/webspark3600"
              target="_blank"
              rel="noopener noreferrer"
              className="pill px-4 py-2 text-xs sm:text-sm"
            >
              X / Twitter
            </a>
          </div>
        </div>

        {/* Centerpiece: Massive Full-Width Interactive WEBSPARK360 Wordmark + Pop/Top Controls */}
        <FooterWordmark />

        {/* Bottom Hairline Divider & Meta Row */}
        <div className="hairline-t mt-6 flex flex-col items-center justify-between gap-4 pt-6 sm:flex-row">
          <span className="eyebrow">
            © {new Date().getFullYear()} WEBSPARK360 — NOIDA, INDIA
          </span>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-wider text-muted">
            <Link href="/privacy-policy" className="hover:text-ink">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-ink">
              Terms
            </Link>
            <Link href="/refund-policy" className="hover:text-ink">
              Refunds
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
