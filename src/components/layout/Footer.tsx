import Link from "next/link";
import Image from "next/image";
import { Camera, BriefcaseBusiness, ThumbsUp } from "lucide-react";
import type { ServiceLink } from "./Navbar";

const socials = { instagram: Camera, linkedin: BriefcaseBusiness, facebook: ThumbsUp };

export function Footer({ settings, services }: { settings: Record<string,string>; services: ServiceLink[] }) {
  return (
    <footer className="bg-ink text-cream [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center hover:[&_a]:underline">
      <div className="mx-auto max-w-7xl px-6 pt-12 pb-24 text-sm">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="gap-3 font-heading text-xl font-bold text-white">
              <Image src="/logo/webspark360-logo.png" alt="" width={44} height={44} className="rounded-input" />
              WebSpark360
            </Link>
            <p className="my-4">We design, build and support websites and apps for growing businesses.</p>
            {Object.entries(socials).map(([name, Icon]) => /^https:\/\//i.test(settings[name]) &&
              <a key={name} href={settings[name]} aria-label={name} className="w-11"><Icon /></a>)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-sun">Explore</h2>
            {["Pricing","Portfolio","Blog","About","Contact"].map(name =>
              <div key={name}><Link href={`/${name.toLowerCase()}`}>{name}</Link></div>)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-sun">Services</h2>
            {services.slice(0, 4).map(service =>
              <div key={service.slug}><Link href={`/services/${service.slug}`}>{service.title}</Link></div>)}
            <Link href="/services">All services →</Link>
          </div>
          <address className="flex flex-col items-start not-italic">
            <h2 className="text-xl font-bold text-sun">Get in touch</h2>
            {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
            {settings.phone && <a href={`tel:${settings.phone.replace(/[^+0-9]/g,"")}`}>{settings.phone}</a>}
            {settings.address}
          </address>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 border-t border-cream pt-4">
          {["com","in","online"].map(tld => <a key={tld} href={`https://webspark360.${tld}`}>webspark360.{tld}</a>)}
        </div>
        <div className="flex flex-wrap items-center gap-x-6">
          <span>© {new Date().getFullYear()} WebSpark360</span>
          <Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund Policy</Link>
        </div>
      </div>
    </footer>
  );
}
