import { copy } from "@/lib/catalog";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export async function CTA() {
  const { ctaTitle: title, ctaDescription: description } = await copy();
  const buttonHref = "/contact";
  const buttonText = "Get a Free Quote";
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
