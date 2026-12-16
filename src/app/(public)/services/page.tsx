import { prisma } from "@/lib/prisma";
import { active } from "@/lib/catalog";
import { Intro, Services, meta } from "@/components/sections/Public";
import { CTA } from "@/components/sections/CTA";

export function generateMetadata() {
  return {
    ...meta("Services", "Explore our development, design and growth services."),
    alternates: { canonical: "/services" },
  };
}

export default async function ServicesPage() {
  const services = await prisma.service.findMany(active).catch(() => []);
  return (
    <>
      <Intro
        eyebrow="CAPABILITIES"
        title="Our services"
        description="Choose a service to explore what we can build together."
      />
      <div className="wrap block-space">
        {services.length ? (
          <Services items={services} />
        ) : (
          <p className="text-sm text-muted">
            Websites, mobile apps, UI/UX design, cloud infrastructure, and AI automation—reach out for a tailored scope.
          </p>
        )}
      </div>
      <CTA />
    </>
  );
}
