import Link from "next/link";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { canonicalUrl } from "@/lib/site";
import {
  Layers,
  ShieldCheck,
  Zap,
  Headphones,
  Bot,
  ArrowUpRight,
  Workflow,
  FileText,
  BarChart3,
  MessageSquare,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { copy, websitePlans } from "@/lib/catalog";
import { SERVICES } from "@/config/services";
import { Hero } from "@/components/sections/Hero";
import { StatsRow } from "@/components/sections/StatsRow";
import { Services, Stories, Process } from "@/components/sections/Public";
import { FAQ } from "@/components/sections/FAQ";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { Card } from "@/components/ui/card";
import { IconTile, type IconTileAnimation } from "@/components/ui/IconTile";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildFaqSchema,
  buildOrganizationSchema,
  buildWebPageSchema,
  buildWebSiteSchema,
} from "@/lib/seo-schema";
import type { SplitHoverItem } from "@/components/sections/SplitHoverExplorer";

const AiHumanInteractive = dynamic(() =>
  import("@/components/sections/AiHumanInteractive").then((m) => m.AiHumanInteractive),
);
const TechStackTabs = dynamic(() =>
  import("@/components/sections/TechStackTabs").then((m) => m.TechStackTabs),
);
const SplitHoverExplorer = dynamic(() =>
  import("@/components/sections/SplitHoverExplorer").then((m) => m.SplitHoverExplorer),
);
const PricingCards = dynamic(() =>
  import("@/components/sections/PricingCards").then((m) => m.PricingCards),
);
const Testimonials = dynamic(() =>
  import("@/components/sections/Testimonials").then((m) => m.Testimonials),
);

const HOME_TITLE = "Web Development & IT Services Company | WebSpark360";
const HOME_DESCRIPTION =
  "WebSpark360 provides web development, mobile apps, custom software, AI automation and IT services for growing businesses across India.";

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: { canonical: canonicalUrl("/") },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    type: "website",
    url: canonicalUrl("/"),
    siteName: "WebSpark360",
    locale: "en_IN",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "WebSpark360 — Web Development & IT Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/opengraph-image"],
  },
};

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

const INDUSTRIES: SplitHoverItem[] = [
  {
    id: "retail-shops",
    title: "Retail & Shops",
    description: "Product showcases, online catalogues, WhatsApp ordering, and local SEO to bring footfall and online sales.",
    href: "/services/shopify-ecommerce",
    ctaLabel: "Explore Shopify & E-Commerce Services",
    icon: "Store",
  },
  {
    id: "manufacturing",
    title: "Manufacturing & Industrial",
    description: "B2B product websites, dealer enquiry pipelines, and custom CRM workflows built for industrial teams.",
    href: "/services/custom-software",
    ctaLabel: "Explore Custom Software Solutions",
    icon: "Factory",
  },
  {
    id: "engineering-firms",
    title: "Engineering Firms",
    description: "Technical project portfolios, specification showcases, and structured quotation workflows.",
    href: "/services/website-development",
    ctaLabel: "Explore Website Development Services",
    icon: "Compass",
  },
  {
    id: "healthcare-clinics",
    title: "Healthcare & Clinics",
    description: "Clinic digitization, appointment booking flows, patient portals, and automated follow-up reminders.",
    href: "/services/crm-chatbots",
    ctaLabel: "Explore CRM & Chatbot Systems",
    icon: "Stethoscope",
  },
  {
    id: "education-coaching",
    title: "Education & Coaching",
    description: "Institute websites, course portals, student enquiry management, and automated admissions chat.",
    href: "/services/ai-automation",
    ctaLabel: "Explore AI & Workflow Automation",
    icon: "GraduationCap",
  },
  {
    id: "logistics-transport",
    title: "Logistics & Transport",
    description: "Shipment tracking portals, booking forms, internal dispatch dashboards, and cloud reliability.",
    href: "/services/cloud-services",
    ctaLabel: "Explore Cloud & Hosting Services",
    icon: "Truck",
  },
  {
    id: "real-estate-construction",
    title: "Real Estate & Construction",
    description: "Property showcases, project galleries, lead capture pipelines, and high-intent SEO landing pages.",
    href: "/services/seo-growth",
    ctaLabel: "Explore Technical SEO & Growth",
    icon: "Building2",
  },
  {
    id: "hospitality-food",
    title: "Hospitality & Food",
    description: "Fast mobile-first websites, digital menus, table or booking flows, and mobile companion apps.",
    href: "/services/mobile-app-development",
    ctaLabel: "Explore Mobile App & PWA Solutions",
    icon: "Utensils",
  },
];

