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
const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[\d ()-]{7,24}$/, "Use a valid phone number with country code");
const whatsappDigitsSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d{7,14}$/, "Use digits including the country code");

export const settingsSchema = z
  .object({
    siteName: text,
    email: z.email(),
    supportEmail: z.email(),
    techEmail: z.email(),
    phone: phoneSchema,
    founderPhone: z.union([z.literal(""), phoneSchema]),
    whatsapp: z.union([z.literal(""), whatsappDigitsSchema]),
    founderWhatsapp: z.union([z.literal(""), whatsappDigitsSchema]),
    founderName: z.union([z.literal(""), text]),
    founderRole: z.union([z.literal(""), text]),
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
      "founderPhone",
      "founderWhatsapp",
      "founderName",
      "founderRole",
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
  phone: "Primary Business Phone",
  founderPhone: "Founder Direct Phone",
  whatsapp: "Business WhatsApp Number",
  founderWhatsapp: "Founder WhatsApp Number (Optional)",
  founderName: "Founder Name",
  founderRole: "Founder Designation",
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

export const settingHints: Record<string, string> = {
  phone: "Displayed across Navbar, CTAs, Support, Quotations, Invoices & Schema (+91 96548 20152).",
  whatsapp: "Digits with country code (e.g. 919654820152). Leave blank to disable until WhatsApp Business is activated.",
  founderPhone: "Secondary contact shown on About Founder profile, Contact page & Footer (+91 99367 06276).",
  founderWhatsapp: "Leave blank unless this personal number is explicitly confirmed on WhatsApp.",
};

export const settingPlaceholders: Record<string, string> = {
  phone: "+91 96548 20152",
  whatsapp: "919654820152 (or leave blank)",
  founderPhone: "+91 99367 06276",
  founderWhatsapp: "Leave blank to keep disabled",
  founderName: "Aditya Yadav",
  founderRole: "Founder & CEO",
};
