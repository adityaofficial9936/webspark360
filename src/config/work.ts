export type WorkIndustry =
  | "All"
  | "Engineering & Industrial"
  | "Retail & E-commerce"
  | "Healthcare"
  | "Real Estate"
  | "Education"
  | "Custom Software & CRM";

export type WorkEngagementType =
  | "Live Client Website"
  | "UI & Architecture Showcase";

export interface WorkServiceLink {
  slug: string;
  label: string;
  serviceTitle: string;
}

export interface WorkProject {
  id: string;
  title: string;
  client: string;
  industry: Exclude<WorkIndustry, "All">;
  engagementType: WorkEngagementType;
  provenanceNote: string;
  summary: string;
  highlights: string[];
  tags: string[];
  services: WorkServiceLink[];
  image: string;
  images?: string[];
  imageAlt: string;
  liveUrl: string;
}

export const WORK_INDUSTRIES: WorkIndustry[] = [
  "All",
  "Engineering & Industrial",
  "Retail & E-commerce",
  "Healthcare",
  "Real Estate",
  "Education",
  "Custom Software & CRM",
];

/**
 * Single source of truth for delivered client work.
 * Add new projects here one by one (image in /public/images/work/ + liveUrl).
 */
export const WORK_PROJECTS: WorkProject[] = [
  {
    id: "rrr-engineering",
    title: "RRR Engineering Pvt. Ltd.",
    client: "RRR Engineering",
    industry: "Engineering & Industrial",
    engagementType: "Live Client Website",
    provenanceNote: "Deployed live on client business domain (rrrengineeringpvtltd.com).",
    summary:
      "Industrial power solutions website showcasing 5 to 1010 kVA generators, electrical panels, and transformers with instant WhatsApp quoting and supplied brand showcase.",
    highlights: [
      "Product & Service Catalog",
      "WhatsApp Instant Quote Flow",
      "Mobile-Responsive & SEO Ready",
    ],
    tags: ["Next.js", "Tailwind CSS", "Responsive UI", "Lead Generation"],
    services: [
      { slug: "website-development", label: "Website Development", serviceTitle: "Website Development" },
      { slug: "seo-growth", label: "SEO & Technical Setup", serviceTitle: "SEO & Growth" },
      { slug: "crm-chatbots", label: "WhatsApp Lead & CRM Flows", serviceTitle: "CRM & Chatbots" },
    ],
    image: "/images/work/rrr-engineering.webp",
    images: [
      "/images/work/rrr-engineering.webp",
      "/images/work/rrr-engineering-2.webp",
    ],
    imageAlt: "RRR Engineering Pvt. Ltd. industrial power solutions website homepage",
    liveUrl: "https://www.rrrengineeringpvtltd.com",
  },
  {
    id: "moonlet-ecommerce",
    title: "Moonlet — Luxury Jewelry Store",
    client: "Moonlet",
    industry: "Retail & E-commerce",
    engagementType: "UI & Architecture Showcase",
    provenanceNote: "Interactive e-commerce showcase demonstrating custom Next.js catalog, COD & AI support flows.",
    summary:
      "Modern D2C jewelry e-commerce storefront featuring category browsing, search, wishlist, shopping bag, Cash on Delivery flow, and built-in AI support assistant.",
    highlights: [
      "Full Catalog, Search & Wishlist",
      "Cart & Cash on Delivery Checkout",
      "Built-in AI Support & WhatsApp Chat",
    ],
    tags: ["Next.js", "E-commerce", "AI Support", "Responsive UI"],
    services: [
      { slug: "shopify-ecommerce", label: "E-Commerce Storefront (Custom Next.js)", serviceTitle: "Shopify & E-commerce" },
      { slug: "ai-automation", label: "AI Support & Workflow Automation", serviceTitle: "AI & Automation" },
    ],
    image: "/images/work/moonlet.webp",
    images: [
      "/images/work/moonlet.webp",
      "/images/work/moonlet-2.webp",
    ],
    imageAlt: "Moonlet modern jewelry e-commerce store homepage",
    liveUrl: "https://e-commerce-beige-nine-82.vercel.app",
  },
  {
    id: "montoya-tennis",
    title: "Montoya Tennis Academy",
    client: "Montoya Tennis",
    industry: "Education",
    engagementType: "UI & Architecture Showcase",
    provenanceNote: "Interactive platform showcase demonstrating coaching schedules, authentication & booking flows.",
    summary:
      "Modern sports coaching academy platform with structured training programs, coach profiles, multi-location schedules, member sign-in/registration, and session booking.",
    highlights: [
      "Programs, Coaches & Schedules",
      "Sign In, Registration & Booking Flow",
      "High-Impact Sports Hero & Locations",
    ],
    tags: ["Next.js", "Booking Platform", "Responsive UI", "Auth Flow"],
    services: [
      { slug: "custom-software", label: "Custom Software & Booking Portals", serviceTitle: "Custom Software" },
      { slug: "website-development", label: "Website Development", serviceTitle: "Website Development" },
    ],
    image: "/images/work/montoya-tennis.webp",
    images: [
      "/images/work/montoya-tennis.webp",
      "/images/work/montoya-tennis-2.webp",
    ],
    imageAlt: "Montoya Tennis Academy homepage with session booking and programs",
    liveUrl: "https://montoya-tennis-website.vercel.app/",
  },
  {
    id: "fitness-factory",
    title: "Fitness Factory Pittsburgh",
    client: "Fitness Factory",
    industry: "Healthcare",
    engagementType: "UI & Architecture Showcase",
    provenanceNote: "Interactive fitness web showcase demonstrating membership tiers, trainers & editorial dark UI.",
    summary:
      "Bold 24/7 neighborhood gym and wellness platform featuring virtual facility tours, flexible memberships, trainer profiles, blog content, and instant sign-up.",
    highlights: [
      "Virtual Tour & Facility Showcase",
      "Memberships, Trainers & Blog",
      "High-Contrast Editorial Dark UI",
    ],
    tags: ["Next.js", "Fitness & Wellness", "Memberships", "Responsive UI"],
    services: [
      { slug: "website-development", label: "Website Development", serviceTitle: "Website Development" },
      { slug: "ui-ux-design", label: "UI/UX & Editorial Design", serviceTitle: "UI/UX Design" },
    ],
    image: "/images/work/fitness-factory.webp",
    imageAlt: "Fitness Factory Pittsburgh gym website homepage with virtual tour and memberships",
    liveUrl: "https://fitnessfactorypgh-a912.vercel.app/",
  },
  {
    id: "croshiya-store",
    title: "Croshiya Store — Handmade Crochet",
    client: "Croshiya Store",
    industry: "Retail & E-commerce",
    engagementType: "UI & Architecture Showcase",
    provenanceNote: "Interactive custom storefront showcase demonstrating 3D product display, bag & tracking UI.",
    summary:
      "Editorial D2C fashion storefront for handmade crochet cardigans, totes, and accessories featuring an interactive 3D hanging-rack product showcase, order tracking, and shopping bag.",
    highlights: [
      "Interactive 3D Drag Product Showcase",
      "Collection, Best Sellers & Search",
      "Order Tracking, Login & Bag Flow",
    ],
    tags: ["E-commerce", "3D Showcase", "Editorial UI", "Responsive Design"],
    services: [
      { slug: "shopify-ecommerce", label: "E-Commerce Storefront (Custom UI)", serviceTitle: "Shopify & E-commerce" },
      { slug: "ui-ux-design", label: "UI/UX & Interactive Design", serviceTitle: "UI/UX Design" },
    ],
    image: "/images/work/croshiya-store.webp",
    images: [
      "/images/work/croshiya-store.webp",
      "/images/work/croshiya-store-2.webp",
    ],
    imageAlt: "Croshiya Store handmade crochet editorial e-commerce homepage",
    liveUrl: "https://croshiya-website.pages.dev/",
  },
  {
    id: "frontline-coins",
    title: "Frontline Coins — Custom Challenge Coins",
    client: "Frontline Coins",
    industry: "Retail & E-commerce",
    engagementType: "UI & Architecture Showcase",
    provenanceNote: "Interactive custom commerce showcase demonstrating collection filtering, builder UI & quoting.",
    summary:
      "Premium e-commerce and custom quote platform for military, law enforcement, and first responder challenge coins featuring 13+ collections, custom coin builder, cart, and quote requests.",
    highlights: [
      "13+ Curated Coin Collections",
      "Custom Coin Builder & Quote Flow",
      "Editorial Dark-Gold Heritage UI",
    ],
    tags: ["E-commerce", "Custom Builder", "Quote Flow", "Responsive UI"],
    services: [
      { slug: "shopify-ecommerce", label: "E-Commerce & Quote Storefront (Custom)", serviceTitle: "Shopify & E-commerce" },
      { slug: "custom-software", label: "Custom Builder & Quote Workflow", serviceTitle: "Custom Software" },
    ],
    image: "/images/work/frontline-coins.webp",
    images: [
      "/images/work/frontline-coins.webp",
      "/images/work/frontline-coins-2.webp",
    ],
    imageAlt: "Frontline Coins custom challenge coins e-commerce homepage",
    liveUrl: "https://frontlinecoin-website.pages.dev/",
  },
];