const HOME_FAQS = [
  {
    question: "What do WebSpark360's website packages include and how do milestone payments work?",
    answer:
      "One-time website packages cover Starter (₹7,999 for 1 page), Professional (₹13,999 for up to 5 pages), Premium (₹22,999+ with CMS and admin dashboard), and Elite (₹34,999+ for custom applications and CRM). Projects follow a 40% advance, 30% on completion of development, and 30% before launch payment schedule, with quotations valid for 15 days.",
  },
  {
    question: "Will I own my domain name, hosting account, and website source code?",
    answer:
      "Domain registrations and hosting are provider costs paid directly by the client. Website source code is handed over after full applicable payment, while third-party plugins, paid APIs, and stock assets retain their own license terms and are billed before purchase.",
  },
  {
    question: "What is the difference between entry-scope starting prices and full custom software quotes?",
    answer:
      "Starting prices across specialized services (such as ₹10,000 for mobile MVP/prototype scope or ₹15,000 for starter e-commerce or core custom software dashboards) cover focused entry builds. Multi-screen mobile apps, bespoke ERPs, or extra features require a detailed itemized quotation.",
  },
  {
    question: "How long does it take to launch a website or custom platform?",
    answer:
      "Delivery begins after advance payment and receipt of required content, assets, and access: Starter launches in 5–7 working days, Professional in 15–20 working days, Premium in 15–25 working days, and Elite/custom builds in 25–45+ working days (subject to timely feedback).",
  },
  {
    question: "Do you handle SSL, DNS setup, technical SEO, and post-launch support?",
    answer:
      "Yes. All website plans include SSL, initial DNS and deployment, with package-specific bug-fix support (30 days on Starter/Professional, 60 days on Premium, 90 days on Elite). Rankings and traffic are not guaranteed, and ongoing maintenance or extra features are quoted separately (or via optional ₹599–₹2,999/mo care plans).",
  },
  {
    question: "Where is WebSpark360 based and do you work with clients outside Noida?",
    answer:
      "WebSpark360 is based in Noida, Uttar Pradesh, India, serving local businesses across Noida and Delhi NCR as well as Pan-India and international clients remotely with structured discovery and milestone reviews.",
  },
];

