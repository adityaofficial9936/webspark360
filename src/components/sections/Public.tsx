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
}) {
  return (
    <header className="border-b-2 border-ink bg-sun">
      <div className="wrap py-12 sm:py-16">
        <h1 className="headline">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-lg">{description}</p>}
      </div>
    </header>
  );
}

export async function Process() {
  const { process } = await copy();
  return (
    <section className="wrap block-space">
      <h2 className="section-title">How we work</h2>
      <ol className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {process.map(([title, body], i) => (
          <li key={title} className="border-t-2 border-ink pt-5">
            <IconHolder bg="sun">
              <strong>0{i + 1}</strong>
            </IconHolder>
            <h3 className="my-3 text-2xl font-bold">{title}</h3>
            {body}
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
const colors = ["white", "sun", "coral", "cream"] as const;
export function Services({ items }: { items: Service[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ slug, title, shortDescription, icon }, i) => {
        const Icon =
          icon && Object.hasOwn(icons, icon)
            ? icons[icon as keyof typeof icons]
            : Code2;
        return (
          <Link
            key={slug}
            href={`/services/${slug}`}
            className="transition-transform hover:-translate-y-1"
          >
            <Card variant={colors[i % 4]} className="h-full">
              <div className="flex justify-between">
                <IconHolder bg={i % 4 === 0 ? "sun" : "white"}>
                  <Icon />
                </IconHolder>
                <ArrowUpRight />
              </div>
              <h3 className="mt-6 mb-2 text-2xl font-bold">{title}</h3>
              {shortDescription}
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
