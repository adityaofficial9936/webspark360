import type { Metadata } from "next";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "About Us | WebSpark360",
  description:
    "Learn about WebSpark360, an IT services company building websites, mobile apps, cloud systems, and AI automation.",
  openGraph: {
    title: "About Us | WebSpark360",
    description: "End-to-end technology partner for startups and growing businesses.",
  },
};

export default function AboutPage() {
  return (
    <>
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <SectionHeading
            eyebrow="About WebSpark360"
            title="Engineering Digital Growth"
            description="We help startups and businesses turn ideas into fast, reliable, and scalable software."
            align="left"
          />
          <div className="space-y-4 text-base leading-relaxed text-slate-700">
            <p>
              WebSpark360 is an IT services company specializing in website development, mobile apps,
              cloud infrastructure, Shopify &amp; e-commerce, CRM, UI/UX design, SEO, and AI automation.
            </p>
            <p>
              Our platform combines modern engineering with complete transparency—every client gets
              access to a dedicated portal to track project milestones, invoices, and support tickets.
            </p>
          </div>
        </div>
      </section>
      <CTA />
    </>
  );
}
