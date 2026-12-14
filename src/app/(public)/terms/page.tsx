import { prisma } from "@/lib/prisma";
import { active } from "@/lib/catalog";
import { Intro, meta } from "@/components/sections/Public";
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
      <Intro title="Terms of service" />
      <div className="mx-auto max-w-3xl space-y-10 px-5 pt-14">
        {terms.map((t) => (
          <section key={t.id}>
            <h2 className="flex items-center gap-4 text-2xl font-bold">
              <span className="rounded-full border-2 border-ink bg-sun px-3 py-1 text-base">
                {String(t.number).padStart(2, "0")}
              </span>
              {t.title}
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-6">
              {t.clauses.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <CTA />
    </>
  );
}
