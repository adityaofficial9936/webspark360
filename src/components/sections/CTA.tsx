import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/catalog";

export async function CTA() {
  const data = await copy();
  return (
    <section className="py-12 lg:py-16">
      <div className="wrap">
        <div className="flex flex-col items-start justify-between gap-6 rounded-card border border-border bg-bg-soft p-8 shadow-sm sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              NEXT STEP
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-text sm:text-3xl">
              Ready to build your business online?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              {data.ctaDescription ||
                "Select your preferred package and share your requirements. WebSpark360 will prepare a personalized quotation."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/contact">
                Get Free Quote
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/pricing">View Plans</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
