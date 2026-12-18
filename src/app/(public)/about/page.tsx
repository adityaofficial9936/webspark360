import { copy } from "@/lib/catalog";
import { Process, meta } from "@/components/sections/Public";
import { AboutScrollHero } from "@/components/sections/AboutScrollHero";
import { CTA } from "@/components/sections/CTA";

export function generateMetadata() {
  return {
    ...meta(
      "About us",
      "Meet WebSpark360 and learn how we take projects from discovery to launch.",
    ),
    alternates: { canonical: "/about" },
  };
}

export default async function About() {
  const data = await copy();
  return (
    <>
      <AboutScrollHero siteName={data.siteName} address={data.address} />
      <Process />
      <CTA />
    </>
  );
}
