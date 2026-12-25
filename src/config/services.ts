import servicePrices from "./service-prices.json" with { type: "json" };

export type MenuGroup = "build" | "design-grow" | "automate-scale";

export type ServiceIconName =
  | "Globe"
  | "Smartphone"
  | "Code2"
  | "Palette"
  | "TrendingUp"
  | "ShoppingCart"
  | "Bot"
  | "MessageSquare"
  | "Cloud";

export interface ServiceConfig {
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  bullets: [string, string, string, string];
  tags: string[];
  image: string;
  imageAlt: string;
  menuGroup: MenuGroup;
  icon: ServiceIconName;
  startingPrice: number;
  scopeClarifier: string;
  order: number;
}

export const MENU_GROUP_LABELS: Record<MenuGroup, string> = {
  build: "BUILD",
  "design-grow": "DESIGN & GROW",
  "automate-scale": "AUTOMATE & SCALE",
};

export const SERVICES_OVERVIEW = {
  image: "/images/services/services-overview.webp",
  imageAlt: "Open laptop flanked by a phone and tablet showing a website design beneath eight glass service tiles",
};

export const SERVICES: ServiceConfig[] = [
  {
    slug: "website-development",
    title: "Website Development",
    shortDescription: "Fast, SEO-ready business websites",
    description:
      "We design and build responsive business websites that load fast, rank well and turn visitors into enquiries.",
    bullets: [
      "Custom responsive design",
      "SEO-ready structure and speed optimization",
      "Enquiry form with WhatsApp and call links",
      "Analytics and Search Console setup",
    ],
    tags: ["Next.js", "React", "Tailwind CSS", "CMS"],
    image: "/images/services/website-development.webp",
    imageAlt: "Laptop showing a business website beside a mobile phone and floating browser window",
    menuGroup: "build",
    icon: "Globe",
    startingPrice: servicePrices["Website Development"],
    scopeClarifier: "One-time business builds · Hosting & domain billed directly by provider",
    order: 1,
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development",
    shortDescription: "iOS and Android apps built to scale.",
    description:
      "Cross-platform iOS and Android apps with smooth UX and reliable backends, from first screen to release.",
    bullets: [
      "Cross-platform build for iOS and Android",
      "UI/UX and prototype before development",
      "Backend and API development",
      "Release and post-launch support",
    ],
    tags: ["Cross-platform", "REST APIs", "Push notifications"],
    image: "/images/services/mobile-app-development.webp",
    imageAlt: "Standing smartphone displaying an app dashboard with a secondary phone and floating app icon tile",
    menuGroup: "build",
    icon: "Smartphone",
    startingPrice: servicePrices["Mobile App Development"],
    scopeClarifier: "Starter MVP / UI prototype / PWA scope · Full native apps quoted by screen count & APIs",
    order: 2,
  },
  {
    slug: "custom-software",
    title: "Custom Software",
    shortDescription: "Internal tools, portals and dashboards",
    description:
      "Internal tools, admin dashboards and client portals built around how your business actually works.",
    bullets: [
      "Admin panels and dashboards",
      "Role-based access and workflows",
      "Client portals and reporting",
      "Integrations with your existing tools",
    ],
    tags: ["Node.js", "PostgreSQL", "REST APIs"],
    image: "/images/services/custom-software.webp",
    imageAlt: "Laptop showing an admin dashboard beside a client-portal tablet and floating glass gear cube",
    menuGroup: "build",
    icon: "Code2",
    startingPrice: servicePrices["Custom Software"],
    scopeClarifier: "Starter single-workflow dashboard/portal · Multi-role systems quoted by modules",
    order: 3,
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design",
    shortDescription: "Clean interfaces that convert.",
    description:
      "User-centered interfaces, wireframes and design systems that make products easy to use and easy to buy from.",
    bullets: [
      "User flows and wireframes",
      "Clickable prototypes",
      "Design system with reusable components",
      "Developer-ready handoff",
    ],
    tags: ["Figma", "Wireframes", "Prototypes"],
    image: "/images/services/ui-ux-design.webp",
    imageAlt: "Laptop showing a UI design canvas with wireframe tablet and three colour-swatch circles",
    menuGroup: "design-grow",
    icon: "Palette",
    startingPrice: servicePrices["UI/UX Design"],
    scopeClarifier: "Entry wireframe / landing UI sprint · Multi-screen design systems quoted by screen count",
    order: 4,
  },
  {
    slug: "seo-growth",
    title: "SEO & Growth",
    shortDescription: "Technical SEO and search visibility.",
    description:
      "Technical SEO, content strategy and conversion optimization to grow organic traffic and quality enquiries.",
    bullets: [
      "Technical SEO audit and fixes",
      "On-page and content strategy",
      "Google Analytics and Search Console reporting",
      "Conversion improvements",
    ],
    tags: ["Technical SEO", "Analytics", "Content"],
    image: "/images/services/seo-growth.webp",
    imageAlt: "Laptop displaying a rising analytics chart alongside a 3D bar chart and glass magnifying lens",
    menuGroup: "design-grow",
    icon: "TrendingUp",
    startingPrice: servicePrices["SEO & Growth"],
    scopeClarifier: "Technical SEO audit & core fixes · Ongoing retainers quoted separately",
    order: 5,
  },
  {
    slug: "shopify-ecommerce",
    title: "Shopify & E-commerce",
    shortDescription: "Launch an online shop that sells.",
    description:
      "Launch an online shop with product listings, checkout and the integrations you need to start selling.",
    bullets: [
      "Store setup and theme customization",
      "Product catalog and checkout",
      "Payment and shipping integrations",
      "Training to manage your store",
    ],
    tags: ["Shopify", "Checkout", "Payments"],
    image: "/images/services/shopify-ecommerce.webp",
    imageAlt: "Laptop showing an online storefront grid beside a shopping bag and shipping packages",
    menuGroup: "design-grow",
    icon: "ShoppingCart",
    startingPrice: servicePrices["Shopify & E-commerce"],
    scopeClarifier: "Starter catalog setup & payments · Custom builds & large catalogs quoted by scope",
    order: 6,
  },
  {
    slug: "ai-automation",
    title: "AI & Automation",
    shortDescription: "Workflows that save hours weekly.",
    description:
      "Custom AI chatbots, workflow automation and integrations that remove repetitive work from your team.",
    bullets: [
      "Workflow automation",
      "AI chatbots and assistants",
      "API and tool integrations",
      "Reporting on time saved",
    ],
    tags: ["Automation", "Chatbots", "APIs"],
    image: "/images/services/ai-automation.webp",
    imageAlt: "Laptop showing a chatbot workflow beside a floating blue AI chip cube and lightning card",
    menuGroup: "automate-scale",
    icon: "Bot",
    startingPrice: servicePrices["AI & Automation"],
    scopeClarifier: "Single focused workflow or assistant · Third-party API tokens billed separately",
    order: 7,
  },
  {
    slug: "crm-chatbots",
    title: "CRM & Chatbots",
    shortDescription: "Lead pipelines and 24/7 chat.",
    description:
      "Manage leads, assignments and customer follow-ups in one place, with chatbots that answer around the clock.",
    bullets: [
      "Lead capture and pipeline stages",
      "Assignment and follow-up reminders",
      "Website and WhatsApp chatbots",
      "Dashboards and reports",
    ],
    tags: ["CRM", "WhatsApp", "Chatbots"],
    image: "/images/services/crm-chatbots.webp",
    imageAlt: "Laptop showing a CRM pipeline board with floating chat bubble and profile card",
    menuGroup: "automate-scale",
    icon: "MessageSquare",
    startingPrice: servicePrices["CRM & Chatbots"],
    scopeClarifier: "Starter lead pipeline & widget setup · Multi-rep flows & WhatsApp API scoped per project",
    order: 8,
  },
  {
    slug: "cloud-services",
    title: "Cloud Services",
    shortDescription: "Hosting, DNS, SSL and deployments.",
    description:
      "Scalable cloud setup, DNS, SSL and managed deployments so your product stays fast and available.",
    bullets: [
      "Cloud hosting and deployment",
      "DNS and SSL setup",
      "CI/CD pipelines",
      "Monitoring and backups",
    ],
    tags: ["Cloud hosting", "CI/CD", "SSL"],
    image: "/images/services/cloud-services.webp",
    imageAlt: "Glass cloud above a laptop connected to a server rack block and database cylinder",
    menuGroup: "automate-scale",
    icon: "Cloud",
    startingPrice: servicePrices["Cloud Services"],
    scopeClarifier: "DNS, SSL, redirect or deployment setup · Cloud & domain hosting billed directly",
    order: 9,
  },
];

