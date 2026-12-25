import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { canonicalUrl } from "@/lib/site";
import { GridBackground } from "@/components/sections/GridBackground";
import { ProcessTimeline } from "@/components/sections/ProcessTimeline";
import { ServicesCarousel, type ServiceCardItem } from "@/components/sections/ServicesCarousel";
import { Card } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { BreadcrumbEntry } from "@/lib/seo-schema";

export function meta(
  title: string,
  description: string,
  path?: string,
  options?: {
    image?: string;
    imageAlt?: string;
    type?: "website" | "article";
    index?: boolean;
    follow?: boolean;
  },
): Metadata {
  const fullTitle = title.includes("WebSpark360") ? title : `${title} | WebSpark360`;
  const url = path ? canonicalUrl(path) : undefined;
  const imageUrl = options?.image || "/opengraph-image";
  const imageAlt = options?.imageAlt || fullTitle;

  return {
    title: fullTitle,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    ...(options?.index === false
      ? {
          robots: {
            index: false,
            follow: options.follow ?? true,
          },
        }
      : {}),
    openGraph: {
      title: fullTitle,
      description,
      type: options?.type ?? "website",
      siteName: "WebSpark360",
      locale: "en_IN",
      ...(url ? { url } : {}),
      images: [
        {
          url: imageUrl,
          ...(imageUrl === "/opengraph-image" ? { width: 1200, height: 630 } : {}),
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };
}

export function Intro({
  title,
  description,
  breadcrumbs,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  breadcrumbs?: BreadcrumbEntry[];
}) {
  return (
    <GridBackground theme="light" className="border-b border-border">
      <header className="wrap py-10 sm:py-12">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs items={breadcrumbs} className="mb-4" />
        )}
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
      sizes="(min-width: 1024px) 360px, (min-width: 768px) 45vw, 100vw"
      loading="lazy"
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
