import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { FeatureCard } from "@/components/sections/FeatureCard";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services | WebSpark360",
  description:
    "Explore WebSpark360 services: website development, mobile apps, UI/UX design, SEO & growth, cloud services, and AI automation.",
  openGraph: {
    title: "Services | WebSpark360",
    description: "Full-stack IT, web, mobile, cloud, and AI services for growing businesses.",
  },
};

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <>
      <section className="bg-coolgray py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Offer"
            title="Our IT & Digital Services"
            description="End-to-end engineering, design, and growth services tailored to your business."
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
                        ? `Starting at ₹${service.startingPrice.toLocaleString("en-IN")}`
                        : "Custom pricing"}
                    </span>
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center text-sm font-semibold text-electric hover:underline"
                    >
                      Details <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </div>
                }
              />
            ))}
          </div>
        </div>
      </section>
      <CTA />
    </>
  );
}
