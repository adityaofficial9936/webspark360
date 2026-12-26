export interface DefaultBlogCategoryDef {
  name: string;
  slug: string;
  serviceSlug: string | null;
  description: string;
  sortOrder: number;
}

/**
 * Approved WebSpark360 blog taxonomy mapped cleanly to commercial IT service pillars.
 * Category archive pages only become indexable once they reach MIN_INDEXABLE_CATEGORY_POSTS.
 */
export const MIN_INDEXABLE_CATEGORY_POSTS = 3;

export const DEFAULT_BLOG_CATEGORIES: readonly DefaultBlogCategoryDef[] = [
  {
    name: "Website Development",
    slug: "website-development",
    serviceSlug: "website-development",
    description:
      "Practical buyer guides on website planning, costs, timelines, and modern Next.js engineering.",
    sortOrder: 1,
  },
  {
    name: "Mobile App Development",
    slug: "mobile-app-development",
    serviceSlug: "mobile-app-development",
    description:
      "Insights on Android, iOS, MVP scoping, PWA tradeoffs, and mobile product launches.",
    sortOrder: 2,
  },
  {
    name: "Custom Software",
    slug: "custom-software",
    serviceSlug: "custom-software",
    description:
      "Architecture notes and build-vs-buy guides for internal dashboards, portals, and workflow systems.",
    sortOrder: 3,
  },
  {
    name: "UI/UX Design",
    slug: "ui-ux-design",
    serviceSlug: "ui-ux-design",
    description:
      "Conversion-focused design systems, mobile responsiveness, wireframing, and website redesign guides.",
    sortOrder: 4,
  },
  {
    name: "SEO & Growth",
    slug: "seo-growth",
    serviceSlug: "seo-growth",
    description:
      "Technical SEO, structured data, search indexing hygiene, and performance optimization for lead growth.",
    sortOrder: 5,
  },
  {
    name: "E-commerce",
    slug: "e-commerce",
    serviceSlug: "shopify-ecommerce",
    description:
      "Comparisons and guides covering Shopify stores, custom Next.js storefronts, and payment workflows.",
    sortOrder: 6,
  },
  {
    name: "AI & Automation",
    slug: "ai-automation",
    serviceSlug: "ai-automation",
    description:
      "Practical workflow automation, AI assistants, document processing, and operational efficiency.",
    sortOrder: 7,
  },
  {
    name: "CRM & Chatbots",
    slug: "crm-chatbots",
    serviceSlug: "crm-chatbots",
    description:
      "Lead capture pipelines, field sales tracking, customer support routing, and chatbot architecture.",
    sortOrder: 8,
  },
  {
    name: "Cloud & DevOps",
    slug: "cloud-devops",
    serviceSlug: "cloud-services",
    description:
      "Hosting setup, DNS, SSL certificates, backups, deployment security, and recurring cost clarity.",
    sortOrder: 9,
  },
  {
    name: "Business Technology Guides",
    slug: "business-technology-guides",
    serviceSlug: null,
    description:
      "Digital transformation advice, vendor evaluation checklists, and IT budgeting for growing teams.",
    sortOrder: 10,
  },
] as const;

export const REPO_MEDIA_CATALOG: ReadonlyArray<{
  url: string;
  altText: string;
  caption: string;
}> = [
  {
    url: "/images/ai-human.webp",
    altText: "WebSpark360 digital product interface showcase",
    caption: "WebSpark360 Platform Overview",
  },
  {
    url: "/images/services/services-overview.webp",
    altText: "WebSpark360 nine core IT services visual",
    caption: "Core IT Services Overview",
  },
  {
    url: "/images/services/website-development.webp",
    altText: "Modern business website layout on desktop and phone screens",
    caption: "Website Development Visual",
  },
  {
    url: "/images/services/mobile-app-development.webp",
    altText: "Cross-platform mobile app screen showcase",
    caption: "Mobile App Development Visual",
  },
  {
    url: "/images/services/custom-software.webp",
    altText: "Custom enterprise dashboard and workflow portal UI",
    caption: "Custom Software & Dashboards",
  },
  {
    url: "/images/services/ui-ux-design.webp",
    altText: "Responsive wireframe and component design kit",
    caption: "UI/UX Design Showcase",
  },
  {
    url: "/images/services/seo-growth.webp",
    altText: "Technical SEO analytics and search visibility panel",
    caption: "SEO & Growth Architecture",
  },
  {
    url: "/images/services/shopify-ecommerce.webp",
    altText: "E-commerce storefront and online checkout display",
    caption: "E-commerce Storefront Visual",
  },
  {
    url: "/images/services/ai-automation.webp",
    altText: "Automated workflow pipeline and AI integration diagram",
    caption: "AI & Workflow Automation",
  },
  {
    url: "/images/services/crm-chatbots.webp",
    altText: "CRM pipeline and automated customer chat interface",
    caption: "CRM & Chatbots Platform",
  },
  {
    url: "/images/services/cloud-services.webp",
    altText: "Cloud hosting, SSL security, and server deployment setup",
    caption: "Cloud & DevOps Infrastructure",
  },
  {
    url: "/images/work/rrr-engineering.webp",
    altText: "RRR Engineering Pvt Ltd industrial website preview",
    caption: "RRR Engineering Live Client Project",
  },
] as const;
