import { Intro, Stories } from "@/components/sections/Public";
import { prisma } from "@/lib/prisma";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return {
    ...{
      title: "Blog | WebSpark360",
      description:
        "Insights on web development, mobile apps, cloud, SEO, and AI automation.",
      openGraph: {
        title: "Blog | WebSpark360",
        description:
          "Insights on web development, mobile apps, cloud, SEO, and AI automation.",
      },
    },
    alternates: { canonical: "/blog" },
  };
}

export default async function BlogPage() {
  const items = await prisma.post
    .findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    })
    .catch(() => []);

  return (
    <>
      <Intro title="Blog" />
      <div className="wrap block-space">
        {items.length ? (
          <Stories items={items} />
        ) : (
          <p>Our first articles are coming soon.</p>
        )}
      </div>
      <CTA />
    </>
  );
}
