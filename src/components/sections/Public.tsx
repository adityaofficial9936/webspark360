import Link from "next/link";
import Image from "next/image";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { IconTile } from "@/components/ui/IconTile";
import { ServicesCarousel, type ServiceCardItem } from "@/components/sections/ServicesCarousel";
import { ProcessTimeline } from "@/components/sections/ProcessTimeline";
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

export async function Process() {
  return <ProcessTimeline />;
}

export function Services({ items }: { items: ServiceCardItem[] }) {
  return <ServicesCarousel items={items} />;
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
