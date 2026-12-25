import servicePrices from "../src/config/service-prices.json" with { type: "json" };
import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { z } from "zod";
import bcrypt from "bcryptjs";

const rawDbUrl = process.env.DATABASE_URL ?? "";
const connectionString = rawDbUrl.includes("uselibpqcompat=")
  ? rawDbUrl
  : rawDbUrl.replace(/([?&]sslmode=)(prefer|require|verify-ca)\b/i, "$1verify-full");

const adapter = new PrismaPg(
  {
    connectionString,
  },
  { schema: process.env.DATABASE_SCHEMA || "public" },
);
const prisma = new PrismaClient({ adapter });

const legacyPlans = [
  {
    name: "Starter",
    price: 25000,
    description:
      "Ideal for startups and small businesses launching their online presence.",
  },
  {
    name: "Growth",
    price: 55000,
    description:
      "For growing businesses that need custom features, CMS, and lead automation.",
  },
  {
    name: "Enterprise",
    price: 45000,
    description:
      "Dedicated engineering, AI automation, and continuous product iteration.",
  },
];

const demoReviews = [
  {
    name: "Aarav Mehta",
    text: "WebSpark360 delivered our web platform ahead of schedule. Our inbound leads doubled within the first month.",
  },
  {
    name: "Priya Nair",
    text: "Their AI automation and Shopify integration saved our support team over 20 hours every week.",
  },
  {
    name: "Rohan Kapoor",
    text: "Clean code, transparent communication, and a rock-solid client portal. Highly recommended.",
  },
];

const services = [
  {
    title: "Website Development",
    slug: "website-development",
    shortDescription:
      "High-converting, fast, SEO-ready websites built with Next.js and modern tech.",
    content:
      "We design and build custom websites, landing pages, and web applications tailored to your business goals.",
    icon: "Code2",
  },
  {
    title: "UI/UX Design",
    slug: "ui-ux-design",
    shortDescription:
      "User-centered interfaces, wireframes, and design systems that convert visitors.",
    content:
      "We craft intuitive user journeys, interactive prototypes, and modern design systems.",
    icon: "Palette",
  },
  {
    title: "SEO & Growth",
    slug: "seo-and-growth",
    shortDescription:
      "Technical SEO, content strategy, and conversion optimization for organic growth.",
    content:
      "Drive qualified organic traffic with technical SEO audits, on-page optimization, and analytics.",
    icon: "TrendingUp",
  },
  {
    title: "Mobile App Development",
    slug: "mobile-app-development",
    shortDescription:
      "Cross-platform iOS and Android apps with smooth UX and reliable backends.",
    content:
      "From MVP to enterprise mobile apps, we build fast, scalable experiences for iOS and Android.",
    icon: "Smartphone",
  },
  {
    title: "Cloud Services",
    slug: "cloud-services",
    shortDescription:
      "Scalable cloud architecture, CI/CD pipelines, and managed deployments.",
    content:
      "We set up, migrate, and optimize cloud infrastructure on AWS, Vercel, and PostgreSQL.",
    icon: "Cloud",
  },
  {
    title: "AI & Automation",
    slug: "ai-and-automation",
    shortDescription:
      "Custom AI chatbots, workflow automation, and CRM integrations.",
    content:
      "Automate repetitive tasks and customer support with custom AI agents and integrations.",
    icon: "Bot",
  },
  {
    title: "Shopify & E-commerce",
    slug: "shopify-and-e-commerce",
    shortDescription:
      "Launch an online shop with product listings, checkout and order management.",
    content:
      "Launch an online shop with product listings, checkout and order management.",
    icon: "ShoppingCart",
  },
  {
    title: "CRM Solutions",
    slug: "crm-solutions",
    shortDescription:
      "Manage leads, assignments and customer follow-ups in one place.",
    content: "Manage leads, assignments and customer follow-ups in one place.",
    icon: "Users",
  },
  {
    title: "Chatbots",
    slug: "chatbots",
    shortDescription:
      "Answer common questions and route enquiries to your team.",
    content: "Answer common questions and route enquiries to your team.",
    icon: "MessagesSquare",
  },
  {
    title: "Custom Software",
    slug: "custom-software",
    shortDescription:
      "Build software around your business workflows and reporting needs.",
    content:
      "Build software around your business workflows and reporting needs.",
    icon: "Code2",
  },
];

