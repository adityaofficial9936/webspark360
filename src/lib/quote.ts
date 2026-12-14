import { z } from "zod";

export const budgets = [
  "Under ₹10,000",
  "₹10,000 – ₹25,000",
  "₹25,000 – ₹50,000",
  "₹50,000 – ₹1,00,000",
  "Above ₹1,00,000",
  "Not sure yet",
] as const;
export const campaignKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
] as const;
const line = z
  .string()
  .trim()
  .max(120)
  .regex(/^[^\r\n]*$/, "Enter a single line");
export const quoteSchema = z.object({
  name: line.min(2, "Enter your full name"),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email("Enter a valid email address"))
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .max(24)
    .refine(
      (v) =>
        !v ||
        (/^\+?[\d ()-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g, ""))),
      "Enter a valid phone number",
    )
    .optional(),
  company: line.optional(),
  businessType: line.optional(),
  serviceInterest: line.optional(),
  planSlug: line.optional(),
  budget: z.union([z.enum(budgets), z.literal("")]).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please describe your project in at least 10 characters")
    .max(4000),
  website: z.string().max(500).optional(),
});
export const attribution = z.object({
  landing: z
    .string()
    .max(250)
    .regex(/^\/[a-zA-Z0-9_/%.-]*$/)
    .optional(),
  ...Object.fromEntries(campaignKeys.map((key) => [key, line.optional()])),
});
export type QuoteValues = z.infer<typeof quoteSchema>;
