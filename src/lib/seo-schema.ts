export const SEO_CANONICAL_ORIGIN = "https://webspark360.com";
export const ORG_ID = `${SEO_CANONICAL_ORIGIN}/#business`;
export const FOUNDER_ID = `${SEO_CANONICAL_ORIGIN}/#founder`;
export const WEBSITE_ID = `${SEO_CANONICAL_ORIGIN}/#website`;
export const LOGO_ID = `${SEO_CANONICAL_ORIGIN}/#logo`;
export const DEFAULT_BRAND_LOGO_PATH = "/logo/webspark360-brand-mark.png";

export interface BreadcrumbEntry {
  label: string;
  path: string;
}

export function absoluteSeoUrl(path = "/"): string {
  const clean = path.split("?")[0]?.split("#")[0]?.trim() || "/";
  if (clean.startsWith("https://")) return clean;
  const normalized = clean.startsWith("/") ? clean : `/${clean}`;
  if (normalized === "/") return SEO_CANONICAL_ORIGIN;
  return `${SEO_CANONICAL_ORIGIN}${normalized.replace(/\/+$/, "")}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

function filterHttpsUrls(urls?: string[]): string[] {
  if (!Array.isArray(urls) || urls.length === 0) return [];
  const seen = new Set<string>();
  for (const raw of urls) {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:") {
        seen.add(parsed.href);
      }
    } catch {
      // ignore invalid URL
    }
  }
  return Array.from(seen);
}

function parseIndianPostalAddress(addressText?: string) {
  const parts = (addressText || "Noida, Uttar Pradesh, India")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    "@type": "PostalAddress",
    addressLocality: parts[0] || "Noida",
    addressRegion: parts[1] || "Uttar Pradesh",
    addressCountry: "IN",
  };
}

export function formatE164Telephone(
  value?: string | null,
  fallback = "",
): string {
  const digits = (value || "").replace(/\D/g, "");
  if (!digits) return fallback;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
  return `+${digits}`;
}

export function buildOrganizationSchema(params: {
  name?: string;
  alternateName?: string;
  description?: string;
  logoUrl?: string;
  email?: string;
  supportEmail?: string;
  telephone?: string;
  address?: string;
  sameAs?: string[];
}) {
  const email = params.email?.trim() || "hello@webspark360.com";
  const supportEmail = params.supportEmail?.trim() || "support@webspark360.com";
  const telephone = formatE164Telephone(params.telephone, "+919654820152");
  const logoHref = params.logoUrl?.trim()?.startsWith("https://")
    ? params.logoUrl.trim()
    : absoluteSeoUrl(params.logoUrl || DEFAULT_BRAND_LOGO_PATH);
  const verifiedSameAs = filterHttpsUrls(params.sameAs);

  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: params.name?.trim() || "WebSpark360",
    alternateName: params.alternateName?.trim() || "WebSpark 360",
    url: SEO_CANONICAL_ORIGIN,
    description:
      params.description?.trim() ||
      "WebSpark360 provides web development, mobile apps, custom software, UI/UX design, SEO, e-commerce, CRM & chatbots, AI automation, and cloud services for growing businesses.",
    logo: {
      "@type": "ImageObject",
      "@id": LOGO_ID,
      url: logoHref,
      contentUrl: logoHref,
      width: 512,
      height: 512,
      caption: "WebSpark360 Logo",
    },
    image: absoluteSeoUrl("/opengraph-image"),
    email,
    telephone,
    founder: { "@id": FOUNDER_ID },
    address: parseIndianPostalAddress(params.address),
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email,
        telephone,
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: supportEmail,
        telephone,
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
    ],
    ...(verifiedSameAs.length > 0 ? { sameAs: verifiedSameAs } : {}),
  };
}

export function buildWebSiteSchema(params?: {
  name?: string;
  alternateName?: string;
}) {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SEO_CANONICAL_ORIGIN,
    name: params?.name?.trim() || "WebSpark360",
    alternateName: params?.alternateName?.trim() || "WebSpark 360",
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
  };
}

export function buildFounderPersonSchema(
  addressOrParams?:
    | string
    | {
        name?: string;
        jobTitle?: string;
        address?: string;
        telephone?: string | null;
        email?: string;
        sameAs?: string[];
      },
) {
  const opts =
    typeof addressOrParams === "string"
      ? { address: addressOrParams }
      : addressOrParams ?? {};
  const telephone =
    opts.telephone === undefined
      ? "+919936706276"
      : formatE164Telephone(opts.telephone, "");
  const founderSameAs = filterHttpsUrls(opts.sameAs);

  return {
    "@type": "Person",
    "@id": FOUNDER_ID,
    name: opts.name?.trim() || "Aditya Yadav",
    jobTitle: opts.jobTitle?.trim() || "Founder & CEO",
    worksFor: { "@id": ORG_ID },
    url: absoluteSeoUrl("/about"),
    ...(telephone ? { telephone } : {}),
    ...(opts.email?.trim() ? { email: opts.email.trim() } : {}),
    ...(founderSameAs.length > 0 ? { sameAs: founderSameAs } : {}),
    address: parseIndianPostalAddress(opts.address),
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbEntry[], pagePath: string) {
  const url = absoluteSeoUrl(pagePath);
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: items.map((entry, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: entry.label,
      item: absoluteSeoUrl(entry.path),
    })),
  };
}

export function buildWebPageSchema(params: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  breadcrumbPath?: string;
  mainEntityId?: string;
  aboutId?: string;
  primaryImagePath?: string;
}) {
  const url = absoluteSeoUrl(params.path);
  return {
    "@type": params.type ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: params.name,
    description: params.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    ...(params.aboutId ? { about: { "@id": params.aboutId } } : {}),
    ...(params.mainEntityId ? { mainEntity: { "@id": params.mainEntityId } } : {}),
    ...(params.breadcrumbPath
      ? { breadcrumb: { "@id": `${absoluteSeoUrl(params.breadcrumbPath)}#breadcrumb` } }
      : {}),
    ...(params.primaryImagePath
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: absoluteSeoUrl(params.primaryImagePath),
          },
        }
      : {}),
  };
}

