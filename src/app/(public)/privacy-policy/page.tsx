import Link from "next/link";
import { copy } from "@/lib/catalog";
import { Intro, meta } from "@/components/sections/Public";

export function generateMetadata() {
  return {
    ...meta("Privacy policy", "Privacy policy for WebSpark360 services."),
    alternates: { canonical: "/privacy-policy" },
  };
}

export default async function Policy() {
  const data = await copy();
  return (
    <>
      <Intro title="Privacy policy" />
      <article className="mx-auto max-w-3xl space-y-6 px-6 py-16">
        <p className="whitespace-pre-line">{data.privacyCopy}</p>
        <a
          className="inline-block py-3 font-bold underline"
          href={"mailto:" + data.email}
        >
          {data.email}
        </a>
        <div>
          <Link className="inline-block py-3 font-bold underline" href="/terms">
            Read the terms of service →
          </Link>
        </div>
      </article>
    </>
  );
}