export const EXPECTED_SERVICE_IMAGES = [
  ...SERVICES.map((s) => ({
    filename: `${s.slug}.webp`,
    path: s.image,
    title: s.title,
    expectedWidth: 1600,
    expectedHeight: 1200,
    expectedRatioLabel: "4:3",
  })),
  {
    filename: "services-overview.webp",
    path: SERVICES_OVERVIEW.image,
    title: "Services Overview",
    expectedWidth: 1920,
    expectedHeight: 1080,
    expectedRatioLabel: "16:9",
  },
];

export const LEGACY_SERVICE_REDIRECT_MAP: Record<string, string> = {
  "seo-and-growth": "seo-growth",
  "shopify-and-e-commerce": "shopify-ecommerce",
  "ai-and-automation": "ai-automation",
  "crm-solutions": "crm-chatbots",
  chatbots: "crm-chatbots",
};

export const LEGACY_SERVICE_SLUGS = new Set(Object.keys(LEGACY_SERVICE_REDIRECT_MAP));

export const LEGACY_SERVICE_REDIRECTS = Object.entries(LEGACY_SERVICE_REDIRECT_MAP).map(
  ([legacySlug, canonicalSlug]) => ({
    legacySlug,
    canonicalSlug,
    source: `/services/${legacySlug}`,
    destination: `/services/${canonicalSlug}`,
  }),
);

export function getServiceBySlug(slug: string): ServiceConfig | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getCanonicalLegacySlugsFor(canonicalSlug: string): string[] {
  return Object.entries(LEGACY_SERVICE_REDIRECT_MAP)
    .filter(([, target]) => target === canonicalSlug)
    .map(([legacy]) => legacy);
}

export function getServicesByGroup(group: MenuGroup): ServiceConfig[] {
  return SERVICES.filter((s) => s.menuGroup === group).sort((a, b) => a.order - b.order);
}
