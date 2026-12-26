import Link from "next/link";
import { Mail, Phone, MessageCircle, MapPin, UserRound } from "lucide-react";
import { FooterContactForm } from "@/components/forms/FooterContactForm";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { IconTile } from "@/components/ui/IconTile";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { CookiePreferencesButton } from "@/components/analytics/CookiePreferencesButton";
import { resolveContactConfig, type ResolvedContacts } from "@/config/contacts";
import { resolveBrandConfig, type ResolvedBrandConfig } from "@/config/brand";
import { SocialPlatformIcon } from "@/components/ui/SocialPlatformIcon";
import { SERVICES } from "@/config/services";
import type { ServiceLink } from "./Navbar";

export function Footer({
  settings,
  contacts: passedContacts,
  brand: passedBrand,
  services,
}: {
  settings: Record<string, string>;
  contacts?: ResolvedContacts;
  brand?: ResolvedBrandConfig;
  services?: ServiceLink[];
}) {
  void services;
  const contacts = passedContacts ?? resolveContactConfig(settings);
  const brand = passedBrand ?? resolveBrandConfig(settings);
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
              {brand.verifiedCompanyProfiles.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {brand.verifiedCompanyProfiles.map((item) => (
                    <TrackedLink
                      key={item.id}
                      event="social_click"
                      platform={item.id}
                      location="footer"
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WebSpark360 on ${item.shortLabel}`}
                      title={item.shortLabel}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                    >
                      <SocialPlatformIcon platform={item.id} className="h-4 w-4" />
                    </TrackedLink>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-white/50">
                Company
              </h3>
              <div className="mt-2 flex flex-col items-start">
                <Link href="/about">About Us</Link>
                <Link href="/work">Our Work</Link>
                <Link href="/pricing">Pricing</Link>
                <Link href="/blog">Blog</Link>
                <Link href="/contact">Contact Us</Link>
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
