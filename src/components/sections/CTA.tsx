import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CTAProps {
  title?: string;
  description?: string;
  buttonText?: string;
  buttonHref?: string;
}

export function CTA({
  title = "Ready to launch your next digital product?",
  description = "Tell us about your project and get a clear roadmap, timeline, and estimate within 24 hours.",
  buttonText = "Get a Free Quote",
  buttonHref = "/contact",
}: CTAProps) {
  return (
    <section className="bg-cream py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[20px] border-2 border-ink bg-ink px-6 py-12 text-center text-cream shadow-hard-lg sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-2xl font-heading text-3xl font-bold tracking-tight text-cream sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-cream/80 sm:text-lg">
            {description}
          </p>
          <div className="mt-8">
            <Button asChild size="lg">
              <Link href={buttonHref}>
                {buttonText}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
