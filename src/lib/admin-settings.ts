import { z } from "zod";

const text = z.string().trim().min(1).max(180);
const social = z.union([
  z.literal(""),
  z.url({ protocol: /^https$/ }).max(500),
]);
const stat = z.string().regex(/^\d+\+?$/, "Enter a count with an optional +");
const percent = z
  .string()
  .regex(/^\d{1,2}$/)
  .transform(Number)
  .pipe(z.number().positive());
export const settingsSchema = z
  .object({
    siteName: text,
    email: z.email(),
    supportEmail: z.email(),
    techEmail: z.email(),
    phone: z.string().regex(/^\+?[\d ()-]{7,24}$/),
    whatsapp: z
      .string()
      .regex(/^[1-9]\d{7,14}$/, "Use digits including the country code"),
    address: text,
    projectsDelivered: stat,
    happyCustomers: stat,
    instagram: social,
    linkedin: social,
    facebook: social,
    quoteValidityDays: z.string().regex(/^[1-9]\d{0,2}$/),
    advance: percent,
    development: percent,
    launch: percent,
    taxEnabled: z.enum(["true", "false"]),
  })
  .refine((v) => v.advance + v.development + v.launch === 100, {
    path: ["paymentSplit"],
    message: "The three percentages must add up to 100.",
  });

export const settingGroups = [
  [
    "Business contacts",
    [
      "siteName",
      "email",
      "supportEmail",
      "techEmail",
      "phone",
      "whatsapp",
      "address",
    ],
  ],
  ["Public figures", ["projectsDelivered", "happyCustomers"]],
  ["Social profiles", ["instagram", "linkedin", "facebook"]],
  [
    "Quotation defaults",
    ["quoteValidityDays", "advance", "development", "launch"],
  ],
] as const;
export const settingLabels: Record<string, string> = {
  siteName: "Company name",
  email: "Enquiry email",
  supportEmail: "Support email",
  techEmail: "Technical email",
  phone: "Phone",
  whatsapp: "WhatsApp (country code and digits)",
  address: "City, state, country",
  projectsDelivered: "Projects delivered",
  happyCustomers: "Happy customers",
  instagram: "Instagram URL",
  linkedin: "LinkedIn URL",
  facebook: "Facebook URL",
  quoteValidityDays: "Validity in days",
  advance: "Advance (%)",
  development: "Development (%)",
  launch: "Before launch (%)",
  paymentSplit: "Payment split",
};
