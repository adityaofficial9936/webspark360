import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { FeatureCard } from "@/components/sections/FeatureCard";
import { CTA } from "@/components/sections/CTA";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog | WebSpark360",
  description: "Insights on web development, mobile apps, cloud, SEO, and AI automation.",
  openGraph: {
    title: "Blog | WebSpark360",
    description: "Insights on web development, mobile apps, cloud, SEO, and AI automation.",
  },
};

export default async function BlogPage() {
  const posts = await prisma.post.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <>
      <section className="bg-coolgray py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Insights"
            title="WebSpark360 Blog"
            description="Practical guides on building, scaling, and automating digital products."
          />

          {posts.length === 0 ? (
            <p className="mt-12 text-center text-slate-600">
              Articles are coming soon.
            </p>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {posts.map((post) => (
                <FeatureCard
                  key={post.id}
                  title={post.title}
                  description={post.excerpt}
                  footer={
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center text-sm font-semibold text-electric hover:underline"
                    >
                      Read article <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>
      <CTA />
    </>
  );
}
