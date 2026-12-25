import Link from "next/link";
import { Mail, Phone, MessageCircle, MapPin, UserRound } from "lucide-react";
import { FooterContactForm } from "@/components/forms/FooterContactForm";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { IconTile } from "@/components/ui/IconTile";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { CookiePreferencesButton } from "@/components/analytics/CookiePreferencesButton";
import { resolveContactConfig, type ResolvedContacts } from "@/config/contacts";
import { SERVICES } from "@/config/services";
import type { ServiceLink } from "./Navbar";

export function Footer({
  settings,
  contacts: passedContacts,
  services,
}: {
  settings: Record<string, string>;
  contacts?: ResolvedContacts;
  services?: ServiceLink[];
}) {
  void services;
  const contacts = passedContacts ?? resolveContactConfig(settings);
  const {
    email,
    businessPhone,
    businessTelHref,
    businessWhatsappHref,
    founderName,
    founderPhone,
    founderTelHref,
    founderWhatsappHref,
    address,
  } = contacts;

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
              <TrackedLink
                event="email_click"
                location="footer_contact"
                href={`mailto:${email}`}
                className="group/card flex min-h-11 items-center gap-3 font-medium hover:text-accent"
              >
                <IconTile icon={Mail} size="sm" animation="pulse" />
                <span>{email}</span>
              </TrackedLink>
              <TrackedLink
                event="phone_click"
                location="footer"
                contactType="business"
                href={businessTelHref}
                className="group/card flex min-h-11 items-center gap-3 rounded-btn border border-accent/25 bg-bg px-3 py-2 font-semibold text-text shadow-xs transition-colors hover:border-accent hover:text-accent"
              >
                <IconTile icon={Phone} size="sm" animation="pulse" />
                <span className="flex flex-col leading-tight">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                    Business &amp; Sales (Primary)
                  </span>
                  <span className="tabular-nums">{businessPhone}</span>
                </span>
              </TrackedLink>
              {businessWhatsappHref && (
                <TrackedLink
                  event="whatsapp_click"
                  location="footer"
                  contactType="business"
                  href={businessWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/card flex min-h-11 items-center gap-3 font-medium hover:text-accent"
                >
                  <IconTile icon={MessageCircle} size="sm" animation="pulse" />
                  <span>WhatsApp Business ({businessPhone})</span>
                </TrackedLink>
              )}
              {founderTelHref && (
                <div className="flex flex-wrap items-center gap-3">
                  <TrackedLink
                    event="phone_click"
                    location="footer"
                    contactType="founder"
                    href={founderTelHref}
                    className="group/card flex min-h-11 items-center gap-3 font-medium text-muted hover:text-accent"
                  >
                    <IconTile icon={UserRound} size="sm" animation="pulse" />
                    <span className="flex flex-col leading-tight">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                        Founder Direct ({founderName})
                      </span>
                      <span className="tabular-nums text-text">{founderPhone}</span>
                    </span>
                  </TrackedLink>
                  {founderWhatsappHref && (
                    <TrackedLink
                      event="whatsapp_click"
                      location="footer"
                      contactType="founder"
                      href={founderWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-btn border border-border bg-bg px-3 text-xs font-semibold text-text hover:border-accent hover:text-accent"
                    >
                      <MessageCircle aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                      <span>Founder WhatsApp</span>
                    </TrackedLink>
                  )}
                </div>
              )}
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
                <a
                  href="https://www.facebook.com/profile.php?id=61598089490283"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WebSpark360 on Facebook"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                  </svg>
                </a>
                <a
                  href="https://www.reddit.com/user/webspakr360/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WebSpark360 on Reddit"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                    <path d="M14.5 15.5c-.6.6-1.5.9-2.5.9s-1.9-.3-2.5-.9c-.2-.2-.2-.5 0-.7.2-.2.5-.2.7 0 .4.4 1.1.6 1.8.6s1.4-.2 1.8-.6c.2-.2.5-.2.7 0 .2.2.2.5 0 .7zM9.8 12.5c-.6 0-1 .4-1 1s.4 1 1 1 1-.4 1-1-.4-1-1-1zm4.4 0c-.6 0-1 .4-1 1s.4 1 1 1 1-.4 1-1-.4-1-1-1zm7.8-.5c0-1.1-.9-2-2-2-.5 0-1 .2-1.4.6-1.4-1-3.3-1.6-5.4-1.7l.9-4.3 3 .6c0 .8.7 1.5 1.5 1.5s1.5-.7 1.5-1.5-.7-1.5-1.5-1.5c-.6 0-1.1.3-1.3.8l-3.4-.7c-.2 0-.5.1-.5.4l-1 4.8c-2.1.1-4.1.7-5.5 1.7-.4-.4-.9-.6-1.4-.6-1.1 0-2 .9-2 2 0 .8.5 1.5 1.2 1.8-.1.3-.1.6-.1.9 0 3.3 3.8 6 8.5 6s8.5-2.7 8.5-6c0-.3 0-.6-.1-.9.7-.3 1.2-1 1.2-1.8z" />
                  </svg>
                </a>
                <a
                  href="https://www.youtube.com/@adityayadav-d6m4z"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WebSpark360 on YouTube"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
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
                <Link href="/work">Our Work</Link>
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
                {SERVICES.map((s) => (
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
                <TrackedLink event="email_click" location="footer_links" href={`mailto:${email}`}>
                  {email}
                </TrackedLink>
                <TrackedLink
                  event="phone_click"
                  location="footer"
                  contactType="business"
                  href={businessTelHref}
                  className="font-semibold text-white"
                >
                  Business: {businessPhone}
                </TrackedLink>
                {businessWhatsappHref && (
                  <TrackedLink
                    event="whatsapp_click"
                    location="footer"
                    contactType="business"
                    href={businessWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp Business
                  </TrackedLink>
                )}
                {founderTelHref && (
                  <TrackedLink
                    event="phone_click"
                    location="footer"
                    contactType="founder"
                    href={founderTelHref}
                  >
                    Founder Direct: {founderPhone}
                  </TrackedLink>
                )}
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
              <CookiePreferencesButton />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