export interface ServiceOfferInput {
  price: number;
  isStartingFrom?: boolean;
  offerUrl?: string;
  description?: string;
}

function buildInrOfferNode(input: ServiceOfferInput) {
  const baseDesc =
    input.description ||
    (input.isStartingFrom !== false
      ? "Starting price in INR; final quotation depends on scope and deliverables."
      : "One-time package price in INR.");

  if (input.isStartingFrom !== false) {
    return {
      "@type": "Offer",
      url: absoluteSeoUrl(input.offerUrl || "/pricing"),
      priceCurrency: "INR",
      description: baseDesc,
      priceSpecification: {
        "@type": "PriceSpecification",
        minPrice: input.price,
        priceCurrency: "INR",
      },
    };
  }

  return {
    "@type": "Offer",
    url: absoluteSeoUrl(input.offerUrl || "/pricing"),
    price: input.price,
    priceCurrency: "INR",
    description: baseDesc,
  };
}

export function buildServiceSchema(params: {
  slug: string;
  name: string;
  description: string;
  serviceType?: string;
  imagePath?: string | null;
  startingPrice?: number | null;
  isStartingFrom?: boolean;
  providerName?: string;
}) {
  const url = absoluteSeoUrl(`/services/${encodeURIComponent(params.slug)}`);
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: params.name,
    description: params.description,
    url,
    serviceType: params.serviceType || params.name,
    provider: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: params.providerName || "WebSpark360",
      url: SEO_CANONICAL_ORIGIN,
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    ...(params.imagePath ? { image: absoluteSeoUrl(params.imagePath) } : {}),
    ...(params.startingPrice != null && params.startingPrice > 0
      ? {
          offers: buildInrOfferNode({
            price: params.startingPrice,
            isStartingFrom: params.isStartingFrom ?? true,
            offerUrl: `/services/${encodeURIComponent(params.slug)}`,
          }),
        }
      : {}),
  };
}

