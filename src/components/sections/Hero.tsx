import Link from "next/link";
import { ArrowRight, MousePointer2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SquiggleUnderline } from "@/components/sections/SquiggleUnderline";

interface HeroProps {
  badge?: string;
  title?: string;
  subtitle: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
}

export function Hero({
  badge = "Websites • Apps • Cloud • AI",
  subtitle,
  primaryCtaText = "Get a Free Quote",
  primaryCtaHref = "/contact",
  secondaryCtaText = "View Our Services",
  secondaryCtaHref = "/services",
}: HeroProps) {
  return (
    <section className="border-b-2 border-ink bg-sun py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          {badge && <Badge variant="cream">{badge}</Badge>}
          <h1 className="mt-5 font-heading text-4xl font-bold leading-tight text-ink sm:text-5xl lg:text-6xl">
            We Build Digital Products That{" "}
            <SquiggleUnderline>Spark</SquiggleUnderline> Growth
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/85 sm:text-lg">
            {subtitle}
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Button asChild size="lg">
              <Link href={primaryCtaHref}>
                <Sparkles className="h-4 w-4" />
                {primaryCtaText}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href={secondaryCtaHref}>{secondaryCtaHref ? secondaryCtaText : "Explore"}</Link>
            </Button>
          </div>
          <p className="mt-6 text-sm font-semibold text-ink/80">
            ✓ Trusted by startups &amp; growing businesses across India &amp; globally
          </p>
        </div>

        {/* Browser Window Mockup with Floating Cursor */}
        <div className="relative lg:col-span-5">
          <div className="rounded-[20px] border-2 border-ink bg-white p-4 shadow-hard-lg">
            <div className="flex items-center gap-2 border-b-2 border-ink pb-3">
              <span className="h-3 w-3 rounded-full border-2 border-ink bg-coral" />
              <span className="h-3 w-3 rounded-full border-2 border-ink bg-sun" />
              <span className="h-3 w-3 rounded-full border-2 border-ink bg-cream" />
              <span className="ml-2 rounded-full border-2 border-ink bg-cream px-3 py-0.5 text-xs font-semibold text-ink">
                webspark360.com
              </span>
            </div>
            <div className="mt-4 space-y-3 rounded-[12px] border-2 border-ink bg-cream p-5">
              <div className="h-4 w-2/3 rounded bg-ink" />
              <div className="h-3 w-full rounded bg-ink/20" />
              <div className="h-3 w-4/5 rounded bg-ink/20" />
              <div className="pt-2 flex items-center gap-3">
                <span className="inline-block rounded-[10px] border-2 border-ink bg-coral px-4 py-1.5 text-xs font-bold text-ink shadow-hard">
                  Launch Project
                </span>
                <span className="inline-block rounded-[10px] border-2 border-ink bg-white px-4 py-1.5 text-xs font-bold text-ink">
                  View Demo
                </span>
              </div>
            </div>
          </div>

          {/* Floating Cursor Motif */}
          <div
            aria-hidden="true"
            className="absolute -bottom-4 -right-2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-coral shadow-hard"
          >
            <MousePointer2 className="h-6 w-6 text-ink" />
          </div>
        </div>
      </div>
    </section>
  );
}
