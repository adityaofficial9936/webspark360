import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { ContactForm } from "@/components/forms/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Get a Free Quote | WebSpark360",
  description:
    "Request a free quote for website development, mobile apps, cloud services, or AI automation from WebSpark360.",
  openGraph: {
    title: "Contact & Get a Free Quote | WebSpark360",
    description: "Tell us about your project and get a clear roadmap within 24 hours.",
  },
};

export default async function ContactPage() {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { title: true },
  });

  return (
    <section className="bg-coolgray py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get in Touch"
          title="Get a Free Quote"
          description="Share your project details and our team will reply within 24 hours with a tailored roadmap and estimate."
        />
        <div className="mt-10">
          <Suspense fallback={<div className="h-96 rounded-2xl bg-white p-8" />}>
            <ContactForm services={services.map((s) => s.title)} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
