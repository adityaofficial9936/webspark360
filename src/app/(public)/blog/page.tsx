import { Intro, Stories, meta } from "@/components/sections/Public";
import { prisma } from "@/lib/prisma";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return meta(
    "Blog",
    "Insights on web development, mobile apps, cloud, SEO, and AI automation.",
    "/blog",
  );
}

export default async function BlogPage() {
  const items = await prisma.post.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
  });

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