const included = [
  "responsive design",
  "enquiry form",
  "WhatsApp and call links",
  "basic SEO",
  "SSL configuration",
  "initial Hostinger deployment",
  "quality checks",
  "source code handover after full payment",
];

const plans = [
  {
    name: "Starter",
    slug: "starter",
    price: 7999,
    bestFor: "single-page websites",
    scope: "1 page, up to 7 sections. Mailbox setup is an add-on",
    deliveryMin: 5,
    deliveryMax: 7,
    deliveryOpenEnded: false,
    supportDays: 30,
    revisionRounds: 2,
    mailboxes: 0,
    isPopular: false,
    isStartingFrom: false,
  },
  {
    name: "Professional",
    slug: "professional",
    price: 13999,
    bestFor: "business websites",
    scope:
      "Up to 5 pages, customized UI/UX, detailed product and service showcase, image gallery, enquiry form, technical SEO, Google Analytics and Search Console setup, speed optimization, 1 business mailbox",
    deliveryMin: 15,
    deliveryMax: 20,
    deliveryOpenEnded: false,
    supportDays: 30,
    revisionRounds: 3,
    mailboxes: 1,
    isPopular: true,
    isStartingFrom: false,
  },
  {
    name: "Premium",
    slug: "premium",
    price: 22999,
    bestFor: "dynamic websites and CMS",
    scope:
      "Up to 10 pages, everything in Professional plus database, basic admin dashboard, CMS for products, services and blog, enquiry dashboard, email notifications, admin training, up to 3 mailboxes",
    deliveryMin: 15,
    deliveryMax: 25,
    deliveryOpenEnded: false,
    supportDays: 60,
    revisionRounds: 3,
    mailboxes: 3,
    isPopular: false,
    isStartingFrom: true,
  },
  {
    name: "Elite",
    slug: "elite",
    price: 34999,
    bestFor: "custom applications and CRM",
    scope:
      "Everything in Premium plus agreed CRM modules, role-based login, salesperson accounts, lead assignment and reporting, payment integration, custom workflows, up to 5 mailboxes. Advanced integrations are scope-based",
    deliveryMin: 25,
    deliveryMax: 45,
    deliveryOpenEnded: true,
    supportDays: 90,
    revisionRounds: 4,
    mailboxes: 5,
    isPopular: false,
    isStartingFrom: true,
  },
];

const comparison = [
  ["Pages", "1", "Up to 5", "Up to 10", "Custom"],
  ["Design", "Standard", "Custom", "Premium", "Advanced"],
  [
    "Responsive and enquiry form",
    "Included",
    "Included",
    "Included",
    "Included",
  ],
  ["Product showcase", "Basic", "Detailed", "Dynamic", "Custom"],
  ["SEO setup", "Basic", "Technical", "Technical", "Advanced"],
  ["Analytics and Search Console", "-", "Included", "Included", "Included"],
  ["Business mailbox setup", "Add-on", "1", "Up to 3", "Up to 5"],
  ["Database and CMS", "-", "-", "Included", "Included"],
  ["Admin dashboard", "-", "-", "Basic", "Custom"],
  ["Lead management", "-", "Email", "Dashboard", "CRM"],
  ["User roles and sales accounts", "-", "-", "Add-on", "Included"],
  [
    "Payment integration",
    "-",
    "Add-on",
    "Add-on",
    "Included (subject to agreed scope; paid subscriptions and transaction fees excluded)",
  ],
  ["AI and automation", "Add-on", "Add-on", "Add-on", "Scope-based"],
  ["Deployment and SSL", "Included", "Included", "Included", "Included"],
  ["Source code handover", "Included", "Included", "Included", "Included"],
  ["Revision rounds", "2", "3", "3", "4"],
  ["Bug-fix support", "30", "30", "60", "90 days"],
];

