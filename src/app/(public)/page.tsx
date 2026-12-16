import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { active, copy, websitePlans } from "@/lib/catalog";
import { meta } from "@/components/sections/Public";
import { money, delivery } from "@/lib/plan-utils";
import { Hero } from "@/components/sections/Hero";
import { PillPlayground } from "@/components/studio/PillPlayground";
import { SelectedWork, type WorkItem } from "@/components/studio/SelectedWork";
import { ProcessDial } from "@/components/studio/ProcessDial";
import { BriefBuilder } from "@/components/studio/BriefBuilder";

export async function generateMetadata() {
  const data = await copy();
  return {
    ...meta(
      data.tagline || "Websites, Mobile Apps, Cloud & AI",
      data.heroSubtitle ||
        "WebSpark360 builds fast websites, mobile apps, UI/UX, cloud services, and AI automation."
    ),
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [data, services, plans, testimonials, portfolio] = await Promise.all([
    copy(),
    prisma.service.findMany({ ...active, take: 8 }).catch(() => []),
    websitePlans(),
    prisma.testimonial
      .findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        take: 3,
      })
      .catch(() => []),
    prisma.portfolioItem
      .findMany({
        where: { isFeatured: true, isActive: true },
        include: { service: { select: { title: true } } },
        orderBy: { sortOrder: "asc" },
        take: 6,
      })
      .catch(() => []),
  ]);

  const workItems: WorkItem[] = portfolio.map((item, idx) => {
    const cat = item.service?.title?.includes("AI")
      ? "AI"
      : item.service?.title?.includes("Mobile")
      ? "Product"
      : "Web";
    return {
      num: String(idx + 1).padStart(2, "0"),
      slug: item.slug,
      name: item.title,
      summary: item.client ? `${item.client} — ${item.summary}` : item.summary,
      cats: [cat],
      pills: [cat, item.service?.title || "Digital", "2026"].slice(0, 3),
      img: item.images?.[0] || "",
      challenge: item.summary,
      metrics: item.results
        ? item.results
            .split(/[,·|]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 3)
        : ["Fast Delivery", "Source Handover", "Production Ready"],
    };
  });

  const domain = data.primaryDomain || "webspark360.com";
  const addr = data.address || "Noida, Uttar Pradesh, India";
  const schema = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": "https://" + domain + "/#business",
    telephone: data.phone || "+91 99367 06276",
    address: {
      "@type": "PostalAddress",
      addressLocality: addr.split(",")[0]?.trim(),
      addressRegion: addr.split(",")[1]?.trim(),
      addressCountry: "IN",
    },
    name: data.siteName || "WebSpark360",
    url: "https://" + domain,
    email: data.email || "hello@webspark360.com",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />

      {/* 1. Editorial Kinetic Hero */}
      <Hero email={data.email || "hello@webspark360.com"} />

      {/* 2. Section 01 — Tactile 2D Pill Playground */}
      <PillPlayground />

      {/* 3. Section 02 — Selected Work (Airy Rows + Hover Preview + Drawer) */}
      <SelectedWork items={workItems} />

      {/* 4. Section 03 — The 360° Process (Rotary Dial + Micro-Toys) */}
      <ProcessDial />

      {/* 5. Capabilities & Transparent INR Plans Strip */}
      {(services.length > 0 || plans.length > 0) && (
        <section className="hairline-t py-16 sm:py-24">
          <div className="container-swiss space-y-16">
            {services.length > 0 && (
              <div>
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
                    Capabilities
                  </h2>
                  <Link
                    href="/services"
                    className="pill px-4 py-1.5 font-mono text-xs"
                  >
                    All services ↗
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {services.map((s, i) => (
                    <Link
                      key={s.id}
                      href={`/services/${s.slug}`}
                      className="group flex flex-col justify-between rounded-[24px] bg-surface p-6 transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div>
                        <span className="font-mono text-[11px] text-muted">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <h3 className="mt-3 font-heading text-lg font-extrabold tracking-[-0.02em] text-ink">
                          {s.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                          {s.shortDescription}
                        </p>
                      </div>
                      <span className="mt-5 font-mono text-xs text-ink transition-transform group-hover:translate-x-1">
                        Explore ↗
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {plans.length > 0 && (
              <div>
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
                    Website Plans
                  </h2>
                  <Link
                    href="/pricing"
                    className="pill pill-ink px-4 py-2 text-xs font-semibold"
                  >
                    Compare all plans ↗
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {plans.slice(0, 4).map((plan) => (
                    <Link
                      key={plan.id}
                      href={`/contact?plan=${plan.slug}`}
                      className={`group flex flex-col justify-between rounded-[24px] p-6 transition-transform duration-300 hover:-translate-y-1 ${
                        plan.isPopular
                          ? "bg-ink text-paper"
                          : "bg-surface text-ink"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono text-[11px] uppercase tracking-wider ${
                              plan.isPopular ? "text-paper/70" : "text-muted"
                            }`}
                          >
                            {plan.name}
                          </span>
                          {plan.isPopular && (
                            <span
                              className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium text-paper"
                              style={{ backgroundColor: "var(--accent)" }}
                            >
                              Popular
                            </span>
                          )}
                        </div>
                        <div className="mt-3 font-heading text-2xl font-extrabold tracking-[-0.03em]">
                          {money(plan.price)}
                          {plan.isStartingFrom ? "+" : ""}
                        </div>
                        <p
                          className={`mt-2 line-clamp-2 text-xs leading-relaxed ${
                            plan.isPopular ? "text-paper/75" : "text-muted"
                          }`}
                        >
                          {plan.bestFor || delivery(plan)}
                        </p>
                      </div>
                      <span className="mt-5 font-mono text-xs transition-transform group-hover:translate-x-1">
                        Select plan ↗
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. Client Voices (if present in DB) */}
      {testimonials.length > 0 && (
        <section className="hairline-t py-16 sm:py-20">
          <div className="container-swiss">
            <h2 className="mb-8 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
              Client Voices
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-[24px] bg-surface p-6"
                >
                  <p className="text-sm leading-relaxed text-ink">
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div className="mt-5 font-mono text-xs text-muted">
                    <span className="font-semibold text-ink">{t.name}</span>
                    {t.company ? ` · ${t.company}` : ""}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Section 04 — Playful Interactive Brief Builder */}
      <BriefBuilder />
    </>
  );
}
