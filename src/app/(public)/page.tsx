import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Hero } from "@/components/sections/Hero";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { FeatureCard } from "@/components/sections/FeatureCard";
import { PricingCards } from "@/components/sections/PricingCards";
import { Testimonials } from "@/components/sections/Testimonials";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

const PROCESS_STEPS = [
  { step: "01", title: "Discovery & Roadmap", desc: "We align on your goals, users, and technical scope." },
  { step: "02", title: "Design & Architecture", desc: "Clean UI/UX prototypes and scalable database design." },
  { step: "03", title: "Agile Build", desc: "Weekly demos with full transparency in your Client Portal." },
  { step: "04", title: "Launch & Growth", desc: "Deployment, SEO setup, analytics, and ongoing support." },
];

export default async function HomePage() {
  const [services, plans, testimonials, portfolio] = await Promise.all([
    prisma.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.plan.findMany({ where: { isActive: true }, orderBy: { price: "asc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { isActive: true }, take: 3 }),
    prisma.portfolioItem.findMany({ where: { isFeatured: true }, take: 3 }),
  ]);

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "WebSpark360",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://webspark360.com",
    email: "hello@webspark360.com",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />

      <Hero
        title="We Build Digital Products That Grow Your Business"
        subtitle="WebSpark360 delivers high-converting websites, mobile apps, cloud infrastructure, and AI automation—all managed transparently from one platform."
      />

      {/* Services */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Services"
            title="Full-Stack IT & AI Solutions"
            description="Everything you need to launch, scale, and automate your digital business."
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <FeatureCard
                key={service.id}
                title={service.title}
                description={service.shortDescription}
                footer={
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      {service.startingPrice
                        ? `From ₹${service.startingPrice.toLocaleString("en-IN")}`
                        : "Custom quote"}
                    </span>
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center text-sm font-semibold text-electric hover:underline"
                    >
                      Learn more <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </div>
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-coolgray py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why WebSpark360"
            title="Built for Speed, Security, and Results"
          />
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <FeatureCard
              icon={<Zap className="h-5 w-5" />}
              title="Fast Delivery"
              description="Rapid sprints with weekly updates so you launch weeks ahead of traditional agencies."
            />
            <FeatureCard
              icon={<ShieldCheck className="h-5 w-5" />}
              title="Transparent Client Portal"
              description="Track project milestones, pay invoices, and manage support tickets in one place."
            />
            <FeatureCard
              icon={<CheckCircle2 className="h-5 w-5" />}
              title="Conversion & SEO First"
              description="Every page is engineered for Core Web Vitals, accessibility, and search rankings."
            />
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="How We Work" title="Our 4-Step Process" />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((p) => (
              <div key={p.step} className="rounded-2xl border border-slate-200 p-6">
                <span className="text-2xl font-bold text-orange">{p.step}</span>
                <h3 className="mt-3 text-lg font-semibold text-navy">{p.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Preview */}
      {portfolio.length > 0 && (
        <section className="bg-coolgray py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Our Work" title="Featured Projects" />
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {portfolio.map((item) => (
                <FeatureCard
                  key={item.id}
                  title={item.title}
                  description={item.summary}
                  footer={
                    <Link
                      href={`/portfolio/${item.slug}`}
                      className="inline-flex items-center text-sm font-semibold text-electric hover:underline"
                    >
                      View Case Study <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  }
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing Preview */}
      {plans.length > 0 && (
        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Pricing"
              title="Simple, Transparent Plans"
              description="Choose a package that fits your stage, or request a custom quote."
            />
            <div className="mt-12">
              <PricingCards plans={plans} />
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-coolgray py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Testimonials" title="Trusted by Growing Businesses" />
            <div className="mt-12">
              <Testimonials items={testimonials} />
            </div>
          </div>
        </section>
      )}

      <CTA />
    </>
  );
}
