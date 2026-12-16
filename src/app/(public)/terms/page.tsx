import { prisma } from "@/lib/prisma";
import { active } from "@/lib/catalog";
import { Intro, meta } from "@/components/sections/Public";
import { PolicyHoverExplorer } from "@/components/sections/PolicyHoverExplorer";
import { CTA } from "@/components/sections/CTA";

export function generateMetadata() {
  return {
    ...meta(
      "Terms of service",
      "Project scope, payment schedule, delivery, ownership and cancellation.",
    ),
    alternates: { canonical: "/terms" },
  };
}

export default async function Terms() {
  const terms = await prisma.termsSection.findMany(active);
  return (
    <>
      <Intro
        title="Terms of service"
        description="Hover or select any clause group to inspect scope, milestone payments, hosting, and ownership terms."
      />
      <PolicyHoverExplorer
        sections={terms.map((t) => ({
          id: t.id,
          number: String(t.number).padStart(2, "0"),
          title: t.title,
          clauses: t.clauses,
        }))}
        footerText="Questions about our terms? Email"
        footerLink={{ label: "Read Refund Policy →", href: "/refund-policy" }}
      />
      <CTA />
    </>
  );
}
