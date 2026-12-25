import { Intro, Stories, meta } from "@/components/sections/Public";
import { prisma } from "@/lib/prisma";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

const BLOG_DESC =
  "Insights from WebSpark360 on web development, mobile apps, cloud deployment, technical SEO, and AI automation.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Blog", path: "/blog" },
];

export async function generateMetadata() {
  const count = await prisma.post.count({ where: { isPublished: true } });
  return meta("Blog & Engineering Insights", BLOG_DESC, "/blog", {
    index: count > 0,
    follow: true,
  });
}

export default async function BlogPage() {
  const items = await prisma.post.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/blog",
        name: "Blog & Engineering Insights | WebSpark360",
        description: BLOG_DESC,
        type: "CollectionPage",
        breadcrumbPath: "/blog",
        aboutId: ORG_ID,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/blog"),
    ],
  };

  return (
    <>
      {items.length > 0 && <JsonLd data={jsonLd} />}
      <Intro title="Blog" breadcrumbs={BREADCRUMBS} />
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