const addOns = [
  {
    id: "additional-section",
    name: "Additional section",
    price: 499,
    unit: null,
  },
  {
    id: "additional-static-page",
    name: "Additional static page",
    price: 999,
    unit: null,
  },
  {
    id: "additional-dynamic-page",
    name: "Additional dynamic page",
    price: 1999,
    unit: null,
  },
  {
    id: "extra-revision-round",
    name: "Extra revision round",
    price: 999,
    unit: null,
  },
  { id: "page-redesign", name: "Page redesign", price: 2499, unit: null },
  { id: "content-writing", name: "Content writing", price: 699, unit: "page" },
  { id: "logo-design", name: "Logo design", price: 1499, unit: null },
  {
    id: "product-catalogue",
    name: "Product catalogue",
    price: 2999,
    unit: null,
  },
  { id: "pdf-download", name: "PDF download", price: 999, unit: null },
  { id: "blog-integration", name: "Blog integration", price: 3499, unit: null },
  { id: "cms-integration", name: "CMS integration", price: 5999, unit: null },
  {
    id: "basic-admin-dashboard",
    name: "Basic admin dashboard",
    price: 6999,
    unit: null,
  },
  { id: "lead-management", name: "Lead management", price: 5999, unit: null },
  { id: "crm-development", name: "CRM development", price: 24999, unit: null },
  { id: "payment-gateway", name: "Payment gateway", price: 3999, unit: null },
  {
    id: "appointment-booking",
    name: "Appointment booking",
    price: 4999,
    unit: null,
  },
  { id: "ai-chatbot", name: "AI chatbot", price: 5999, unit: null },
  {
    id: "business-automation",
    name: "Business automation",
    price: 7999,
    unit: null,
  },
];

const care = [
  {
    id: "essential-care",
    name: "Essential Care",
    price: 599,
    features: ["health check", "minor fixes", "1 content update"],
    supportMinutes: 30,
  },
  {
    id: "business-care",
    name: "Business Care",
    price: 1499,
    features: ["backups", "security updates", "3 minor updates"],
    supportMinutes: 120,
  },
  {
    id: "priority-care",
    name: "Priority Care",
    price: 2999,
    features: ["priority support", "monitoring", "minor UI updates"],
    supportMinutes: 300,
  },
];

const infrastructure = [
  "Domain and hosting are provider costs, renewals paid by the client.",
  "Initial DNS, SSL and deployment are included in all plans.",
  "Zoho Mail subscription is a provider cost, mailbox setup per plan.",
  "Additional mailbox configuration ₹499 per account.",
  "Annual renewal management ₹499 per year.",
];

const terms = [
  {
    title: "Scope and Delivery",
    clauses: [
      "Scope limited to the approved quotation.",
      "Delivery starts after advance payment and receipt of content, assets and access.",
      "Delayed feedback may extend delivery.",
      "Extra features need a revised quotation.",
    ],
  },
  {
    title: "Payment Terms",
    clauses: [
      "40% advance, 30% on completion of development, 30% before launch.",
      "Third-party expenses paid by the client before purchase.",
    ],
  },
  {
    title: "Hosting and Domain",
    clauses: [
      "Domain and hosting are provider costs, renewals paid by the client.",
      "Initial DNS, SSL and deployment are included in all plans.",
    ],
  },
  {
    title: "Exclusions",
    clauses: [
      "Paid plugins, SMS, WhatsApp and email API services, stock assets, content writing, logo design and anything not listed.",
      "Ongoing maintenance and campaigns quoted separately.",
    ],
  },
  {
    title: "Revisions, Quality, SEO and Support",
    clauses: [
      "One revision round means one consolidated feedback submission.",
      "Bug-fix period as per plan.",
      "Rankings and traffic are not guaranteed.",
    ],
  },
  {
    title: "Ownership and Compliance",
    clauses: [
      "Source code handed over after full payment.",
      "Client is responsible for the accuracy of published claims, specifications and licences.",
      "Client data kept confidential.",
      "Portfolio use only with permission.",
    ],
  },
  {
    title: "Cancellation and Validity",
    clauses: [
      "Completed work and committed expenses are deducted from refunds.",
      "Quotations are valid for 15 days.",
    ],
  },
];