export default async function HomePage() {
  const [data, plans, testimonials, portfolio] = await Promise.all([
    copy(),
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

  const faqSchema = buildFaqSchema(HOME_FAQS, "/");

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema({
        name: data.brand.siteName,
        alternateName: data.brand.alternateName,
        description: data.brand.brandDescription || HOME_DESCRIPTION,
        logoUrl: data.brand.brandLogoUrl,
        email: data.email,
        supportEmail: data.supportEmail,
        telephone: data.contacts.businessPhoneE164,
        address: data.address,
        sameAs: data.brand.sameAsUrls,
      }),
      buildWebSiteSchema({
        name: data.brand.siteName,
        alternateName: data.brand.alternateName,
      }),
      buildWebPageSchema({
        path: "/",
        name: HOME_TITLE,
        description: HOME_DESCRIPTION,
        type: "WebPage",
        mainEntityId: ORG_ID,
        aboutId: ORG_ID,
        primaryImagePath: "/opengraph-image",
      }),
      ...(faqSchema ? [faqSchema] : []),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      {/* 1. Hero (pinned while remaining page slides over it) */}
      <div className="sticky top-[72px] z-0">
        <Hero
          businessPhone={data.contacts.businessPhone}
          email={data.email}
          supportEmail={data.supportEmail}
        />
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
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="WHY WEBSPARK360"
              title="Built for businesses that want reliable delivery"
            />
            <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
              <Link
                href="/about"
                className="text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                About our team →
              </Link>
              <Link
                href="/work"
                className="text-text hover:text-accent hover:underline"
              >
                See shipped work →
              </Link>
            </div>
          </div>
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
        <div className="wrap block-space">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              AI &amp; AUTOMATION
            </p>
            <h2 className="mt-2 section-title text-text">
              Automate workflows and{" "}
              <span className="text-accent">customer support</span>
            </h2>
            <p className="mt-3 text-base text-muted">
              Practical AI chatbots, lead-routing automation, and CRM integrations tailored to your operations—saving hours of manual follow-up every week while keeping every enquiry trackable.
            </p>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Bot, label: "24/7 AI chatbots for website & WhatsApp" },
                  { icon: Workflow, label: "Automated lead capture & CRM routing" },
                  { icon: MessageSquare, label: "Instant enquiry qualification & replies" },
                  { icon: FileText, label: "Smart document & invoice workflows" },
                  { icon: Zap, label: "Custom internal process automation" },
                  { icon: BarChart3, label: "Actionable reporting & time-saved insights" },
                ].map(({ icon, label }) => (
                  <div
                    key={label}
                    className="group/card flex items-center gap-3.5 rounded-card border border-border bg-bg p-3.5 shadow-xs transition-colors hover:border-primary/35"
                  >
                    <IconTile icon={icon} size="sm" animation="pulse" />
                    <span className="text-sm font-medium text-text">{label}</span>
                  </div>
                ))}
              </div>
              <div>
                <Link
                  href="/services/ai-automation"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  Explore AI &amp; Automation Solutions →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <AiHumanInteractive />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Technology stack tabs */}
      <section className="bg-[#132B47] text-white">
        <div className="wrap block-space">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="section-title text-white">Technology Stack</h2>
            <p className="mt-3 text-base text-white/75">
              Our development stack includes the best tools and frameworks to deliver{" "}
              <strong className="font-semibold text-white">fast, secure,</strong> and{" "}
              <strong className="font-semibold text-white">scalable</strong> applications.
            </p>
          </div>
          <TechStackTabs />
        </div>
      </section>

      {/* 8. Industries grid (split hover reveal) */}
      <section id="industries" className="border-y border-border bg-bg-soft">
        <div className="wrap block-space">
          <SectionHeading
            eyebrow="INDUSTRIES"
            title="Industries we serve"
            description="Purpose-built digital websites, apps, and automation tailored for growing sectors."
          />
          <SplitHoverExplorer
            items={INDUSTRIES}
            defaultCtaLabel="View Solutions"
            ariaLabel="Industries we serve"
          />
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

      {/* 11. Buyer FAQs (SSR <details> matched 1:1 to FAQPage schema) */}
      <section id="faq" className="scroll-mt-24 border-t border-border bg-bg-soft py-14 lg:py-16">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              FREQUENT QUESTIONS
            </p>
            <h2 className="section-title text-text">
              Clear answers before you start
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              Everything business owners ask about our one-time packages, source-code ownership, hosting setup, and delivery timelines.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-sm font-semibold">
              <Link
                href="/pricing#website-development"
                className="text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                Compare INR Pricing →
              </Link>
              <Link
                href="/services"
                className="text-text hover:text-accent hover:underline"
              >
                Explore All 9 Services
              </Link>
            </div>
          </div>
          <div className="lg:col-span-8">
            <FAQ items={HOME_FAQS} />
          </div>
        </div>
      </section>

      {/* 12. Final CTA */}
      <CTA />
      </div>
    </>
  );
}
