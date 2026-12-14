import Link from "next/link";
import {
  ArrowUpRight,
  Asterisk,
  MousePointer2,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SquiggleUnderline } from "./SquiggleUnderline";
import { copy } from "@/lib/catalog";

function Storefront() {
  return (
    <div
      aria-hidden
      className="relative mx-auto w-[90%] max-w-lg rotate-3 rounded-card border-2 border-ink bg-white shadow-hard-lg"
    >
      <div className="flex items-center gap-2 border-b-2 border-ink px-4 py-3">
        {["bg-coral", "bg-sun", "bg-cream"].map((color) => (
          <span
            key={color}
            className={color + " size-3 rounded-full border-2 border-ink"}
          />
        ))}
        <span className="mx-auto h-4 w-1/2 rounded-full border-2 border-ink bg-cream" />
      </div>
      <div className="m-3 rounded-input border-2 border-ink bg-cream p-[5%]">
        <div className="flex items-center justify-between font-heading text-xl font-bold">
          <Asterisk strokeWidth={4} /> Bloom <ShoppingBag className="ml-auto" />
        </div>
        <div className="flex items-center py-6">
          <div className="w-1/2 font-heading text-2xl leading-none font-bold sm:text-4xl">
            Fresh
            <br />
            flowers.
            <br />
            Big smiles.
            <div className="mt-5 flex w-fit items-center gap-2 rounded-full border-2 border-ink bg-sun px-3 py-2 text-xs sm:text-base">
              Shop now <ArrowUpRight size={16} />
            </div>
          </div>
          <svg
            viewBox="0 0 180 210"
            className="w-1/2 overflow-visible stroke-ink"
            strokeWidth="3"
          >
            <path
              d="M90 110v96M90 197Q29 203 17 149Q73 144 90 197M90 190Q97 135 161 141Q146 189 90 190"
              className="fill-white"
            />
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse
                key={i}
                cx="90"
                cy="36"
                rx="24"
                ry="40"
                transform={`rotate(${45 * i} 90 80)`}
                className="fill-coral"
              />
            ))}
            <circle cx="90" cy="80" r="39" className="fill-sun" />
            <path
              d="M78 68v9m24-9v9M74 88q16 22 32 0"
              fill="none"
              strokeLinecap="round"
              strokeWidth="5"
            />
          </svg>
        </div>
      </div>
      <Sparkles className="absolute -top-8 -right-5 size-16 fill-white" />
      <MousePointer2
        className="hero-pointer absolute bottom-[6%] left-[24%] w-1/5 h-auto fill-coral"
        strokeWidth={1.5}
      />
    </div>
  );
}

export async function Hero() {
  const data = await copy();
  const words = data.tagline.trim().split(" ");
  const last = words.pop();
  return (
    <>
      <section className="border-b-2 border-ink bg-sun">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <h1 className="text-4xl leading-[1.06] font-bold tracking-tight text-balance sm:text-6xl lg:text-5xl xl:text-[4rem]">
              {words.join(" ")} <SquiggleUnderline>{last}</SquiggleUnderline>
            </h1>
            <p className="mt-7 max-w-xl text-base sm:text-lg">
              {data.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild>
                <Link href="/contact">Get a Free Quote</Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/pricing">View Plans</Link>
              </Button>
            </div>
          </div>
          <Storefront />
        </div>
      </section>
      <div className="border-b-2 border-ink bg-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 py-7 font-semibold sm:grid-cols-2 lg:grid-cols-3">
          {[
            [data.projectsDelivered, "Projects delivered successfully"],
            [data.happyCustomers, "Happy customers"],
          ].map(
            ([n, label]) =>
              n && (
                <div key={label} className="flex items-center gap-4">
                  <strong className="font-heading text-4xl">{n}</strong>
                  {label}
                </div>
              ),
          )}
          <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-1">
            <Asterisk
              className="size-11 shrink-0 text-coral-dark"
              strokeWidth={4}
            />
            {data.trustMessage}
          </div>
        </div>
      </div>
    </>
  );
}