const settings = {
  heroSubtitle:
    "This is the best time to move your traditional business into the digital world. We help you go from walk-ins and word of mouth to a business that is visible, trusted and growing online.",
  ctaTitle: "Ready to get started?",
  ctaDescription:
    "Select your preferred package and share your requirements. WebSpark360 will prepare a personalized quotation with deliverables, infrastructure costs and delivery milestones.",
  trustMessage: "End-to-end: design, development, hosting and support.",
  about:
    "We help businesses turn everyday tasks into online experiences. A shop can take orders after closing time. A service team can track enquiries from first contact to delivery.",
  process:
    '[["Discover", "Tell us who you serve and what visitors should do on your site."], ["Design", "Review the page structure and a visual direction before we start development."], ["Build", "We build the pages, connect your tools and test the experience on phones and desktops."], ["Launch and support", "We connect your domain, check the live site and hand over the project with support."]]',
  websiteProblem:
    "A referral can still turn into a missed enquiry. When someone searches for your business on a phone, they need to see what you offer, what it costs and how to reach you.",
  websiteSolution:
    "We map the questions your customers ask to pages they can navigate. We put the contact form, call link or checkout where a visitor is ready to act. You review the design before we build and test it.",
  websiteTech:
    "We use Next.js, TypeScript and Tailwind CSS for responsive sites. For projects that need a dashboard or editable catalogue, we can add PostgreSQL and Prisma. We confirm the stack and hosting requirements in your quotation.",
  websiteFAQ:
    '[{"question": "What do I need to supply?", "answer": "Send your logo, service details, photos you have permission to use and any existing domain or hosting information. We agree on missing content before work begins."}, {"question": "Can I update my website myself?", "answer": "Choose a package with a CMS if you need to edit products, services or articles. We agree on the editable sections and provide training at handover."}, {"question": "When does delivery start?", "answer": "The delivery window starts once we receive the advance, content, assets and required access. Late feedback can move the launch date."}, {"question": "Who owns the finished website?", "answer": "We hand over the source code after full payment. Third-party tools and assets retain their own licence terms."}]',
  privacyCopy:
    "When you request a quote, we collect the contact details and project information you provide to respond and prepare your estimate. Please keep passwords and sensitive information out of enquiry forms.\n\nWe use hosting and email providers to operate the site and deliver messages. If analytics is enabled, we measure page visits and form submissions.\n\nContact us to ask what information we hold about you, request a correction or ask us to remove your details.",
  refundCopy:
    "To cancel a project, email us with your project name and quotation reference. We will review the work completed and any costs already committed, then share the calculation of any remaining refund with you.",

  siteName: "WebSpark360",
  tagline: "We don't just build websites. We build businesses.",
  address: "Noida, Uttar Pradesh, India",
  phone: "+91 96548 20152",
  whatsapp: "919654820152",
  founderName: "Aditya Yadav",
  founderRole: "Founder & CEO",
  founderPhone: "+91 99367 06276",
  founderWhatsapp: "",
  email: "hello@webspark360.com",
  supportEmail: "support@webspark360.com",
  techEmail: "tech@webspark360.com",
  primaryDomain: "webspark360.com",
  redirectDomains: JSON.stringify(["webspark360.in", "webspark360.online"]),
  projectsDelivered: "50+",
  happyCustomers: "30+",
  quoteValidityDays: "15",
  paymentSplit: JSON.stringify([40, 30, 30]),
  taxEnabled: "false",
  instagram: "",
  linkedin: "",
  facebook: "",
};

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  await prisma.$transaction(
    async (db) => {
      const admin = await db.user.findFirst({
        where: { role: Role.ADMIN },
        select: { id: true },
      });
      if (!admin) {
        const credentials = z
          .object({
            SEED_ADMIN_EMAIL: z.email().toLowerCase(),
            SEED_ADMIN_PASSWORD: z
              .string()
              .min(12)
              .refine((value) => Buffer.byteLength(value) <= 72),
          })
          .safeParse(process.env);
        if (!credentials.success) {
          throw new Error(
            "Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (12+ characters, max 72 bytes) before initial setup.",
          );
        }
        await db.user.create({
          data: {
            name: "WebSpark360 Admin",
            role: Role.ADMIN,
            email: credentials.data.SEED_ADMIN_EMAIL,
            passwordHash: await bcrypt.hash(
              credentials.data.SEED_ADMIN_PASSWORD,
              12,
            ),
          },
        });
      }

      // Run the legacy conversion once, preserving subsequent editorial changes.
      if (
        !(await db.setting.findUnique({ where: { key: "catalogSeedVersion" } }))
      ) {
        await db.plan.updateMany({
          where: { slug: { startsWith: "legacy-" }, OR: legacyPlans },
          data: { isActive: false },
        });
        await db.testimonial.updateMany({
          where: { OR: demoReviews },
          data: { isActive: false },
        });
        for (const [key, value] of Object.entries({
          phone: "+91 98765 43210",
          whatsapp: "919876543210",
          address: "India & Global Remote",
        })) {
          await db.setting.updateMany({
            where: { key, value },
            data: { value: settings[key as keyof typeof settings] },
          });
        }
        for (const [i, service] of services.entries()) {
          await db.service.updateMany({
            where: {
              slug: service.slug,
              shortDescription: service.shortDescription,
            },
            data: { sortOrder: i + 1 },
          });
        }
        await db.service.updateMany({
          where: { slug: "website-development", startingPrice: 25000 },
          data: { startingPrice: plans[0].price },
        });
        await db.setting.create({
          data: { key: "catalogSeedVersion", value: "1" },
        });
      }

      await db.service.createMany({
        skipDuplicates: true,
        data: services.map((service, i) => ({
          ...service,
          sortOrder: i + 1,
          startingPrice: i === 0 ? plans[0].price :
            servicePrices[service.title as keyof typeof servicePrices] ?? null,
        })),
      });
      const website = await db.service.findUniqueOrThrow({
        where: { slug: "website-development" },
      });
      await db.plan.createMany({
        skipDuplicates: true,
        data: plans.map((plan, i) => ({
          ...plan,
          serviceId: website.id,
          sortOrder: i + 1,
          description: "Best for " + plan.bestFor + ".",
          features: [plan.scope, ...included],
        })),
      });
      await db.planFeatureRow.createMany({
        skipDuplicates: true,
        data: comparison.map(
          ([label, starter, professional, premium, elite], i) => ({
            id: "comparison-" + (i + 1),
            sortOrder: i + 1,
            label,
            starter,
            professional,
            premium,
            elite,
          }),
        ),
      });
      await db.addOn.createMany({
        skipDuplicates: true,
        data: addOns.map((item, i) => ({
          ...item,
          sortOrder: i + 1,
        })),
      });
      await db.carePlan.createMany({
        skipDuplicates: true,
        data: care.map((item, i) => ({
          ...item,
          sortOrder: i + 1,
        })),
      });
      await db.infrastructureTerm.createMany({
        skipDuplicates: true,
        data: infrastructure.map((text, i) => ({
          id: "infrastructure-" + (i + 1),
          text,
          sortOrder: i + 1,
        })),
      });
      await db.termsSection.createMany({
        skipDuplicates: true,
        data: terms.map((item, i) => ({
          ...item,
          number: i + 1,
          sortOrder: i + 1,
        })),
      });
      await db.setting.createMany({
        skipDuplicates: true,
        data: Object.entries(settings).map(([key, value]) => ({ key, value })),
      });
    },
    { maxWait: 30000, timeout: 120000 },
  );
  console.log("Catalog seed committed.");
}

main()
  .catch((error) => {
    console.error(error.code || error.message, error.meta?.error ?? "");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
