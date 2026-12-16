import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/catalog";

export async function CTA() {
  const data = await copy();
  return (
    <section className="hairline-t py-14 lg:py-20">
      <div className="container-swiss">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-surface p-8 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow">NEXT STEP</p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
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
            <Button asChild variant="outline" size="lg">
              <Link href="/pricing">View Plans</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