export function buildServicesListSchema(
  services: Array<{
    slug: string;
    name: string;
    description: string;
    imagePath?: string | null;
    startingPrice?: number | null;
  }>,
  providerName = "WebSpark360",
) {
  const url = absoluteSeoUrl("/services");
  return {
    "@type": "ItemList",
    "@id": `${url}#service-list`,
    name: "WebSpark360 IT Services",
    numberOfItems: services.length,
    itemListElement: services.map((s, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: buildServiceSchema({
        slug: s.slug,
        name: s.name,
        description: s.description,
        imagePath: s.imagePath,
        startingPrice: s.startingPrice,
        isStartingFrom: true,
        providerName,
      }),
    })),
  };
}

export function buildPricingOfferCatalogSchema(params: {
  websitePlans: Array<{
    slug: string;
    name: string;
    description: string;
    price: number;
    isStartingFrom: boolean;
  }>;
  specializedServices: Array<{
    slug: string;
    title: string;
    shortDescription: string;
    startingPrice: number;
  }>;
}) {
  const url = absoluteSeoUrl("/pricing");
  return {
    "@type": "OfferCatalog",
    "@id": `${url}#offer-catalog`,
    name: "WebSpark360 Website Packages and IT Service Plans",
    itemListElement: [
      {
        "@type": "OfferCatalog",
        name: "Website Development Packages (One-Time)",
        itemListElement: params.websitePlans.map((plan) => ({
          "@type": "Offer",
          url: `${url}#${encodeURIComponent(plan.slug)}`,
          name: `${plan.name} Website Package`,
          ...(plan.isStartingFrom
            ? {
                priceCurrency: "INR",
                description:
                  "Starting package price in INR; final quote scales with custom modules.",
                priceSpecification: {
                  "@type": "PriceSpecification",
                  minPrice: plan.price,
                  priceCurrency: "INR",
                },
              }
            : {
                price: plan.price,
                priceCurrency: "INR",
                description: "One-time package price in INR.",
              }),
          itemOffered: {
            "@type": "Service",
            name: `${plan.name} — Website Development`,
            description: plan.description,
            provider: { "@id": ORG_ID },
          },
        })),
      },
      {
        "@type": "OfferCatalog",
        name: "Specialized IT Services (Starting Prices)",
        itemListElement: params.specializedServices.map((service) => ({
          ...buildInrOfferNode({
            price: service.startingPrice,
            isStartingFrom: true,
            offerUrl: `/pricing#${encodeURIComponent(service.slug)}`,
          }),
          name: service.title,
          itemOffered: {
            "@type": "Service",
            "@id": `${absoluteSeoUrl(`/services/${encodeURIComponent(service.slug)}`)}#service`,
            name: service.title,
            description: service.shortDescription,
            provider: { "@id": ORG_ID },
          },
        })),
      },
    ],
  };
}

