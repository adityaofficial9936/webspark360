import Link from "next/link";
import Image from "next/image";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { ServiceImage } from "@/components/ui/ServiceImage";
import { IconTile } from "@/components/ui/IconTile";
import type { ServiceIconName } from "@/config/services";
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
  MessageSquare,
  TrendingUp,
  Globe,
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
}: {
  title: string;
  description?: string;
  eyebrow?: string;
}) {
  return (
    <GridBackground theme="light" className="border-b border-border">
      <header className="wrap py-10 sm:py-12">
        <h1 className="headline text-ink">{title}</h1>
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
      <SectionHeading eyebrow="PROCESS" title="From idea to production" />
      <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-5 left-5 right-5 border-t border-border"
        />
        {STEPS.map((step) => (
          <li key={step.num} className="group/card relative z-10 flex flex-col">
            <IconTile
              label={step.num}
              size="md"
              variant="outline"
              animation="none"
              className="rounded-full bg-bg shadow-sm"
            />
            <h3 className="mt-4 font-heading text-[22px] font-bold text-text">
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
  Globe,
  Code2,
  Palette,
  Smartphone,
  Cloud,
  Bot,
  ShoppingCart,
  Users,
  MessagesSquare,
  MessageSquare,
  TrendingUp,
};
export function Services({
  items,
}: {
  items: Array<{
    slug: string;
    title: string;
    shortDescription: string;
    icon?: string | null;
    image?: string;
    imageAlt?: string;
  }>;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.slice(0, 8).map(({ slug, title, shortDescription, icon, image, imageAlt }, idx) => {
        const Icon =
          icon && Object.hasOwn(icons, icon)
            ? icons[icon as keyof typeof icons]
            : Code2;
        const iconName = (icon && Object.hasOwn(icons, icon) ? icon : "Code2") as ServiceIconName;
        const resolvedImg = image || `/images/services/${slug}.webp`;
        return (
          <Link key={slug} href={`/services/${slug}`} className="group group/card flex h-full flex-col">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] border border-border/80 bg-[#EAF0FB] transition-shadow duration-300 group-hover:ring-2 group-hover:ring-primary/40">
              <ServiceImage
                src={resolvedImg}
                alt={imageAlt || title}
                title={title}
                icon={iconName}
                priority={idx === 0}
                sizes="(min-width: 1024px) 260px, (min-width: 640px) 45vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="relative z-10 mx-3 -mt-[72px] flex flex-1 flex-col justify-between rounded-[16px] border border-border bg-bg p-5 shadow-sm transition-[transform,box-shadow,border-color] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:border-primary/35 group-hover:shadow-md">
              <div>
                <div className="flex items-center gap-2.5">
                  <IconTile
                    icon={Icon}
                    size="sm"
                    animation={slug === "custom-software" ? "spin-slow" : "lift"}
                  />
                  <h3 className="font-heading text-base font-bold text-text">
                    {title}
                  </h3>
                </div>
                <p className="mt-2 text-sm text-muted">{shortDescription}</p>
              </div>
              <p className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                Learn more{" "}
                <span className="transition-transform duration-150 group-hover:translate-x-1">
                  →
                </span>
              </p>
            </div>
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
