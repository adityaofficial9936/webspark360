import { meta } from "@/components/sections/Public";
import {
  WorkShowcase,
  type PublishedWorkCaseStudyCard,
} from "@/components/sections/WorkShowcase";
import { CTA } from "@/components/sections/CTA";
import { WORK_PROJECTS } from "@/config/work";
import { listPublishedCaseStudies } from "@/lib/case-study-data";
import type { CaseStudyProvenanceValue } from "@/lib/case-study-workflow";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  absoluteSeoUrl,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

const WORK_TITLE = "Selected Work & Live Client Projects";
const WORK_DESC =
  "Explore live websites, e-commerce stores, booking platforms, and verified client case studies engineered by WebSpark360 across industries.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Our Work", path: "/work" },
];

export function generateMetadata() {
  return meta(WORK_TITLE, WORK_DESC, "/work", {
    image: WORK_PROJECTS[0]?.image || "/opengraph-image",
    imageAlt: WORK_PROJECTS[0]?.imageAlt || "WebSpark360 Live Work Portfolio",
  });
}

export default async function WorkPage() {
  const dbCaseStudies = await listPublishedCaseStudies();
  const caseStudyCards: PublishedWorkCaseStudyCard[] = dbCaseStudies.map((cs) => ({
    id: cs.id,
    slug: cs.slug,
    title: cs.title,
    client: cs.client,
    industry: cs.industry || "Business Solutions",
    provenance: cs.provenance as CaseStudyProvenanceValue,
    summary: cs.summary,
    image: cs.featuredImage || cs.images[0] || "/images/work/rrr-engineering.webp",
    imageAlt: cs.featuredImageAlt || cs.title,
    clientWebsite: cs.clientWebsite,
    techStack: cs.techStack,
    relatedServices: cs.relatedServices.length
      ? cs.relatedServices
      : cs.service
        ? [cs.service.slug]
        : [],
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/work",
        name: `${WORK_TITLE} | WebSpark360`,
        description: WORK_DESC,
        type: "CollectionPage",
        breadcrumbPath: "/work",
        aboutId: ORG_ID,
        primaryImagePath: WORK_PROJECTS[0]?.image || "/opengraph-image",
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/work"),
      {
        "@type": "ItemList",
        "@id": `${absoluteSeoUrl("/work")}#project-list`,
        name: "WebSpark360 Delivered Projects",
        numberOfItems: WORK_PROJECTS.length + caseStudyCards.length,
        itemListElement: [
          ...caseStudyCards.map((cs, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            item: {
              "@type": "CreativeWork",
              name: cs.title,
              description: cs.summary,
              url: absoluteSeoUrl(`/portfolio/${encodeURIComponent(cs.slug)}`),
              image: absoluteSeoUrl(cs.image),
              creator: { "@id": ORG_ID },
            },
          })),
          ...WORK_PROJECTS.map((project, idx) => ({
            "@type": "ListItem",
            position: caseStudyCards.length + idx + 1,
            item: {
              "@type": "CreativeWork",
              name: project.title,
              description: project.summary,
              url: project.liveUrl,
              image: absoluteSeoUrl(project.image),
              creator: { "@id": ORG_ID },
            },
          })),
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <WorkShowcase breadcrumbs={BREADCRUMBS} caseStudies={caseStudyCards} />
      <CTA />
    </>
  );
}
