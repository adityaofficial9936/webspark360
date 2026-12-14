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
  const services = await prisma.service.findMany(active);
  return (
    <>
      <Intro
        title="Our services"
        description="Choose a service to explore what we can build together."
      />
      <div className="wrap block-space">
        <Services items={services} />
      </div>
      <CTA />
    </>
  );
}