export function buildFaqSchema(
  items: Array<{ question: string; answer: string }>,
  pagePath: string,
) {
  if (!items.length) return null;
  const url = absoluteSeoUrl(pagePath);
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBlogPostingSchema(params: {
  slug: string;
  headline: string;
  description: string;
  imagePath?: string | null;
  canonicalUrlOverride?: string | null;
  datePublished?: string | Date | null;
  dateModified?: string | Date | null;
  authorName?: string | null;
  authorPersonId?: string | null;
  authorUrl?: string | null;
  articleSection?: string | null;
  wordCount?: number | null;
  readingTimeMin?: number | null;
}) {
  const defaultUrl = absoluteSeoUrl(`/blog/${encodeURIComponent(params.slug)}`);
  const url = params.canonicalUrlOverride?.trim()
    ? params.canonicalUrlOverride.trim()
    : defaultUrl;
  const isoPublished =
    params.datePublished instanceof Date
      ? params.datePublished.toISOString()
      : params.datePublished || undefined;
  const isoModified =
    params.dateModified instanceof Date
      ? params.dateModified.toISOString()
      : params.dateModified || isoPublished;

  const authorNode = params.authorName?.trim()
    ? {
        "@type": "Person",
        ...(params.authorPersonId?.trim() ? { "@id": params.authorPersonId.trim() } : {}),
        name: params.authorName.trim(),
        ...(params.authorUrl?.trim() ? { url: absoluteSeoUrl(params.authorUrl.trim()) } : {}),
      }
    : { "@type": "Organization", "@id": ORG_ID, name: "WebSpark360" };

  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
    },
    url,
    headline: params.headline,
    description: params.description,
    image: absoluteSeoUrl(params.imagePath || "/opengraph-image"),
    inLanguage: "en-IN",
    ...(isoPublished ? { datePublished: isoPublished } : {}),
    ...(isoModified ? { dateModified: isoModified } : {}),
    ...(params.articleSection?.trim() ? { articleSection: params.articleSection.trim() } : {}),
    ...(params.wordCount && params.wordCount > 0 ? { wordCount: params.wordCount } : {}),
    ...(params.readingTimeMin && params.readingTimeMin > 0
      ? { timeRequired: `PT${params.readingTimeMin}M` }
      : {}),
    author: authorNode,
    publisher: { "@id": ORG_ID },
  };
}

export function buildBlogCollectionItemListSchema(
  articles: Array<{
    slug: string;
    title: string;
    description: string;
    imagePath?: string | null;
    datePublished?: string | Date | null;
  }>,
  listPath = "/blog",
) {
  const url = absoluteSeoUrl(listPath);
  return {
    "@type": "ItemList",
    "@id": `${url}#article-list`,
    name: "WebSpark360 Articles",
    numberOfItems: articles.length,
    itemListElement: articles.map((article, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "BlogPosting",
        headline: article.title,
        description: article.description,
        url: absoluteSeoUrl(`/blog/${encodeURIComponent(article.slug)}`),
        image: absoluteSeoUrl(article.imagePath || "/opengraph-image"),
        ...(article.datePublished
          ? {
              datePublished:
                article.datePublished instanceof Date
                  ? article.datePublished.toISOString()
                  : article.datePublished,
            }
          : {}),
      },
    })),
  };
}

export function buildCaseStudySchema(params: {
  slug: string;
  name: string;
  description: string;
  imagePath?: string | null;
  industry?: string | null;
  keywords?: string[];
  datePublished?: string | Date | null;
  dateModified?: string | Date | null;
  clientWebsite?: string | null;
}) {
  const url = absoluteSeoUrl(`/portfolio/${encodeURIComponent(params.slug)}`);
  const isoPublished =
    params.datePublished instanceof Date
      ? params.datePublished.toISOString()
      : params.datePublished || undefined;
  const isoModified =
    params.dateModified instanceof Date
      ? params.dateModified.toISOString()
      : params.dateModified || isoPublished;

  return {
    "@type": "CreativeWork",
    "@id": `${url}#case-study`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
    },
    url,
    name: params.name,
    headline: params.name,
    description: params.description,
    image: absoluteSeoUrl(params.imagePath || "/opengraph-image"),
    inLanguage: "en-IN",
    ...(params.industry?.trim() ? { genre: params.industry.trim() } : {}),
    ...(params.keywords && params.keywords.length > 0
      ? { keywords: params.keywords.join(", ") }
      : {}),
    ...(isoPublished ? { datePublished: isoPublished } : {}),
    ...(isoModified ? { dateModified: isoModified } : {}),
    ...(params.clientWebsite?.trim() ? { sameAs: params.clientWebsite.trim() } : {}),
    author: { "@id": ORG_ID },
    creator: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
}
