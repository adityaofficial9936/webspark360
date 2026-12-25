import type { ServiceProcessStep } from "@/config/service-pages";

export function ServiceProcessSteps({
  heading,
  steps,
}: {
  heading: string;
  steps: ServiceProcessStep[];
}) {
  if (!steps.length) return null;

  return (
    <section className="border-y border-border bg-bg-soft py-14 lg:py-16">
      <div className="wrap">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            DELIVERY METHODOLOGY
          </p>
          <h2 className="mt-2 section-title text-text">{heading}</h2>
        </div>

        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, idx) => (
            <li
              key={step.title}
              className="rounded-card border border-border bg-bg p-6 shadow-xs transition-colors hover:border-primary/35"
            >
              <span className="font-mono text-xs font-semibold tracking-wider text-accent">
                STEP {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 font-heading text-lg font-bold text-text">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
