import { copy } from "@/lib/catalog";
import { Intro, Process, meta } from "@/components/sections/Public";
import { CTA } from "@/components/sections/CTA";
import { ElasticStack } from "@/components/vengeance/elastic-stack";

export function generateMetadata() {
  return {
    ...meta(
      "About us",
      "Meet WebSpark360 and learn how we take projects from discovery to launch.",
    ),
    alternates: { canonical: "/about" },
  };
}

const STUDIO_PILLARS = [
  { id: 1, name: "Next" },
  { id: 2, name: "TS" },
  { id: 3, name: "UI" },
  { id: 4, name: "AI" },
  { id: 5, name: "App" },
  { id: 6, name: "360" },
];

export default async function About() {
  const data = await copy();
  const siteName = data.siteName || "WebSpark360";
  const address = data.address || "Noida, Uttar Pradesh, India";
  const tagline =
    data.tagline || "Websites, mobile apps, cloud & AI built with clarity.";
  const about =
    data.about ||
    "WebSpark360 is a focused engineering and design studio in Noida building fast websites, mobile apps, CRM workflows, and AI automation for growing businesses.";

  return (
    <>
      <Intro eyebrow="ABOUT" title={`About ${siteName}`} description={address} />
      <section className="wrap space-y-6 pt-14">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2 className="section-title max-w-3xl text-ink">{tagline}</h2>
          <ElasticStack items={STUDIO_PILLARS} />
        </div>
        <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
          {about}
        </p>
      </section>
      <Process />
      <CTA />
    </>
  );
}
