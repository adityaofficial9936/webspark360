import { meta } from "@/components/sections/Public";
import { WorkShowcase } from "@/components/sections/WorkShowcase";
import { CTA } from "@/components/sections/CTA";

export function generateMetadata() {
  return {
    ...meta(
      "Our Work",
      "Explore live websites, mobile apps, and digital systems built by WebSpark360 across industries.",
    ),
    alternates: { canonical: "/work" },
  };
}

export default function WorkPage() {
  return (
    <>
      <WorkShowcase />
      <CTA />
    </>
  );
}
