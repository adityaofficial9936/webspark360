import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { FAQ } from "@/components/sections/FAQ";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service) return { title: "Service Not Found | WebSpark360" };

  return {
    title: service.seoTitle || `${service.title} | WebSpark360`,
    description: service.seoDescription || service.shortDescription,
    openGraph: {
      title: service.seoTitle || `${service.title} | WebSpark360`,
      description: service.seoDescription || service.shortDescription,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service || !service.isActive) notFound();

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.shortDescription,
    provider: {
      "@type": "Organization",
      name: "WebSpark360",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange">
            WebSpark360 Service
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{service.title}</h1>
          <p className="mt-4 text-lg text-slate-300">{service.shortDescription}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild size="lg" className="bg-electric text-white hover:bg-electric/90">
              <Link href={`/contact?service=${encodeURIComponent(service.title)}`}>
                Get a Free Quote
              </Link>
            </Button>
            {service.startingPrice && (
              <span className="text-sm text-slate-300">
                Starting at{" "}
                <strong className="text-white">
                  ₹{service.startingPrice.toLocaleString("en-IN")}
                </strong>
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-navy">Overview &amp; Solution</h2>
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-700">
              {service.content}
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-navy mb-6">Common Questions</h2>
            <FAQ
              items={[
                {
                  question: `How do we start a ${service.title} project?`,
                  answer:
                    "Click 'Get a Free Quote' and share your requirements. We will schedule a discovery call and send a detailed proposal.",
                },
                {
                  question: "Can I track progress during development?",
                  answer:
                    "Yes, you get access to our Client Portal to view milestones, files, invoices, and support tickets.",
                },
              ]}
            />
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
