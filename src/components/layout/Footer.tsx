import Link from "next/link";
import { Mail, Phone, MessageCircle, MapPin } from "lucide-react";
import { FooterContactForm } from "@/components/forms/FooterContactForm";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { IconTile } from "@/components/ui/IconTile";
import { SERVICES } from "@/config/services";
import type { ServiceLink } from "./Navbar";

export function Footer({
  settings,
  services,
}: {
  settings: Record<string, string>;
  services?: ServiceLink[];
}) {
  void services;
  const email = settings.email || "hello@webspark360.com";
  const phone = settings.phone || "+91 99367 06276";
  const whatsapp = (settings.whatsapp || "919936706276").replace(/[^0-9]/g, "");
  const address = settings.address || "Noida, Uttar Pradesh, India";

  return (
    <footer id="site-footer" className="relative z-10">
      {/* Part A: Get in Touch with Our Experts */}
      <section id="footer-contact" className="scroll-mt-24 border-t border-border bg-bg-soft py-16 lg:py-20">
        <div className="wrap grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              GET IN TOUCH
            </p>
            <h2 className="section-title text-text">
              Get in Touch with Our Experts
            </h2>
            <p className="text-base text-muted">
              Share your requirements and our team in Noida will prepare a clear roadmap and quotation.
            </p>
            <div className="space-y-3 pt-2 text-sm text-text">
              <a href={`mailto:${email}`} className="group/card flex items-center gap-3 font-medium hover:text-accent">
                <IconTile icon={Mail} size="sm" animation="pulse" />
                <span>{email}</span>
              </a>
              <a href={`tel:${phone.replace(/[^+0-9]/g, "")}`} className="group/card flex items-center gap-3 font-medium hover:text-accent">
                <IconTile icon={Phone} size="sm" animation="pulse" />
                <span>{phone}</span>
              </a>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group/card flex items-center gap-3 font-medium hover:text-accent"
              >
                <IconTile icon={MessageCircle} size="sm" animation="pulse" />
                <span>WhatsApp Chat</span>
              </a>
              <p className="group/card flex items-center gap-3 text-muted">
                <IconTile icon={MapPin} size="sm" animation="pulse" />
                <span>{address}</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <FooterContactForm services={SERVICES.map((s) => s.title)} />
          </div>
        </div>
      </section>

      {/* Part B: Dark Link Footer */}
      <div className="bg-footer-bg text-white/80 [&_a]:inline-flex [&_a]:min-h-10 [&_a]:items-center hover:[&_a]:text-white">
        <div className="wrap py-12 text-sm">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link href="/" className="inline-flex items-center">
                <BrandLogo tone="light" />
              </Link>
              <p className="mt-3 text-xs leading-relaxed text-white/65">
                IT services company in Noida building websites, mobile apps, cloud systems, and AI automation.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <a
                  href="https://www.instagram.com/webspark.360"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WebSpark360 on Instagram"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/in/webspark-tech-a13086456/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WebSpark360 on LinkedIn"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
                <a
                  href="https://x.com/webspark3600"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WebSpark360 on X (Twitter)"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-white/50">
                Company
              </h3>
              <div className="mt-2 flex flex-col items-start">
                <Link href="/about">About Us</Link>
                <Link href="/portfolio">Our Work</Link>
                <Link href="/pricing">Plans</Link>
                <Link href="/blog">Blog</Link>
                <Link href="/contact">Contact</Link>
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-white/50">
                Services
              </h3>
              <div className="mt-2 flex flex-col items-start">
                {SERVICES.slice(0, 5).map((s) => (
                  <Link key={s.slug} href={`/services/${s.slug}`}>
                    {s.title}
                  </Link>
                ))}
                <Link href="/services" className="text-white">
                  All Services →
                </Link>
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-white/50">
                Industries &amp; Contact
              </h3>
              <div className="mt-2 flex flex-col items-start text-xs text-white/70">
                <Link href="/#industries">Retail &amp; Manufacturing</Link>
                <Link href="/#industries">Engineering &amp; Healthcare</Link>
                <a href={`mailto:${email}`}>{email}</a>
                <a href={`tel:${phone.replace(/[^+0-9]/g, "")}`}>{phone}</a>
                <span className="pt-1 text-white/55">{address}</span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55">
            <p>© 2026 WebSpark360. All rights reserved.</p>
            <div className="flex flex-wrap gap-6">
              <Link href="/privacy-policy">Privacy Policy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/refund-policy">Refund Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
