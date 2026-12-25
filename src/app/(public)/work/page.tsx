import { meta } from "@/components/sections/Public";
import { WorkShowcase } from "@/components/sections/WorkShowcase";
import { CTA } from "@/components/sections/CTA";
import { WORK_PROJECTS } from "@/config/work";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  absoluteSeoUrl,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

const WORK_TITLE = "Selected Work & Live Client Projects";
const WORK_DESC =
  "Explore live websites, e-commerce stores, booking platforms, and digital systems engineered by WebSpark360 across industries.";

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

export default function WorkPage() {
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
        numberOfItems: WORK_PROJECTS.length,
        itemListElement: WORK_PROJECTS.map((project, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "CreativeWork",
            name: project.title,
            description: project.summary,
            url: project.liveUrl,
            image: absoluteSeoUrl(project.image),
            creator: { "@id": ORG_ID },
          },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <WorkShowcase breadcrumbs={BREADCRUMBS} />
      <CTA />
    </>
  );
}
