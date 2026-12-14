import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { PricingCards } from "@/components/sections/PricingCards";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing | WebSpark360",
  description:
    "Transparent pricing plans for websites, mobile apps, cloud services, and AI automation at WebSpark360.",
  openGraph: {
    title: "Pricing | WebSpark360",
    description: "Simple, transparent pricing plans for growing businesses.",
  },
};

export default async function PricingPage() {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  return (
    <>
      <section className="bg-coolgray py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Pricing"
            title="Plans Built for Every Stage"
            description="Switch between one-time project packages and monthly retainers, or request a custom quote."
          />

          <div className="mt-12">
            <PricingCards plans={plans} />
          </div>
        </div>
      </section>
      <CTA />
    </>
  );
}
