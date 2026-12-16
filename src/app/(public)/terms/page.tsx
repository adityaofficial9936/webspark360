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
  const terms = await prisma.termsSection.findMany(active).catch(() => []);
  return (
    <>
      <Intro eyebrow="LEGAL" title="Terms of service" />
      <div className="mx-auto max-w-3xl space-y-10 px-5 pt-14">
        {terms.length ? (
          terms.map((t) => (
            <section key={t.id}>
              <h2 className="flex items-center gap-4 text-2xl font-bold text-ink">
                <span className="rounded-full bg-stone-pill px-3 py-1 font-mono text-sm text-ink">
                  {String(t.number).padStart(2, "0")}
                </span>
                {t.title}
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-muted">
                {t.clauses.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          ))
        ) : (
          <p className="text-sm text-muted">
            Standard 40/30/30 milestone terms apply. Source code and assets are handed over upon full payment.
          </p>
        )}
      </div>
      <CTA />
    </>
  );
}
