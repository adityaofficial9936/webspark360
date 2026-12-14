import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { active, copy, websitePlans } from "@/lib/catalog";
import { Hero } from "@/components/sections/Hero";
import { MarqueeStrip } from "@/components/sections/MarqueeStrip";
import { Services, Stories, Process, meta } from "@/components/sections/Public";
import { PricingCards } from "@/components/sections/PricingCards";
import { Testimonials } from "@/components/sections/Testimonials";
import { CTA } from "@/components/sections/CTA";

export async function generateMetadata() {
  const data = await copy();
  return {
    ...meta(data.tagline, data.heroSubtitle),
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [data, services, plans, testimonials, portfolio] = await Promise.all([
    copy(),
    prisma.service.findMany({ ...active, take: 6 }),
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
      <Hero />
      {!!services.length && (
        <section className="wrap block-space">
          <h2 className="section-title">Our services</h2>
          <Services items={services} />
          <Link
            className="inline-block py-3 font-bold underline"
            href="/services"
          >
            View all services →
          </Link>
        </section>
      )}
      <MarqueeStrip />
      <Process />
      {!!plans.length && (
        <div className="border-y-2 border-ink bg-white">
          <section className="wrap block-space">
            <h2 className="section-title">Website plans</h2>
            <PricingCards plans={plans} />
            <Link
              className="inline-block py-3 font-bold underline"
              href="/pricing"
            >
              Compare all features →
            </Link>
          </section>
        </div>
      )}
      {!!portfolio.length && (
        <section className="wrap block-space">
          <h2 className="section-title">Featured projects</h2>
          <Stories items={portfolio} />
        </section>
      )}
      {!!testimonials.length && (
        <section className="wrap block-space">
          <h2 className="section-title">What clients say</h2>
          <Testimonials items={testimonials} />
        </section>
      )}
      <CTA />
    </>
  );
}
