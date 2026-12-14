import "dotenv/config";
import { PrismaClient, Role, BillingType } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL ?? "",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@webspark360.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@123456";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "WebSpark360 Admin",
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN,
      phone: "+91 98765 43210",
    },
  });

  const services = [
    {
      title: "Website Development",
      slug: "website-development",
      shortDescription: "High-converting, fast, SEO-ready websites built with Next.js and modern tech.",
      content: "We design and build custom websites, landing pages, and web applications tailored to your business goals.",
      icon: "Code2",
      startingPrice: 25000,
      sortOrder: 1,
    },
    {
      title: "Mobile App Development",
      slug: "mobile-app-development",
      shortDescription: "Cross-platform iOS and Android apps with smooth UX and reliable backends.",
      content: "From MVP to enterprise mobile apps, we build fast, scalable experiences for iOS and Android.",
      icon: "Smartphone",
      startingPrice: 60000,
      sortOrder: 2,
    },
    {
      title: "UI/UX Design",
      slug: "ui-ux-design",
      shortDescription: "User-centered interfaces, wireframes, and design systems that convert visitors.",
      content: "We craft intuitive user journeys, interactive prototypes, and modern design systems.",
      icon: "Palette",
      startingPrice: 15000,
      sortOrder: 3,
    },
    {
      title: "SEO & Growth",
      slug: "seo-and-growth",
      shortDescription: "Technical SEO, content strategy, and conversion optimization for organic growth.",
      content: "Drive qualified organic traffic with technical SEO audits, on-page optimization, and analytics.",
      icon: "TrendingUp",
      startingPrice: 12000,
      sortOrder: 4,
    },
    {
      title: "Cloud Services",
      slug: "cloud-services",
      shortDescription: "Scalable cloud architecture, CI/CD pipelines, and managed deployments.",
      content: "We set up, migrate, and optimize cloud infrastructure on AWS, Vercel, and PostgreSQL.",
      icon: "Cloud",
      startingPrice: 20000,
      sortOrder: 5,
    },
    {
      title: "AI & Automation",
      slug: "ai-and-automation",
      shortDescription: "Custom AI chatbots, workflow automation, and CRM integrations.",
      content: "Automate repetitive tasks and customer support with custom AI agents and integrations.",
      icon: "Bot",
      startingPrice: 30000,
      sortOrder: 6,
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
  }

  const existingPlans = await prisma.plan.count();
  if (existingPlans === 0) {
    await prisma.plan.createMany({
      data: [
        {
          name: "Starter",
          price: 25000,
          billingType: BillingType.ONE_TIME,
          description: "Ideal for startups and small businesses launching their online presence.",
          features: [
            "Up to 5 responsive pages",
            "Mobile-first design",
            "Contact & quote form",
            "Basic SEO setup",
            "1 month post-launch support",
          ],
          isPopular: false,
          isActive: true,
        },
        {
          name: "Growth",
          price: 55000,
          billingType: BillingType.ONE_TIME,
          description: "For growing businesses that need custom features, CMS, and lead automation.",
          features: [
            "Up to 15 pages + Blog/Portfolio",
            "Admin panel & database",
            "WhatsApp & email lead notifications",
            "Technical SEO & GA4 analytics",
            "3 months priority support",
          ],
          isPopular: true,
          isActive: true,
        },
        {
          name: "Enterprise",
          price: 45000,
          billingType: BillingType.MONTHLY,
          description: "Dedicated engineering, AI automation, and continuous product iteration.",
          features: [
            "Custom web/mobile app development",
            "AI chatbots & CRM integrations",
            "Dedicated cloud & DevOps support",
            "Weekly sprint deliveries",
            "24/7 SLA & priority support",
          ],
          isPopular: false,
          isActive: true,
        },
      ],
    });
  }

  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          name: "Aarav Mehta",
          role: "Founder",
          company: "FinEdge India",
          text: "WebSpark360 delivered our web platform ahead of schedule. Our inbound leads doubled within the first month.",
          rating: 5,
          isActive: true,
        },
        {
          name: "Priya Nair",
          role: "Head of Operations",
          company: "ScaleCart",
          text: "Their AI automation and Shopify integration saved our support team over 20 hours every week.",
          rating: 5,
          isActive: true,
        },
        {
          name: "Rohan Kapoor",
          role: "CTO",
          company: "CloudPulse",
          text: "Clean code, transparent communication, and a rock-solid client portal. Highly recommended.",
          rating: 5,
          isActive: true,
        },
      ],
    });
  }

  const defaultSettings = [
    { key: "siteName", value: "WebSpark360" },
    { key: "email", value: "hello@webspark360.com" },
    { key: "phone", value: "+91 98765 43210" },
    { key: "whatsapp", value: "919876543210" },
    { key: "address", value: "India & Global Remote" },
  ];

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
