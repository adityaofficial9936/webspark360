import { copy } from "@/lib/catalog";
import { Process, meta } from "@/components/sections/Public";
import { AboutScrollHero } from "@/components/sections/AboutScrollHero";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

const ABOUT_TITLE = "About WebSpark360 — IT Services & Digital Team";
const ABOUT_DESC =
  "Meet WebSpark360 in Noida, Uttar Pradesh—learn how our engineering team takes websites, mobile apps, and custom software from discovery to launch.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/about" },
];

export function generateMetadata() {
  return meta(ABOUT_TITLE, ABOUT_DESC, "/about");
}

export default async function About() {
  const data = await copy();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/about",
        name: ABOUT_TITLE,
        description: ABOUT_DESC,
        type: "AboutPage",
        breadcrumbPath: "/about",
        mainEntityId: ORG_ID,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/about"),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <AboutScrollHero
        siteName={data.siteName}
        address={data.address}
        breadcrumbs={BREADCRUMBS}
      />
      <Process />
      <CTA />
    </>
  );
}
