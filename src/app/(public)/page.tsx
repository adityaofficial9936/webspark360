import Link from "next/link";
import {
  Layers,
  ShieldCheck,
  Zap,
  Headphones,
  Bot,
  CheckCircle2,
  Store,
  Factory,
  Compass,
  Stethoscope,
  ArrowUpRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { active, copy, websitePlans } from "@/lib/catalog";
import { SERVICES } from "@/config/services";
import { Hero } from "@/components/sections/Hero";
import { StatsRow } from "@/components/sections/StatsRow";
import { Services, Stories, Process, meta } from "@/components/sections/Public";
import { TechStackTabs } from "@/components/sections/TechStackTabs";
import { PricingCards } from "@/components/sections/PricingCards";
import { Testimonials } from "@/components/sections/Testimonials";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IconTile, type IconTileAnimation } from "@/components/ui/IconTile";
import { CTA } from "@/components/sections/CTA";

export async function generateMetadata() {
  const data = await copy();
  return {
    ...meta(data.tagline, data.heroSubtitle),
    alternates: { canonical: "/" },
  };
}

const WHY_ITEMS: Array<{
  icon: typeof ShieldCheck;
  anim: IconTileAnimation;
  title: string;
  body: string;
}> = [
  { icon: ShieldCheck, anim: "draw-check", title: "Transparent pricing", body: "Clear one-time packages and 40/30/30 milestones with no hidden fees." },
  { icon: Zap, anim: "flash", title: "Structured delivery", body: "Defined timelines from 5\u20137 working days for Starter to 15\u201320\u00A0days for Professional." },
  { icon: Headphones, anim: "pulse", title: "Ongoing support", body: "30\u201390\u00A0days post-launch bug-fix support included, plus optional monthly care." },
  { icon: Layers, anim: "lift", title: "One team end to end", body: "Design, engineering, DNS, SSL, and deployment handled in one place." },
];

const INDUSTRIES = [
  { title: "Retail & Shops", desc: "Product showcases, catalogues, and local SEO.", icon: Store },
  { title: "Manufacturing", desc: "B2B websites, enquiry pipelines, and CRM.", icon: Factory },
  { title: "Engineering Firms", desc: "Technical portfolios and quotation workflows.", icon: Compass },
  { title: "Healthcare & Clinics", desc: "Appointment booking and patient portals.", icon: Stethoscope },
];

export default async function HomePage() {
  const [data, services, plans, testimonials, portfolio] = await Promise.all([
    copy(),
    prisma.service.findMany({ ...active, take: 8 }),
    websitePlans(),
    prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    prisma.portfolioItem.findMany({
      where: { isFeatured: true, isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
  ]);

  const projectsNum = parseInt(String(data.projectsDelivered || "50"), 10) || 50;
  const customersNum = parseInt(String(data.happyCustomers || "30"), 10) || 30;

  const schema = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": "https://" + data.primaryDomain + "/#business",
    telephone: data.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: data.address.split(",")[0]?.trim(),
      addressRegion: data.address.split(",")[1]?.trim(),
      addressCountry: "IN",
    },
    name: data.siteName,
    url: "https://" + data.primaryDomain,
    email: data.email,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />

      {/* 1. Hero (pinned while remaining page slides over it) */}
      <div className="sticky top-[72px] z-0">
        <Hero />
      </div>

      {/* Foreground sheet that slides up to cover the Hero */}
      <div className="relative z-10 bg-bg shadow-[0_-20px_50px_rgba(11,18,32,0.22)]">
      {/* 2. Stats row */}
      <StatsRow projects={projectsNum} customers={customersNum} />

      {/* 3. Services (from config/services.ts) */}
      <section className="wrap block-space">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="SERVICES"
            title="Everything you need to go digital"
            description="Nine core IT services designed, built, and supported for growing businesses."
          />
          <Link
            href="/services"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-footer-bg px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-footer-bg/90"
          >
            Explore all services
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <Services items={SERVICES} />
      </section>

      {/* 4. Why WebSpark360 */}
      <section className="border-y border-border bg-bg-soft">
        <div className="wrap block-space">
          <SectionHeading
            eyebrow="WHY WEBSPARK360"
            title="Built for businesses that want reliable delivery"
          />
          <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_ITEMS.map(({ icon, anim, title, body }) => (
              <Card key={title} hoverable>
                <IconTile icon={icon} size="md" animation={anim} />
                <h3 className="mt-4 font-heading text-lg font-bold text-text">{title}</h3>
                <p className="mt-2 text-sm text-muted">{body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Software development block (Discover, Design, Develop, Deploy) */}
      <Process />

      {/* 6. AI & Automation block */}
      <section className="border-y border-border bg-bg-soft">
        <div className="wrap block-space grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <SectionHeading
              eyebrow="AI & AUTOMATION"
              title="Automate workflows and customer support"
              description="Practical AI chatbots, lead-routing automation, and CRM integrations tailored to your operations."
            />
            <ul className="space-y-2.5 pt-2 text-sm text-text">
              {[
                "24/7 AI chatbots for website & WhatsApp enquiries",
                "Automated lead capture and CRM pipeline routing",
                "Custom internal workflow & reporting automation",
              ].map((point) => (
                <li key={point} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Button asChild variant="secondary">
                <Link href="/services/ai-and-automation">Learn more →</Link>
              </Button>
            </div>
          </div>
          <div className="lg:col-span-5">
            <Card hoverable className="space-y-4">
              <IconTile icon={Bot} size="md" animation="pulse" />
              <h3 className="font-heading text-xl font-bold text-text">
                CRM &amp; Chatbot Solutions
              </h3>
              <p className="text-sm text-muted">
                Connect your website forms, WhatsApp, and sales team into one trackable system.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 7. Technology stack tabs */}
      <section className="wrap block-space">
        <SectionHeading
          eyebrow="TECHNOLOGY STACK"
          title="Modern, proven technologies"
          description="Every project is built on maintainable, production-tested tools."
        />
        <TechStackTabs />
      </section>

      {/* 8. Industries grid */}
      <section id="industries" className="border-y border-border bg-bg-soft">
        <div className="wrap block-space">
          <SectionHeading
            eyebrow="INDUSTRIES"
            title="Industries we serve"
          />
          <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map(({ title, desc, icon }) => (
              <Card key={title} hoverable>
                <IconTile icon={icon} size="sm" animation="pulse" />
                <h3 className="mt-4 font-heading text-lg font-bold text-text">{title}</h3>
                <p className="mt-1.5 text-sm text-muted">{desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Plans preview */}
      {!!plans.length && (
        <section className="wrap block-space">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-text sm:text-4xl">
              Transparent <span className="text-accent">Website Plans</span>
            </h2>
            <p className="mt-3 text-base text-muted">
              One-time packages with clear deliverables, timelines, and post-launch support.
            </p>
            <div className="mt-5">
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 rounded-btn bg-footer-bg px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-footer-bg/90"
              >
                Compare All Plans
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <PricingCards plans={plans} />
        </section>
      )}

      {/* 10. Success stories & testimonials (hidden if empty) */}
      {!!portfolio.length && (
        <section className="border-t border-border bg-bg-soft">
          <div className="wrap block-space">
            <SectionHeading eyebrow="OUR WORK" title="Success stories" />
            <Stories items={portfolio} />
          </div>
        </section>
      )}

      {!!testimonials.length && (
        <section className="wrap block-space">
          <SectionHeading eyebrow="TESTIMONIALS" title="What clients say" />
          <Testimonials items={testimonials} />
        </section>
      )}

      {/* 11. Final CTA */}
      <CTA />
      </div>
    </>
  );
}
