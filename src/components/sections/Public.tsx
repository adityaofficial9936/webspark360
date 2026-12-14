import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Code2,
  Palette,
  Smartphone,
  Cloud,
  Bot,
  ShoppingCart,
  Users,
  MessagesSquare,
  TrendingUp,
} from "lucide-react";
import type { Service } from "@prisma/client";
import { Card } from "@/components/ui/card";
import { IconHolder } from "@/components/ui/icon-holder";
import { GridBackground } from "@/components/sections/GridBackground";
import { copy } from "@/lib/catalog";

export function meta(title: string, description: string) {
  return {
    title: title + " | WebSpark360",
    description,
    openGraph: { title, description },
  };
}

export function Intro({
  title,
  description,
  eyebrow = "WEBSPARK360",
}: {
  title: string;
  description?: string;
  eyebrow?: string;
}) {
  return (
    <GridBackground theme="light" className="border-b border-border">
      <header className="wrap py-10 sm:py-12">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-coral-dark">
          {"// " + eyebrow}
        </p>
        <h1 className="mt-2 headline text-ink">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-lg text-ink/85">{description}</p>}
      </header>
    </GridBackground>
  );
}

const STEPS = [
  { num: "01", title: "Discover", body: "Audit goals, users, and technical scope." },
  { num: "02", title: "Design", body: "Wireframes, UI system, and architecture." },
  { num: "03", title: "Develop", body: "Clean TypeScript, Next.js, and database builds." },
  { num: "04", title: "Deploy", body: "SSL, DNS, SEO, analytics, and ongoing care." },
];

export async function Process() {
  return (
    <section className="wrap block-space">
      <div className="max-w-2xl text-left">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-500/10 px-3 py-1 font-mono text-xs font-medium uppercase tracking-[0.08em] text-coral-700">
          <span className="h-1.5 w-1.5 rounded-full bg-coral-500" />
          PROCESS
        </span>
        <h2 className="mt-4 section-title text-ink-950">From idea to production</h2>
      </div>
      <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-5 left-5 right-5 border-t border-border"
        />
        {STEPS.map((step) => (
          <li key={step.num} className="relative z-10 flex flex-col">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface font-mono text-xs font-semibold text-coral-700 shadow-sm">
              {step.num}
            </div>
            <h3 className="mt-4 font-heading text-[22px] font-bold text-ink-950">
              {step.title}
            </h3>
            <p className="mt-1.5 text-sm text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const icons = {
  Code2,
  Palette,
  Smartphone,
  Cloud,
  Bot,
  ShoppingCart,
  Users,
  MessagesSquare,
  TrendingUp,
};
export function Services({ items }: { items: Service[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.slice(0, 8).map(({ slug, title, shortDescription, icon }) => {
        const Icon =
          icon && Object.hasOwn(icons, icon)
            ? icons[icon as keyof typeof icons]
            : Code2;
        return (
          <Link key={slug} href={`/services/${slug}`} className="group block">
            <Card hoverable className="flex h-full flex-col justify-between">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-btn bg-accent/10 text-accent">
                  <Icon className="h-5 w-5 stroke-[1.75]" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-bold text-text">
                  {title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{shortDescription}</p>
              </div>
              <p className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                Learn more{" "}
                <span className="transition-transform duration-150 group-hover:translate-x-1">
                  →
                </span>
              </p>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

export function Cover({ src, title }: { src?: string | null; title: string }) {
  if (!src || !/^(https:\/\/|\/(?!\/))/.test(src)) return null;
  return (
    <Image
      src={src}
      alt={title}
      unoptimized={src.startsWith("https:")}
      width={1000}
      height={640}
      className="mb-5 h-auto w-full rounded-input border-2 border-ink"
    />
  );
}

type Story = { title: string; slug: string } & (
  | { summary: string; images: string[] }
  | { excerpt: string; coverImage: string | null }
);
export function Stories({ items }: { items: Story[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const project = "summary" in item;
        return (
          <Link
            key={item.slug}
            href={`/${project ? "portfolio" : "blog"}/${item.slug}`}
            className="group"
          >
            <Card className="h-full">
              <Cover
                src={project ? item.images[0] : item.coverImage}
                title={item.title}
              />
              <h2 className="mb-3 text-2xl font-bold group-hover:underline">
                {item.title} ↗
              </h2>
              <p>{project ? item.summary : item.excerpt}</p>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
