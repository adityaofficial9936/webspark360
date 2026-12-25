import { prisma } from "@/lib/prisma";
import { active } from "@/lib/catalog";
import { Intro, meta } from "@/components/sections/Public";
import { PolicyHoverExplorer } from "@/components/sections/PolicyHoverExplorer";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

const TERMS_DESC =
  "Project scope, 40/30/30 payment schedule, delivery milestones, ownership, and cancellation terms for WebSpark360.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Terms of Service", path: "/terms" },
];

export function generateMetadata() {
  return meta("Terms of service", TERMS_DESC, "/terms");
}

export default async function Terms() {
  const terms = await prisma.termsSection.findMany(active);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/terms",
        name: "Terms of service | WebSpark360",
        description: TERMS_DESC,
        type: "WebPage",
        breadcrumbPath: "/terms",
        aboutId: ORG_ID,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/terms"),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Intro
        title="Terms of service"
        description="Hover or select any clause group to inspect scope, milestone payments, hosting, and ownership terms."
        breadcrumbs={BREADCRUMBS}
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
