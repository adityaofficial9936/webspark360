import { z } from "zod";
import type { Role } from "@prisma/client";

const text = z.string().trim().min(1).max(200);
const long = z.string().trim().min(1).max(50000);
const optional = z
  .string()
  .trim()
  .max(5000)
  .transform((v) => v || null);
const slug = text.regex(
  /^[a-z0-9]+(-[a-z0-9]+)*$/,
  "Use lowercase words separated by hyphens",
);
const number = z
  .string()
  .regex(/^\d+$/, "Enter a whole number")
  .transform(Number)
  .pipe(z.int().min(0).max(999999999));
const flag = z.enum(["on", "off"]).transform((v) => v === "on");
const lines = z
  .string()
  .max(50000)
  .transform((s) =>
    s
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean),
  );
const picture = z
  .string()
  .max(2000)
  .refine(
    (s) =>
      /^\/(?!\/)/.test(s) ||
      z.url({ protocol: /^https$/ }).safeParse(s).success,
    "Use a local path or HTTPS link",
  );
const image = picture.or(z.literal("")).transform((v) => v || null);
const serviceId = z
  .string()
  .max(100)
  .transform((v) => v || null);
const seo = { seoTitle: optional, seoDescription: optional };
const common = { sortOrder: number, isActive: flag };
const name = text;
const price = number;
const title = text;

export const catalogSchemas = {
  service: z.object({
    title,
    slug,
    shortDescription: long,
    content: long,
    icon: optional,
    image,
    startingPrice: z
      .literal("")
      .transform(() => null)
      .or(price),
    ...seo,
    ...common,
  }),
  plan: z
    .object({
      name,
      slug,
      price,
      billingType: z.enum(["ONE_TIME", "MONTHLY"]),
      serviceId,
      bestFor: text,
      description: long,
      scope: long,
      deliveryMin: number,
      deliveryMax: number,
      deliveryOpenEnded: flag,
      supportDays: number,
      revisionRounds: number,
      mailboxes: number,
      features: lines,
      isStartingFrom: flag,
      isPopular: flag,
      ...common,
    })
    .refine((p) => p.deliveryMax >= p.deliveryMin, {
      path: ["deliveryMax"],
      message: "Maximum delivery must be at least the minimum",
    }),
  planFeatureRow: z.object({
    label: text,
    starter: text,
    professional: text,
    premium: text,
    elite: text,
    ...common,
  }),
  addOn: z.object({ name, price, unit: optional, ...common }),
  carePlan: z.object({
    name,
    price,
    supportMinutes: number,
    features: lines.pipe(z.array(text).min(1)),
    ...common,
  }),
  termsSection: z.object({
    title,
    number: number.pipe(z.number().positive()),
    clauses: lines.pipe(z.array(long).min(1)),
    ...common,
  }),
  infrastructureTerm: z.object({ text: long, ...common }),
  post: z.object({
    title,
    slug,
    excerpt: long,
    content: long,
    coverImage: image,
    ...seo,
    isPublished: flag,
    sortOrder: number,
  }),
  portfolioItem: z.object({
    title,
    slug,
    client: text,
    summary: long,
    results: optional,
    images: lines.pipe(z.array(picture)),
    serviceId,
    isFeatured: flag,
    ...common,
  }),
  testimonial: z.object({
    name,
    role: text,
    company: text,
    text: long,
    rating: number.pipe(z.number().min(1).max(5)),
    ...common,
  }),
};
export type Kind = keyof typeof catalogSchemas;
export const labels: Record<Kind, string> = {
  service: "Services",
  plan: "Plans",
  planFeatureRow: "Plan comparison",
  addOn: "Add-ons",
  carePlan: "Care plans",
  termsSection: "Terms",
  infrastructureTerm: "Infrastructure terms",
  post: "Blog",
  portfolioItem: "Portfolio",
  testimonial: "Testimonials",
};
export function editors(kind: Kind): Role[] {
  if (["post", "portfolioItem", "termsSection", "infrastructureTerm"].includes(kind))
    return ["ADMIN"];
  if (["service"].includes(kind))
    return ["ADMIN", "SALES", "DEVELOPER"];
  return ["ADMIN", "SALES"];
}
export const booleanFields = [
  "isActive",
  "isPopular",
  "isPublished",
  "isFeatured",
  "isStartingFrom",
  "deliveryOpenEnded",
];
export const numberFields = [
  "price",
  "startingPrice",
  "number",
  "sortOrder",
  "rating",
  "supportMinutes",
  "supportDays",
  "deliveryMin",
  "deliveryMax",
  "revisionRounds",
  "mailboxes",
];
export const areas = [
  "excerpt",
  "content",
  "shortDescription",
  "description",
  "scope",
  "summary",
  "results",
  "text",
  "seoDescription",
  "features",
  "clauses",
  "images",
];
export const fieldLabel = (field: string) =>
  (
    ({
      price: "Price (₹)",
      startingPrice: "Starting price (₹)",
      serviceId: "Service",
      billingType: "Billing type",
      features: "Features (one per line)",
      images: "Image URLs (one per line)",
      clauses: "Clauses (one per line)",
      deliveryOpenEnded: "Show + after maximum days",
      deliveryMin: "Minimum working days",
      deliveryMax: "Maximum working days",
      isStartingFrom: "Starting price",
      isPopular: "Most popular",
      isPublished: "Published",
      isFeatured: "Featured",
      isActive: "Active",
      number: "Section number",
      rating: "Rating (1–5)",
    }) as Record<string, string>
  )[field] ||
  field[0].toUpperCase() +
    field.slice(1).replace(/[A-Z]/g, (c) => " " + c.toLowerCase());
