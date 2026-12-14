import { copy } from "@/lib/catalog";
import { Intro, Process, meta } from "@/components/sections/Public";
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
      <Intro title={"About " + data.siteName} description={data.address} />
      <section className="wrap space-y-5 pt-14">
        <h2 className="section-title max-w-3xl">{data.tagline}</h2>
        <p className="max-w-3xl text-lg">{data.about}</p>
      </section>
      <Process />
      <CTA />
    </>
  );
}
