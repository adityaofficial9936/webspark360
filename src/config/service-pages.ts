import type { FAQItem } from "@/components/sections/FAQ";

export interface ServiceProblemPair {
  problem: string;
  solution: string;
}

export interface ServiceProcessStep {
  title: string;
  description: string;
}

export interface ServiceRelatedRef {
  slug: string;
  reason: string;
}

export interface ServicePageContent {
  slug: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  eyebrow: string;
  heroLead: string;
  introHeading: string;
  introParagraphs: string[];
  projectTypesHeading: string;
  projectTypes: Array<{ title: string; summary: string }>;
  problemsHeading: string;
  problems: ServiceProblemPair[];
  whyChoose: Array<{ title: string; detail: string }>;
  processHeading: string;
  processSteps: ServiceProcessStep[];
  stackNote: string;
  supportedTechnologies: string[];
  demonstratedExperience: string[];
  securityNote: string;
  pricingScopeNote: string;
  verifiedProjectIds: string[];
  faqs: FAQItem[];
  relatedServices: [ServiceRelatedRef, ServiceRelatedRef, ServiceRelatedRef];
}

export const SERVICE_PAGE_CONTENT: Record<string, ServicePageContent> = {
  "website-development": {
    slug: "website-development",
    seoTitle: "Website Development Company in Noida, India",
    seoDescription:
      "Fast, mobile-responsive, SEO-ready business websites built with Next.js and TypeScript in Noida, India. Packages starting from ₹7,999 with source code handover.",
    h1: "Website Development Built for Business Growth & Leads",
    eyebrow: "WEBSPARK360 · WEBSITE DEVELOPMENT",
    heroLead:
      "Fast, mobile-first business websites engineered in Noida, India—built to present your offer clearly, rank cleanly in search, and convert visitors into phone calls, WhatsApp chats, and qualified quote requests.",
    introHeading: "Websites designed around buyer clarity and conversions",
    introParagraphs: [
      "Whether you run a growing local enterprise in Delhi NCR or serve B2B clients across India, your website is often the first commercial evaluation a buyer makes. Template builders frequently ship bloated scripts, unclear calls to action, and generic layouts that fail on mobile networks.",
      "WebSpark360 builds custom corporate websites, service portals, and dynamic CMS platforms using clean modern engineering—prioritizing readable structure, technical SEO readiness, clear pricing or capability pages, and direct enquiry capture.",
    ],
    projectTypesHeading: "Types of websites we build",
    projectTypes: [
      {
        title: "Single-Page Business Landing Sites",
        summary: "Focused digital presence for new businesses needing rapid credibility, WhatsApp lead links, and structured enquiry capture.",
      },
      {
        title: "Multi-Page Corporate & B2B Websites",
        summary: "Dedicated service, industry, and project showcase pages built to capture commercial search traffic across India.",
      },
      {
        title: "Dynamic CMS-Powered Platforms",
        summary: "Database-backed websites with an admin dashboard so your team can manage services, pricing, blog articles, and portfolio updates.",
      },
      {
        title: "Custom Portal & CRM-Connected Builds",
        summary: "Full web applications combining public SEO landing pages with role-based client portals, quoting workflows, and CRM tracking.",
      },
    ],
    problemsHeading: "Business problems we solve",
    problems: [
      {
        problem: "Referrals visit your site on a phone and leave without contacting you.",
        solution:
          "We structure clear mobile navigation, above-the-fold value messaging, click-to-call buttons, and pre-filled WhatsApp or quotation flows.",
      },
      {
        problem: "Slow shared hosting and heavy templates hurt speed and Google indexing.",
        solution:
          "We build on modern server-rendered Next.js architecture with optimized WebP imagery, semantic headings, clean URLs, and XML sitemaps.",
      },
      {
        problem: "Agencies lock you out of your domain, hosting, or source code.",
        solution:
          "Domains and hosting stay registered in your own accounts, and complete source code is handed over after final milestone payment.",
      },
    ],
    whyChoose: [
      {
        title: "Structured 40/30/30 milestones",
        detail: "Pay 40% advance, 30% upon development review, and 30% prior to final launch.",
      },
      {
        title: "Clear deliverables before coding",
        detail: "Every page count, revision round, mailbox setup, and delivery range is agreed upfront.",
      },
      {
        title: "Post-launch bug-fix support",
        detail: "Website packages include 30 to 90 days of bug-fix coverage based on selected tier, plus optional monthly care plans.",
      },
      {
        title: "Production SEO & analytics setup",
        detail: "Technical SEO, sitemap submission readiness, GA4 consent-aware integration, and Search Console verification support.",
      },
    ],
    processHeading: "Website development process",
    processSteps: [
      { title: "Discovery & Scope", description: "Align on business goals, target buyers, required pages, and agreed quotation scope." },
      { title: "Architecture & Wireframes", description: "Map navigation hierarchy, conversion paths, and mobile-first content blocks." },
      { title: "UI Review", description: "Approve layout, branding, typography, and visual styling before full engineering starts." },
      { title: "Engineering & CMS", description: "Build responsive pages, forms, database schemas, and admin controls where scoped." },
      { title: "QA & SEO Checks", description: "Verify mobile breakpoints, metadata, canonicals, schema, forms, and page performance." },
      { title: "Launch & Handover", description: "Configure DNS, SSL, production deployment, analytics, and complete source code handover." },
    ],
    stackNote:
      "Our shipped client sites and WebSpark360's own platform run on Next.js, React, TypeScript, Tailwind CSS, and PostgreSQL with Prisma. When required by a quotation, we also work across additional frontend or backend frameworks from our core engineering stack.",
    supportedTechnologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Prisma", "Node.js", "REST APIs"],
    demonstratedExperience: [
      "Server-rendered business websites, custom dashboards, and quotation/payment portals on Next.js & PostgreSQL",
      "Technical SEO implementation including canonical URLs, JSON-LD structured data, WebP optimization, and IndexNow",
    ],
    securityNote:
      "Every website is configured with HTTPS/SSL, server-side input validation, rate-limited form submissions, and role-based access control on any admin or portal module.",
    pricingScopeNote:
      "Standard website packages start at ₹7,999 (Starter) and scale across Professional (₹13,999), Premium (₹22,999+), and Elite (₹34,999+) depending on page count, CMS needs, custom modules, and integrations. Domain registration, hosting subscriptions, and paid third-party mailboxes are billed directly by the provider.",
    verifiedProjectIds: ["rrr-engineering", "montoya-tennis", "fitness-factory"],
    faqs: [
      {
        question: "What is included in a typical website package starting price?",
        answer:
          "Starter packages (from ₹7,999) cover a single-page responsive website with enquiry forms, WhatsApp/call links, SSL configuration, and foundational SEO. Larger multi-page, CMS, or CRM builds are quoted transparently based on page count and modules.",
      },
      {
        question: "Are domain name and hosting included in the development fee?",
        answer:
          "No. Domains, hosting subscriptions, and paid email mailboxes are billed directly by the provider in your own account so you keep full ownership and renewal control.",
      },
      {
        question: "How does WebSpark360 handle website security and page speed?",
        answer:
          "We deploy over HTTPS/SSL, validate all form inputs server-side, serve compressed WebP imagery, and avoid heavy unnecessary third-party scripts to protect Core Web Vitals.",
      },
    ],
    relatedServices: [
      { slug: "ui-ux-design", reason: "Start with wireframes and custom conversion UI before development." },
      { slug: "seo-growth", reason: "Strengthen search visibility, keyword structure, and analytics measurement." },
      { slug: "cloud-services", reason: "Keep DNS, SSL certificates, CI/CD, and cloud hosting properly managed." },
    ],
  },

  "mobile-app-development": {
    slug: "mobile-app-development",
    seoTitle: "Mobile App & Cross-Platform MVP Development Services India",
    seoDescription:
      "Cross-platform Android and iOS mobile app development services in India by WebSpark360. UI prototypes, backend APIs, and release support starting from ₹10,000.",
    h1: "Mobile App Development for iOS & Android",
    eyebrow: "WEBSPARK360 · MOBILE APPS",
    heroLead:
      "Practical Android and iOS applications designed for customer engagement, bookings, loyalty, and field operations—backed by clean REST APIs and scalable databases.",
    introHeading: "Mobile products built from prototype to store release",
    introParagraphs: [
      "Building a mobile app requires aligning mobile UI clarity with reliable backend synchronization, push notifications, and secure user authentication. Rushing directly into coding without mapping offline states, role permissions, and store policies often leads to expensive rework.",
      "WebSpark360 partners with startups and Indian businesses to design clickable user flows, engineer cross-platform Android and iOS builds, connect dedicated API backends, and support App Store / Play Store submission readiness.",
    ],
    projectTypesHeading: "Mobile app solutions we scope and build",
    projectTypes: [
      {
        title: "Startup MVP Applications",
        summary: "Focused v1 iOS and Android apps built cleanly to validate product-market fit without over-engineering.",
      },
      {
        title: "Customer Booking & Service Apps",
        summary: "Mobile appointment scheduling, order updates, digital passes, and profile management synced with web dashboards.",
      },
      {
        title: "Internal Team & Field Sales Apps",
        summary: "Mobile tools for ground sales executives, attendance tracking, lead capture, and instant reporting.",
      },
      {
        title: "API-Backed Companion Apps",
        summary: "Mobile storefronts or client portals connected to your existing web database and notification pipelines.",
      },
    ],
    problemsHeading: "Common mobile project hurdles we solve",
    problems: [
      {
        problem: "Separate native Android and iOS codebases double development and maintenance budgets.",
        solution:
          "We design unified cross-platform builds so core screens, business logic, and bug fixes move forward together cleanly.",
      },
      {
        problem: "Apps launch without reliable admin dashboards or push notification APIs.",
        solution:
          "Every app quote scopes the companion backend, database schema, authentication tokens, and admin controls from day one.",
      },
      {
        problem: "Unclear Play Store / Apple App Store approval delays delay launch.",
        solution:
          "We guide account verification, privacy disclosures, screenshots, and release builds before store submission.",
      },
    ],
    whyChoose: [
      {
        title: "Prototype before development",
        detail: "Screen layouts and user flows are reviewed first so there are no surprises during engineering.",
      },
      {
        title: "Unified backend & web sync",
        detail: "We build mobile apps alongside PostgreSQL/Node.js APIs and web admin dashboards under one team.",
      },
      {
        title: "Transparent milestone billing",
        detail: "Structured 40/30/30 milestone progress aligned to UX sign-off, build completion, and release preparation.",
      },
      {
        title: "Full code repository handover",
        detail: "Complete source code, API documentation, and repository access transferred upon final payment.",
      },
    ],
    processHeading: "Mobile app development lifecycle",
    processSteps: [
      { title: "Requirements & User Flows", description: "Define user roles, core screens, offline requirements, and third-party APIs." },
      { title: "UI/UX Wireframes", description: "Create mobile screen layouts and interactive flows tuned for thumb navigation." },
      { title: "Backend & API Design", description: "Architect database models, token authentication, and scalable REST endpoints." },
      { title: "Cross-Platform Engineering", description: "Build iOS and Android interfaces, state management, and push notifications." },
      { title: "Device QA Testing", description: "Verify layouts, network recovery, form validation, and error handling across devices." },
      { title: "Store Release Prep", description: "Prepare release bundles, privacy details, and post-launch maintenance plans." },
    ],
    stackNote:
      "WebSpark360's shipped portfolio demonstrates mobile-first responsive web applications, booking flows, and Node.js / PostgreSQL backends. Dedicated cross-platform (Flutter / React Native) or native Android/iOS mobile app builds are offered selectively after discovery and technical scope confirmation in your formal quotation.",
    supportedTechnologies: [
      "React Native (Per Scope)",
      "Flutter (Per Scope)",
      "Swift / Kotlin (Per Scope)",
      "Mobile-First Web / PWA",
      "Node.js & REST APIs",
      "PostgreSQL",
    ],
    demonstratedExperience: [
      "Responsive mobile-first web booking, member registration, and real-time admin/sales portals showcased on /work and our internal CRM suite",
      "Production REST API backends, role-based authentication, and PostgreSQL databases engineered on WebSpark360",
    ],
    securityNote:
      "Mobile backends implement hashed authentication, scoped API authorization checks, encrypted HTTPS communication, and strict server-side payload validation.",
    pricingScopeNote:
      "Mobile app engagements start from ₹10,000 for scoped prototypes or lightweight utility workflows, while full iOS/Android MVP builds with backend APIs, payments, and dashboards are quoted based on screen count and integrations. Google Play and Apple Developer account fees are paid directly by the client.",
    verifiedProjectIds: [],
    faqs: [
      {
        question: "Do you build for both Android and iOS?",
        answer:
          "Cross-platform (Flutter or React Native) and mobile-first web options for Android and iOS are evaluated during discovery and confirmed in your formal quotation based on feature scope, store publishing requirements, and budget.",
      },
      {
        question: "Are Google Play Store and Apple App Store developer fees included?",
        answer:
          "No. Apple Developer ($99/year) and Google Play Console ($25 one-time) accounts must be registered directly in your business's name so your company owns the app listing.",
      },
      {
        question: "Can the mobile app share data with our website or admin dashboard?",
        answer:
          "Yes. We can connect your website, web admin panel, and mobile app to the same PostgreSQL database and backend APIs.",
      },
      {
        question: "What determines the final cost above the ₹10,000 starting price?",
        answer:
          "Total pricing depends on total unique screens, user roles, custom backend APIs, payment gateways, real-time notifications, and third-party hardware or map integrations.",
      },
      {
        question: "Do we receive the full source code after launch?",
        answer:
          "Yes. Once all agreed milestones are paid in full, we transfer the complete application and backend source code repository to your team.",
      },
    ],
    relatedServices: [
      { slug: "ui-ux-design", reason: "Design clickable mobile prototypes and user journeys before coding." },
      { slug: "custom-software", reason: "Build the admin dashboard, role system, and API backend behind your app." },
      { slug: "cloud-services", reason: "Host backend APIs, databases, and SSL endpoints with automated backups." },
    ],
  },

  "custom-software": {
    slug: "custom-software",
    seoTitle: "Custom Software & Internal Portal Development Company India",
    seoDescription:
      "Bespoke web software, admin dashboards, client portals, and workflow systems engineered in Noida, India. Custom software development starting from ₹15,000.",
    h1: "Custom Software, Dashboards & Business Portals",
    eyebrow: "WEBSPARK360 · CUSTOM SOFTWARE",
    heroLead:
      "Replace scattered spreadsheets and manual approvals with tailored internal tools, client portals, and reporting dashboards designed specifically around your operations.",
    introHeading: "Software engineered around how your business actually operates",
    introParagraphs: [
      "Off-the-shelf SaaS tools often force growing teams into rigid workflows or expensive per-seat subscriptions for features nobody uses. Meanwhile, running multi-person operations over WhatsApp and spreadsheets causes missed follow-ups, billing errors, and poor visibility.",
      "WebSpark360 develops custom web applications, partner portals, quotation generators, and role-based management systems in Noida and across India—giving founders clean visibility across sales, operations, billing, and customer support.",
    ],
    projectTypesHeading: "Custom software systems we engineer",
    projectTypes: [
      {
        title: "Admin Dashboards & Operations Consoles",
        summary: "Centralized control panels for managing orders, stock, team assignments, invoices, and real-time reporting.",
      },
      {
        title: "Customer & Client Self-Service Portals",
        summary: "Authenticated client portals for viewing project milestones, downloading PDF invoices/quotes, and logging support tickets.",
      },
      {
        title: "Booking, Registration & Member Portals",
        summary: "Structured scheduling, multi-location session tracking, member sign-up, and automated billing workflows.",
      },
      {
        title: "B2B Quotation & Dealer Systems",
        summary: "Custom product configurators, PDF quote builders, milestone tracking, and approval workflows tailored to sales teams.",
      },
    ],
    problemsHeading: "Operational bottlenecks we solve",
    problems: [
      {
        problem: "Critical business data sits fragmented across spreadsheets and personal phones.",
        solution:
          "We consolidate records into a single PostgreSQL database with role-based permissions and audit-friendly workflows.",
      },
      {
        problem: "Off-the-shelf SaaS subscriptions multiply monthly costs as headcount grows.",
        solution:
          "Own custom software outright after milestone completion without per-user SaaS lock-in.",
      },
      {
        problem: "Existing tools don't share data with your website, CRM, or payment gateway.",
        solution:
          "We build clean REST APIs, webhooks, Razorpay/payment integrations, and automated email/PDF generation.",
      },
    ],
    whyChoose: [
      {
        title: "Tested internal architecture",
        detail: "Our own client portal, quotation PDF builder, field sales tracker, and invoice engine run on the exact stack we build for clients.",
      },
      {
        title: "Strict role-based access control",
        detail: "Cleanly separate Admin, Staff/Sales, and Client permissions with session security and validated server actions.",
      },
      {
        title: "Relational PostgreSQL reliability",
        detail: "Structured schemas with transactional safety for financial milestones, bookings, and reporting.",
      },
      {
        title: "100% source code ownership",
        detail: "Every repository, database schema migration, and deployment script is handed over upon final payment.",
      },
    ],
    processHeading: "Custom software engineering methodology",
    processSteps: [
      { title: "Workflow Audit", description: "Map existing manual spreadsheets, user roles, edge cases, and reporting needs." },
      { title: "Data & Security Design", description: "Model PostgreSQL schemas, role access rules, and API/webhook boundaries." },
      { title: "UI & Prototype Approval", description: "Review dashboard tables, forms, and user journeys before building." },
      { title: "Iterative Module Builds", description: "Deliver tested core modules incrementally with staging links for team review." },
      { title: "Integration & Load Testing", description: "Validate PDF generation, emails, payments, and role boundary security." },
      { title: "Deployment & Team Onboarding", description: "Launch in production with team walkthroughs, documentation, and code handover." },
    ],
    stackNote:
      "WebSpark360 builds custom software and portals primarily on Next.js, React, TypeScript, Node.js, PostgreSQL, and Prisma, integrating Razorpay, transactional email (Resend), and PDF workflows cleanly.",
    supportedTechnologies: ["TypeScript", "Next.js", "Node.js", "PostgreSQL", "Prisma", "REST APIs", "Role-Based Auth", "Razorpay Integration"],
    demonstratedExperience: [
      "WebSpark360 Client Portal, Admin Quotation/PDF Engine, Milestone Invoicing, and Field Sales CRM",
      "Member scheduling/booking workflows (Montoya Tennis) and custom product builder/quoting (Frontline Coins)",
    ],
    securityNote:
      "Custom software builds enforce server-side authentication, strict RBAC checks on every mutation, CSRF/validation guards via Zod, password hashing, and encrypted database connections.",
    pricingScopeNote:
      "Custom software modules start at ₹15,000 for focused dashboards or single-workflow utilities. Multi-role ERPs, customer portals, and custom integrations are scoped and priced individually after workflow discovery.",
    verifiedProjectIds: ["montoya-tennis", "frontline-coins"],
    faqs: [
      {
        question: "Why build custom software instead of buying off-the-shelf SaaS?",
        answer:
          "Custom software fits your exact workflow, billing rules, and team permissions without forcing your staff to adapt to generic tools or pay ongoing per-seat SaaS fees.",
      },
      {
        question: "How do you price custom software if requirements are unique?",
        answer:
          "Starting modules begin from ₹15,000, and larger platforms are broken down into itemized features and milestones (40% advance, 30% development, 30% launch) inside a written quotation.",
      },
      {
        question: "Can you integrate payments, automated PDFs, or email notifications?",
        answer:
          "Yes. Based on your agreed scope, we integrate payment gateways such as Razorpay, automated PDF invoice/quotation generation, and transactional email alerts.",
      },
      {
        question: "Can we expand the software later with new modules?",
        answer:
          "Yes. Modular TypeScript architecture and structured PostgreSQL migrations allow new user roles, reports, or mobile APIs to be added cleanly in phases.",
      },
      {
        question: "Who owns the source code and database?",
        answer:
          "You retain complete ownership of the application source code and PostgreSQL database once all agreed milestones are settled.",
      },
    ],
    relatedServices: [
      { slug: "crm-chatbots", reason: "Connect operations software with lead tracking and automated follow-up workflows." },
      { slug: "cloud-services", reason: "Deploy private portals reliably with SSL, backups, and CI/CD pipelines." },
      { slug: "ai-automation", reason: "Automate repetitive ticket triage, alerts, and reporting tasks." },
    ],
  },

  "ui-ux-design": {
    slug: "ui-ux-design",
    seoTitle: "UI/UX Design & Website Redesign Services India",
    seoDescription:
      "Conversion-focused UI/UX design, wireframes, interactive prototypes, and developer-ready design systems from WebSpark360. UI/UX services starting from ₹4,000.",
    h1: "Conversion-Focused UI/UX Design & Wireframing",
    eyebrow: "WEBSPARK360 · UI/UX DESIGN",
    heroLead:
      "Clarity converts better than visual clutter. We design structured wireframes, responsive interfaces, and reusable UI systems built for real business buyers and seamless engineering handoff.",
    introHeading: "Interfaces built so users understand your value in seconds",
    introParagraphs: [
      "Good UI/UX is not about adding unnecessary decorative animations that slow pages down or hide pricing and contact options. Commercial buyers decide within moments whether a business looks trustworthy, easy to navigate on mobile, and clear about next steps.",
      "WebSpark360 designs clean corporate interfaces, D2C storefronts, and application dashboards—ensuring every button, hierarchy tier, form field, and component translates cleanly into production code.",
    ],
    projectTypesHeading: "UI/UX engagements we deliver",
    projectTypes: [
      {
        title: "Website Redesign & UX Audits",
        summary: "Modernize dated websites with clearer messaging hierarchy, mobile usability, and conversion-focused CTAs.",
      },
      {
        title: "SaaS & Dashboard Interface Design",
        summary: "Structured tables, filters, multi-step forms, and navigation patterns built for daily operational clarity.",
      },
      {
        title: "E-Commerce Storefront UX",
        summary: "Friction-free category discovery, product cards, cart drawers, and mobile checkout layouts built to reduce drop-offs.",
      },
      {
        title: "Reusable Component Design Systems",
        summary: "Typography scales, color tokens, button states, and modular cards ready for engineering implementation.",
      },
    ],
    problemsHeading: "Design friction points we eliminate",
    problems: [
      {
        problem: "Outdated sites make credible businesses look untrustworthy compared to competitors.",
        solution:
          "We apply cohesive corporate typography, balanced whitespace, intentional contrast, and modern responsive grids.",
      },
      {
        problem: "Design mockups look good on wide monitors but break or crowd mobile screens.",
        solution:
          "Every layout is designed responsive-first with comfortable tap targets, readable font sizing, and clean mobile menus.",
      },
      {
        problem: "Handoff friction forces developers to guess spacing, hover states, and responsiveness.",
        solution:
          "We structure components, spacing rules, and interactive states clearly so engineering stays fast and faithful.",
      },
    ],
    whyChoose: [
      {
        title: "Built by designers who understand code",
        detail: "Our design decisions account for real CSS grids, Core Web Vitals, accessibility contrast, and DOM simplicity.",
      },
      {
        title: "Accessibility & mobile readability",
        detail: "Consistent color contrast, clear focus states, semantic labels, and minimum 44px touch targets.",
      },
      {
        title: "Iterate before writing code",
        detail: "Approve wireframes and key visual screens early to avoid expensive mid-development redesigns.",
      },
      {
        title: "Direct implementation option",
        detail: "Stay with design-only handoff or seamlessly move into full Next.js/frontend development with the same team.",
      },
    ],
    processHeading: "UI/UX design workflow",
    processSteps: [
      { title: "Brand & Buyer Audit", description: "Review existing flows, audience intent, and key conversion friction points." },
      { title: "Information Architecture", description: "Organize navigation menus, sitemaps, and clear page-by-page section priorities." },
      { title: "Low-Fidelity Wireframes", description: "Lock structural layouts and content hierarchy before styling begins." },
      { title: "Visual UI & Design Tokens", description: "Apply color palettes, typography scales, icons, and responsive spacing rules." },
      { title: "Interactive Prototypes", description: "Share clickable previews for stakeholder review and structured revision rounds." },
      { title: "Developer Handoff", description: "Deliver organized design files, asset specs, and interactive state guidelines." },
    ],
    stackNote:
      "We prepare wireframes, clickable prototypes, and component specs in Figma/design tokens aligned directly with responsive CSS/Tailwind CSS component implementation.",
    supportedTechnologies: ["Figma", "Wireframing", "Interactive Prototypes", "Design Systems", "Responsive Grids", "WCAG Contrast Checks"],
    demonstratedExperience: [
      "Editorial D2C stores (Croshiya Store, Moonlet), dark athletic UI (Fitness Factory), and corporate UI systems showcased on /work",
      "WebSpark360's own accessible multi-role dashboards and component library",
    ],
    securityNote:
      "Accessible UI design improves usability across devices and includes honest consent, form validation, and clear error states without deceptive dark patterns.",
    pricingScopeNote:
      "Focused UI/UX engagements (such as landing page redesigns or wireframes) start from ₹4,000. Multi-page design systems, SaaS dashboards, or custom prototypes are scoped transparently per screen count, and UI design files do not include frontend coding unless bundled.",
    verifiedProjectIds: ["croshiya-store", "fitness-factory", "moonlet-ecommerce"],
    faqs: [
      {
        question: "Does UI/UX pricing cover coding or just design files?",
        answer:
          "Standalone UI/UX engagements cover research, wireframes, visual design, and developer-ready handoff files. Frontend and backend coding can be bundled cleanly under Website Development or Custom Software.",
      },
      {
        question: "What deliverables do we receive after a UI/UX project?",
        answer:
          "You receive organized design source files, responsive desktop and mobile view specs, typography and color guidelines, and exported visual assets.",
      },
      {
        question: "How many revision rounds are included?",
        answer:
          "Structured revision rounds are specified in your approved quotation (for example, 2–4 rounds on website packages) so feedback stays predictable and focused.",
      },
      {
        question: "Can you redesign our existing website without losing SEO pages?",
        answer:
          "Yes. We map existing high-value URLs, headings, and navigation paths carefully during redesign planning so your search structure stays intact.",
      },
      {
        question: "Can our in-house developers build directly from your designs?",
        answer:
          "Yes. We organize components cleanly with standard grid and token naming so either WebSpark360 or your internal engineering team can implement smoothly.",
      },
    ],
    relatedServices: [
      { slug: "website-development", reason: "Turn approved UI designs into fast, responsive Next.js websites." },
      { slug: "shopify-ecommerce", reason: "Apply conversion-first UX across product collections and checkout flows." },
      { slug: "mobile-app-development", reason: "Extend design systems cleanly across iOS and Android screens." },
    ],
  },

  "seo-growth": {
    slug: "seo-growth",
    seoTitle: "Technical SEO & Conversion Optimization Services India",
    seoDescription:
      "Technical SEO audits, schema markup, Core Web Vitals speed optimization, GA4 & Search Console setup from WebSpark360. Starting from ₹4,000.",
    h1: "Technical SEO & Search Visibility Engineered for Quality Leads",
    eyebrow: "WEBSPARK360 · SEO & GROWTH",
    heroLead:
      "Clean technical architecture helps search engines crawl and understand your business clearly. We fix crawling, indexing, speed bottlenecks, structured data, and on-page commercial relevance so your services appear for real buyers.",
    introHeading: "Engineering-first SEO without spam or empty promises",
    introParagraphs: [
      "Many small business websites fail in search not because they lack backlinks, but because broken routes, duplicate URLs, missing canonical tags, bloated JavaScript, unoptimized images, and thin generic service copy prevent Google and Bing from understanding what the business actually sells.",
      "WebSpark360 approaches SEO as product engineering plus buyer-intent content architecture—aligning XML sitemaps, `robots.txt`, JSON-LD schemas, Core Web Vitals, IndexNow, Google Search Console, and privacy-friendly GA4 conversion tracking.",
    ],
    projectTypesHeading: "SEO & optimization work we execute",
    projectTypes: [
      {
        title: "Technical SEO Audits & Bug Remediation",
        summary: "Identify and fix 4xx/5xx server errors, redirect chains, duplicate URL cannibalization, and broken canonical tags.",
      },
      {
        title: "Structured Data (JSON-LD) Architecture",
        summary: "Implement honest Organization, Service, OfferCatalog, BreadcrumbList, FAQPage, and BlogPosting schemas.",
      },
      {
        title: "Core Web Vitals & Asset Optimization",
        summary: "Convert heavy PNG/JPGs to WebP/AVIF, optimize Next.js font loading, trim unused scripts, and configure asset cache headers.",
      },
      {
        title: "Analytics & Conversion Instrumentation",
        summary: "Set up Search Console, Bing Webmaster Tools, IndexNow, and consent-aware GA4 lead/phone/WhatsApp tracking.",
      },
    ],
    problemsHeading: "Search & analytics problems we solve",
    problems: [
      {
        problem: "Pages aren't getting indexed or Google indexes duplicate domain variants.",
        solution:
          "We enforce single canonical URLs, 308 domain consolidation redirects, clean XML sitemaps, and Search Console verification.",
      },
      {
        problem: "Site feels slow on mobile data and scores poorly on page speed checks.",
        solution:
          "We convert oversized assets to responsive WebP/AVIF, eliminate layout shift (CLS), and minimize blocking client JS.",
      },
      {
        problem: "You get website visitors but can't tell which pages generate quotes or WhatsApp leads.",
        solution:
          "We configure GA4 business conversion events (quote forms, phone, email, WhatsApp clicks) without collecting PII.",
      },
    ],
    whyChoose: [
      {
        title: "Engineers fix the actual codebase",
        detail: "Instead of sending generic PDF spreadsheets, we directly fix Next.js metadata, rewrites, caching headers, and React hydration.",
      },
      {
        title: "Ethical white-hat standards only",
        detail: "Zero fake reviews, zero keyword stuffing, zero deceptive doorway pages, and zero spammy automated link schemes.",
      },
      {
        title: "Measurable conversion focus",
        detail: "Optimization centers around commercial buyer queries and qualified quotation enquiries—not vanity traffic spikes.",
      },
      {
        title: "Full search tooling handoff",
        detail: "All Search Console, GA4, and Bing properties remain owned directly under your Google/Microsoft business account.",
      },
    ],
    processHeading: "Technical SEO & growth process",
    processSteps: [
      { title: "Full Crawl & Code Audit", description: "Inspect live HTTP statuses, indexability, metadata, headings, and canonical consistency." },
      { title: "Technical Fixes & Redirects", description: "Resolve errors, configure 308 redirects, clean sitemaps, and tighten noindex rules." },
      { title: "Speed & Image Optimization", description: "Compress images to WebP/AVIF, tune fonts/scripts, and optimize LCP/CLS stability." },
      { title: "Keyword & Content Mapping", description: "Align service pages cleanly to distinct buyer intents with zero cannibalization." },
      { title: "Structured Data Setup", description: "Deploy valid JSON-LD schemas matching exact visible page content." },
      { title: "GSC, GA4 & IndexNow", description: "Verify sitemaps, instant Bing/IndexNow pinging, and privacy-safe lead measurement." },
    ],
    stackNote:
      "Implemented directly in Next.js Metadata API, robots/sitemap routes, Schema.org JSON-LD, WebP/AVIF image pipelines, Google Search Console, Bing Webmaster Tools, IndexNow, and consent-aware GA4.",
    supportedTechnologies: ["Google Search Console", "Google Analytics 4", "Bing & IndexNow", "JSON-LD Schema", "Core Web Vitals", "Next.js SSR SEO"],
    demonstratedExperience: [
      "Full technical SEO, WebP asset reduction, 308 domain consolidation, JSON-LD @graph, and IndexNow pipeline engineered live on WebSpark360",
      "SEO-ready B2B and editorial content architectures (RRR Engineering, Fitness Factory)",
    ],
    securityNote:
      "Analytics setups respect visitor cookie consent preferences, keep advertising signals off by default, and sanitize URLs so personal contact details or private portal routes are never leaked to tracking tools.",
    pricingScopeNote:
      "Foundational technical SEO audits and setup packages start from ₹4,000. Multi-page content restructuring, ongoing monthly optimization retainers, or multi-service audits are scoped by page count and competitive scope. Honest SEO requires time to re-crawl—no ethical agency guarantees specific #1 rankings.",
    verifiedProjectIds: ["rrr-engineering", "fitness-factory"],
    faqs: [
      {
        question: "Do you guarantee #1 Google rankings?",
        answer:
          "No. Search algorithms depend on competition, domain authority, content relevance, and user behavior. We focus on clean technical foundations, valid schema, compressed WebP assets, and buyer-focused page structure—and never promise specific search rankings.",
      },
      {
        question: "What is included in the ₹4,000 SEO & Growth starting package?",
        answer:
          "Foundational technical SEO review, metadata/heading cleanup, Google Search Console and GA4 setup verification, and priority fix recommendations for small business websites.",
      },
      {
        question: "Do we keep ownership of Google Analytics and Search Console?",
        answer:
          "Yes. Analytics streams and Search Console properties are configured inside your own business accounts with full admin access.",
      },
      {
        question: "Can you optimize an existing WordPress, Shopify, or custom Next.js site?",
        answer:
          "Yes. We perform code-level technical SEO directly inside Next.js applications and also audit metadata, URLs, speed, and schema on existing CMS or e-commerce setups.",
      },
      {
        question: "How long does indexing improvement take after technical fixes?",
        answer:
          "Live URL tests and sitemap updates reflect immediately in Google Search Console, while broader organic re-indexing and impression trends typically unfold over weeks depending on Google's crawl cadence.",
      },
    ],
    relatedServices: [
      { slug: "website-development", reason: "Rebuild slow or unindexed legacy sites onto fast Next.js architecture." },
      { slug: "cloud-services", reason: "Lower server TTFB and configure edge caching/SSL properly for better CWV." },
      { slug: "ui-ux-design", reason: "Turn increased organic traffic into higher enquiry conversion rates." },
    ],
  },

  "shopify-ecommerce": {
    slug: "shopify-ecommerce",
    seoTitle: "Shopify & E-Commerce Website Development Company India",
    seoDescription:
      "Launch high-converting Shopify or custom Next.js online stores in India with product catalogs, UPI/Razorpay checkout, COD flows, and training starting from ₹15,000.",
    h1: "Shopify & Custom E-Commerce Storefronts Built to Sell",
    eyebrow: "WEBSPARK360 · SHOPIFY & E-COMMERCE",
    heroLead:
      "End-to-end online stores built for D2C brands, retail shops, and manufacturers across India—featuring intuitive product discovery, cart/wishlist flows, Cash on Delivery, Razorpay/UPI checkout, and simple catalog management.",
    introHeading: "Online shops built for Indian buyers and smooth daily operations",
    introParagraphs: [
      "Selling online successfully in India requires more than putting product photos on a grid. Mobile shoppers expect fast category filtering, clear pricing and savings visibility, seamless Cash on Delivery (COD) alongside UPI/card gateways, and quick WhatsApp assistance when they have sizing or bulk questions.",
      "Whether your store fits best on Shopify or requires a bespoke Next.js e-commerce build tailored around unique branding, WebSpark360 builds storefronts with clean checkout flows and clear team training so you can manage inventory independently.",
    ],
    projectTypesHeading: "E-commerce stores we build",
    projectTypes: [
      {
        title: "Shopify Store Setup & Theme Customization",
        summary: "Structured Shopify collections, navigation, mobile product pages, Indian shipping zones, and payment/checkout configuration.",
      },
      {
        title: "Custom Next.js D2C Storefronts",
        summary: "High-speed custom stores built for distinctive brand storytelling, 3D/editorial product views, search, and wishlists.",
      },
      {
        title: "Custom Product Builder & Quote Stores",
        summary: "Interactive storefronts allowing B2B/B2C buyers to request customized product specs alongside standard cart checkout.",
      },
      {
        title: "WhatsApp & AI Assisted Shopping Flows",
        summary: "Integrated WhatsApp product queries, order updates, and on-site assistance for higher shopper confidence.",
      },
    ],
    problemsHeading: "E-commerce bottlenecks we solve",
    problems: [
      {
        problem: "Shoppers browse categories on mobile but abandon at slow or confusing checkout.",
        solution:
          "We streamline quick-add carts, clear COD/UPI checkout paths, and mobile-first product layouts.",
      },
      {
        problem: "Managing inventory, variants, and seasonal offers feels technical and slow.",
        solution:
          "We configure intuitive catalog dashboards and train your team on adding SKUs, prices, and stock cleanly.",
      },
      {
        problem: "Storefronts lack local Indian payment, GST, or shipping workflows.",
        solution:
          "We configure Razorpay/UPI/COD options and practical shipping partner rules aligned with your fulfillment flow.",
      },
    ],
    whyChoose: [
      {
        title: "Verified live D2C portfolio",
        detail: "See three live custom storefronts we built across jewelry, crochet fashion, and custom collectibles on /work.",
      },
      {
        title: "Built for mobile shopping behavior",
        detail: "Fast search bars, crisp category pills, wishlist toggles, and clean product imagery optimized in WebP.",
      },
      {
        title: "Shopify vs custom storefront advice",
        detail: "We scope Shopify setup when standard store themes/apps fit, or custom Next.js builds when branding requires full control.",
      },
      {
        title: "Full handover & team training",
        detail: "Learn how to upload products, update pricing, track orders, and export store records confidently.",
      },
    ],
    processHeading: "E-commerce launch process",
    processSteps: [
      { title: "Catalog & Checkout Scope", description: "Plan product categories, variants, COD/UPI rules, shipping zones, and store platform." },
      { title: "Storefront UX & Branding", description: "Design collection pages, product cards, cart drawer, and mobile navigation." },
      { title: "Catalog & Theme Build", description: "Configure product attributes, search, wishlists, and responsive storefront components." },
      { title: "Payments & Shipping Setup", description: "Connect Razorpay/Shopify Payments, COD rules, taxes, and order notifications." },
      { title: "Order Flow Testing", description: "Verify test orders, cart totals, mobile checkout, and transactional emails." },
      { title: "Launch & Store Training", description: "Point domain/SSL, publish live, and train your team on daily catalog management." },
    ],
    stackNote:
      "Our live shipped storefronts on /work (Moonlet, Croshiya Store, Frontline Coins) demonstrate custom Next.js e-commerce UIs with catalog search, wishlists, shopping bags, COD checkout, 3D showcases, custom builders, and AI/WhatsApp support. Shopify store setup, theme customization, and Razorpay/UPI integrations are offered on a scoped per-project basis.",
    supportedTechnologies: [
      "Shopify (Per Scope)",
      "Next.js E-Commerce",
      "Razorpay & UPI",
      "COD Checkout",
      "Tailwind CSS",
      "Order Management",
      "WhatsApp Chat",
    ],
    demonstratedExperience: [
      "Moonlet (jewelry catalog, wishlist, COD flow, AI support), Croshiya Store (3D showcase, order tracking, bag), and Frontline Coins (13+ collections, custom builder & quote flow)",
    ],
    securityNote:
      "Card and UPI transactions stay strictly inside certified payment gateway checkouts (such as Razorpay or Shopify Checkout) over SSL—sensitive card credentials are never stored in store databases.",
    pricingScopeNote:
      "E-commerce development engagements start at ₹15,000 for core storefront setups and scale with SKU count, custom builders, CRM integrations, or custom backend features. Shopify monthly plans, paid app subscriptions, and gateway transaction fees are paid directly by the merchant.",
    verifiedProjectIds: ["moonlet-ecommerce", "croshiya-store", "frontline-coins"],
    faqs: [
      {
        question: "Should I choose Shopify or a custom Next.js e-commerce website?",
        answer:
          "Shopify works well when you want standard e-commerce themes and third-party shipping apps quickly with predictable monthly hosting. Custom Next.js stores work best when you want unique UI, 3D showcases, custom configurators, or zero per-app monthly fees.",
      },
      {
        question: "Can my store support Cash on Delivery (COD) and Indian UPI payments?",
        answer:
          "Yes. We configure Cash on Delivery options alongside UPI, cards, and netbanking through Razorpay (demonstrated in our custom builds) or compatible Indian gateways supported by your selected platform.",
      },
      {
        question: "Will I be able to add new products and update prices myself?",
        answer:
          "Yes. Every e-commerce launch includes product management workflows and team training so you can manage items, pricing, and orders easily.",
      },
      {
        question: "Are Shopify monthly plans or payment gateway charges included?",
        answer:
          "No. Ongoing platform subscriptions (like Shopify plans), paid third-party plugins, domain/hosting, and payment gateway transaction fees are paid directly to the respective providers.",
      },
      {
        question: "Can you add WhatsApp support or order alerts to our online store?",
        answer:
          "Yes. We integrate WhatsApp chat buttons and automated customer/admin notifications cleanly into e-commerce storefronts.",
      },
    ],
    relatedServices: [
      { slug: "website-development", reason: "Pair custom marketing landing pages with your online shop." },
      { slug: "crm-chatbots", reason: "Track repeat buyers, enquiries, and automated customer chat." },
      { slug: "ai-automation", reason: "Automate order notifications, invoice alerts, and customer FAQ support." },
    ],
  },

  "ai-automation": {
    slug: "ai-automation",
    seoTitle: "AI & Workflow Automation Services for Businesses India",
    seoDescription:
      "Practical AI chatbots, lead routing automation, WhatsApp workflows, and API integrations that save weekly manual hours. WebSpark360 AI automation starting from ₹8,000.",
    h1: "Practical AI & Workflow Automation for Growing Teams",
    eyebrow: "WEBSPARK360 · AI & AUTOMATION",
    heroLead:
      "Eliminate repetitive copy-pasting, slow enquiry replies, and disconnected tools with reliable workflow automations, API integrations, and helpful AI support assistants tailored to your operations.",
    introHeading: "Practical automation focused on hours saved, not hype",
    introParagraphs: [
      "Most small and mid-sized businesses don't need experimental AI buzzwords—they need incoming website and WhatsApp leads answered promptly, quotations triggered cleanly, spreadsheets updated automatically, and customer questions routed without manual staff effort.",
      "WebSpark360 engineers reliable workflow automations and conversational assistants backed by clear human fallback rules, API rate guards, and CRM logging—so nothing breaks silently.",
    ],
    projectTypesHeading: "Workflows & AI systems we automate",
    projectTypes: [
      {
        title: "24/7 Website & Support AI Assistants",
        summary: "Structured assistants configured around your approved services, catalog, or FAQs with instant human/WhatsApp escalation.",
      },
      {
        title: "Lead Capture & CRM Routing Automation",
        summary: "Automatically capture web form leads, assign salespeople, trigger email/WhatsApp alerts, and log sources cleanly.",
      },
      {
        title: "Document, Quote & Invoice Workflows",
        summary: "Auto-generate structured PDF quotations, milestone invoices, and status email notifications from form submissions.",
      },
      {
        title: "Custom Webhook & Tool Integrations",
        summary: "Connect web forms, databases, email systems, and third-party APIs cleanly so teams enter data only once.",
      },
    ],
    problemsHeading: "Manual inefficiencies we fix",
    problems: [
      {
        problem: "Enquiries arrive late at night and go cold before anyone replies the next morning.",
        solution:
          "Automated instant replies and AI/guided qualification collect requirements immediately and notify your sales team.",
      },
      {
        problem: "Staff waste hours copying lead details between forms, WhatsApp, and billing docs.",
        solution:
          "Unified webhook and API pipelines sync structured fields directly into dashboards, emails, and PDF templates.",
      },
      {
        problem: "Generic AI chatbots invent fake pricing or wrong answers.",
        solution:
          "We constrain assistants strictly to approved business docs/data with explicit handoff to WhatsApp or human support.",
      },
    ],
    whyChoose: [
      {
        title: "Guardrailed & accurate responses",
        detail: "Assistants rely strictly on verified business scope and escalate cleanly to humans for custom quotes.",
      },
      {
        title: "Built inside production codebases",
        detail: "We combine custom TypeScript/Node.js APIs and webhook workflows rather than fragile patchwork scripts.",
      },
      {
        title: "Visible audit logs & notifications",
        detail: "Track automated enquiries, qualification stages, and error fallbacks cleanly in one place.",
      },
      {
        title: "Transparent ongoing API billing",
        detail: "Third-party AI or messaging API accounts stay under your own billing control with usage visibility.",
      },
    ],
    processHeading: "AI & workflow automation methodology",
    processSteps: [
      { title: "Workflow Discovery", description: "Audit repetitive team tasks, response bottlenecks, and connected apps." },
      { title: "Integration Architecture", description: "Design webhooks, API schemas, data validation, and fallback notification paths." },
      { title: "Guardrails & Prompt Rules", description: "Constrain AI outputs to verified product/policy knowledge with clear escalation." },
      { title: "Implementation & Testing", description: "Build end-to-end flows and test edge cases, empty payloads, and API timeouts." },
      { title: "Human Review & Refinement", description: "Validate live responses with your team before turning full automation on." },
      { title: "Monitoring & Handover", description: "Enable failure alerts, document webhooks, and hand over workflow ownership." },
    ],
    stackNote:
      "Demonstrated live on Moonlet (on-site AI support UX + WhatsApp flow) and WebSpark360's automated quotation/email pipeline (Next.js APIs, Resend, Prisma). Broader LLM APIs, RAG pipelines, or automation orchestrators are scoped per project requirements.",
    supportedTechnologies: [
      "Node.js / TypeScript APIs",
      "Webhook Automation",
      "Chat Assistants (Per Scope)",
      "LLM APIs (Per Scope)",
      "WhatsApp API (Per Scope)",
      "Transactional Email APIs",
    ],
    demonstratedExperience: [
      "Built-in AI Support & WhatsApp assistant integration on Moonlet store",
      "Automated lead capture, PDF quotation/invoice generation, and Resend email workflows in WebSpark360's platform",
    ],
    securityNote:
      "Automations run server-side with private API keys excluded from client bundles, PII sanitized out of analytics, and bounded retries/timeouts preventing duplicate submissions.",
    pricingScopeNote:
      "Focused workflow automations and website assistant setups start from ₹8,000. Multi-step CRM pipelines, custom API bridges, and RAG knowledge integrations are quoted based on endpoint complexity. Ongoing third-party AI token or WhatsApp API usage charges are billed directly by those providers.",
    verifiedProjectIds: ["moonlet-ecommerce"],
    faqs: [
      {
        question: "Can an AI assistant accidentally quote wrong prices to customers?",
        answer:
          "We design assistants with strict prompt boundaries around your approved service scope and pricing rules, and route custom requirements cleanly to your team via enquiry forms or WhatsApp.",
      },
      {
        question: "Are OpenAI, Claude, or WhatsApp Business API charges included in ₹8,000?",
        answer:
          "No. Setup and engineering are covered in your project quote, while third-party LLM token credits and official WhatsApp API usage are paid directly on your own provider accounts.",
      },
      {
        question: "What workflows save the most time for small businesses right away?",
        answer:
          "Instant lead capture with WhatsApp/email alerts, automated PDF quote generation, and answering common pricing/location/timing questions around the clock.",
      },
      {
        question: "What happens if an external automation API temporarily fails?",
        answer:
          "We implement server-side logging, bounded timeouts, and safe fallback notifications so enquiries are still saved to your database without losing leads.",
      },
      {
        question: "Can you integrate automation into our existing website or CRM?",
        answer:
          "Yes, subject to API or webhook support in your existing system. We connect compatible websites, stores, and CRMs through documented REST APIs and webhooks.",
      },
    ],
    relatedServices: [
      { slug: "crm-chatbots", reason: "Pair automated workflows directly with lead stages and team follow-up tracking." },
      { slug: "custom-software", reason: "Build custom internal dashboards to monitor and control automated jobs." },
      { slug: "shopify-ecommerce", reason: "Automate store FAQs, COD verification prompts, and order alerts." },
    ],
  },

  "crm-chatbots": {
    slug: "crm-chatbots",
    seoTitle: "Custom CRM & WhatsApp Chatbot Development Services India",
    seoDescription:
      "Manage leads, field sales teams, follow-up pipelines, and 24/7 website/WhatsApp chat in one custom platform. CRM & Chatbot solutions starting from ₹10,000.",
    h1: "Lead Pipeline CRM & 24/7 Customer Chatbots",
    eyebrow: "WEBSPARK360 · CRM & CHATBOTS",
    heroLead:
      "Never let another warm client enquiry slip through WhatsApp chats or spreadsheets. Track leads from initial contact to closed deal, manage field sales teams, and capture customer questions 24/7.",
    introHeading: "Built-to-fit CRM pipelines and responsive customer chat",
    introParagraphs: [
      "Small and growing sales teams often stop using complex enterprise CRMs because logging every call takes too long. Yet relying only on scattered WhatsApp chats leaves founders blind to which leads are new, contacted, won, or forgotten.",
      "WebSpark360 builds focused, easy-to-use CRM dashboards—including dedicated field sales portals, quotation tracking, and website/WhatsApp chatbot capture tailored to Indian business sales cycles.",
    ],
    projectTypesHeading: "CRM & chatbot solutions we build",
    projectTypes: [
      {
        title: "Lead Pipeline & Quotation CRM",
        summary: "Track stages (New, Contacted, Won, Lost), assign reps, log follow-up notes, and convert leads directly into quotes.",
      },
      {
        title: "Field Sales & Ground Team Portals",
        summary: "Mobile-friendly salesperson logins so field reps can log client requirements live on site while admins oversee totals.",
      },
      {
        title: "Website Lead-Capture Chatbots",
        summary: "Interactive chat widgets that collect visitor requirements, budget, and contact numbers before routing to your CRM.",
      },
      {
        title: "WhatsApp Enquiry & Quote Flows",
        summary: "Pre-structured WhatsApp lead routing and follow-up flows tailored to B2B, industrial, and retail sales.",
      },
    ],
    problemsHeading: "Sales follow-up problems we solve",
    problems: [
      {
        problem: "Founders don't know how many leads salespeople visited or what status each deal is in.",
        solution:
          "Role-based CRM dashboards show live lead ownership, location notes, requirements, and stage transitions in real time.",
      },
      {
        problem: "Website visitors ask quick questions and bounce instead of filling long forms.",
        solution:
          "Conversational chat flows capture key requirement fields naturally and route them to WhatsApp or CRM in seconds.",
      },
      {
        problem: "Moving data from an enquiry to a formal quotation wastes hours.",
        solution:
          "CRM leads connect directly to itemized quotation builders, milestone invoicing, and client portal activation.",
      },
    ],
    whyChoose: [
      {
        title: "Field-tested in our own stack",
        detail: "WebSpark360 runs a live multi-role Field Sales CRM, Lead Manager, Quotation Builder, and Client Portal built on the exact same architecture.",
      },
      {
        title: "Zero per-user SaaS pricing trap",
        detail: "Add multiple salespeople or team roles without escalating monthly per-seat SaaS subscription bills.",
      },
      {
        title: "Mobile-ready for on-ground meetings",
        detail: "Clean mobile layouts allow salespeople meeting restaurant, retail, or B2B owners to pitch plans and log leads smoothly.",
      },
      {
        title: "WhatsApp-first Indian workflows",
        detail: "Seamless integration alongside phone call links, email notifications, and WhatsApp enquiry capture.",
      },
    ],
    processHeading: "CRM & chatbot implementation steps",
    processSteps: [
      { title: "Sales Funnel Mapping", description: "Define lead stages, team roles (Admin vs Salesperson), and required client fields." },
      { title: "Chat & Capture Design", description: "Structure website/WhatsApp chat prompts so high-intent leads convert easily." },
      { title: "CRM & DB Engineering", description: "Build PostgreSQL models, role logins, status filters, and email alerts." },
      { title: "Quote & Billing Links", description: "Optionally link CRM leads to quotation PDFs, invoices, and client portal onboarding." },
      { title: "Sales Team Testing", description: "Verify mobile entry, invalid phone validation, and duplicate-lead protections." },
      { title: "Training & Deployment", description: "Launch cleanly on custom domains with admin/salesperson onboarding." },
    ],
    stackNote:
      "Powered directly by WebSpark360's proven Next.js, TypeScript, PostgreSQL, Prisma, and role-based auth stack, alongside WhatsApp instant quote integrations demonstrated on RRR Engineering and live chat UX on Moonlet.",
    supportedTechnologies: [
      "Custom Next.js CRM",
      "PostgreSQL & Prisma",
      "Role-Based Auth",
      "WhatsApp Flows (Per Scope)",
      "Website Chat Widgets",
      "Email Alerts",
    ],
    demonstratedExperience: [
      "WebSpark360's internal multi-salesperson Field CRM, Lead Pipeline, Quotation PDF, and Client Portal system",
      "WhatsApp instant quote capture (RRR Engineering) and built-in chat assistant UI (Moonlet)",
    ],
    securityNote:
      "Salesperson and Admin CRM portals enforce strict authenticated sessions, hashed credentials, role-scoped lead queries, and CSRF/input sanitization so customer data stays private.",
    pricingScopeNote:
      "Custom CRM and chatbot modules start at ₹10,000, scaling with multi-role accounts, scoped WhatsApp Business API messaging, custom quotation engines, or ERP syncs. Official WhatsApp Business API onboarding is scope-dependent, and third-party messaging fees are billed directly to the client.",
    verifiedProjectIds: ["rrr-engineering", "moonlet-ecommerce"],
    faqs: [
      {
        question: "Can multiple salespeople have separate logins in the custom CRM?",
        answer:
          "Yes. Admin users can create individual salesperson credentials so each representative manages their assigned leads while admins monitor full pipeline performance.",
      },
      {
        question: "Do I have to pay per-user monthly fees as our sales team grows?",
        answer:
          "No. Because you own your custom CRM software, adding more team members does not add per-seat software license fees.",
      },
      {
        question: "Can the CRM convert a lead directly into a formal PDF quotation?",
        answer:
          "Yes. As demonstrated in WebSpark360's own platform, leads can flow directly into itemized quotation editors with PDF generation and milestone invoices.",
      },
      {
        question: "How do WhatsApp chatbots handle pricing or technical queries?",
        answer:
          "Guided website chat flows and direct WhatsApp enquiry links (demonstrated in our builds) capture service type, company details, and contact numbers before routing enquiries to your team. Deeper automated WhatsApp Business API workflows are scoped per project.",
      },
      {
        question: "Is my customer lead data secure and private?",
        answer:
          "Yes. All CRM routes enforce authentication, role checks, `noindex` headers, encrypted HTTPS, and PostgreSQL data isolation.",
      },
    ],
    relatedServices: [
      { slug: "custom-software", reason: "Extend CRM tracking into full project management, invoicing, or client portals." },
      { slug: "ai-automation", reason: "Add intelligent reply drafting, routing rules, and automated follow-up triggers." },
      { slug: "website-development", reason: "Feed high-intent website form enquiries directly into your CRM pipeline." },
    ],
  },

  "cloud-services": {
    slug: "cloud-services",
    seoTitle: "Cloud Deployment, Website Hosting, DNS & SSL Services India",
    seoDescription:
      "Managed cloud deployments, DNS configuration, SSL certificates, PostgreSQL hosting, and CI/CD pipelines from WebSpark360. Starting from ₹1,500.",
    h1: "Cloud Hosting Setup, DNS, SSL & Managed Deployments",
    eyebrow: "WEBSPARK360 · CLOUD SERVICES",
    heroLead:
      "Slow servers, broken SSL renewals, and botched DNS changes cost businesses leads and search rankings. We configure fast, secure cloud deployments and automated CI/CD pipelines—always inside accounts your business owns.",
    introHeading: "Reliable cloud infrastructure without surprise bills or lock-in",
    introParagraphs: [
      "Deploying a modern website or web application involves more than uploading files. Properly configured DNS records, automatic HTTPS/SSL, permanent `308` domain consolidation redirects, fast PostgreSQL databases, and clean environment variable separation directly affect Core Web Vitals and security.",
      "WebSpark360 handles cloud setup across Vercel, Hostinger, Cloudflare DNS, Neon PostgreSQL, and VPS/cloud environments—plus automated GitHub CI/CD pipelines so updates ship reliably.",
    ],
    projectTypesHeading: "Cloud & DevOps tasks we handle",
    projectTypes: [
      {
        title: "DNS, Domain Redirect & SSL Setup",
        summary: "Configure A/CNAME/TXT records, force HTTPS, consolidate www/secondary domains with 308 redirects, and validate email SPF/DKIM.",
      },
      {
        title: "Production App & Database Deployment",
        summary: "Deploy Next.js/Node apps with managed PostgreSQL instances, connection pooling, and secure production env vars.",
      },
      {
        title: "Staged Website & DNS Migrations",
        summary: "Plan DNS cutovers, URL mapping, and staged verification when moving hosts so business emails and indexed URLs stay intact.",
      },
      {
        title: "GitHub CI/CD & Backup Configuration",
        summary: "Automate build checks, TypeScript/test gates before production releases, uptime checks, and database backups.",
      },
    ],
    problemsHeading: "Infrastructure failures we resolve",
    problems: [
      {
        problem: "Browsers show 'Not Secure' SSL warnings or duplicate www/http URLs split SEO authority.",
        solution:
          "We enforce clean SSL provisioning and server-level permanent 308 redirects to one canonical HTTPS domain.",
      },
      {
        problem: "Cheap shared servers give sluggish TTFB, hurting page speed and user trust.",
        solution:
          "We deploy onto edge CDN-backed cloud architectures (Vercel, Cloudflare Pages, or compatible VPS options per scope) for fast Indian and global response.",
      },
      {
        problem: "Manual FTP uploads overwrite live configs or break production without rollback.",
        solution:
          "Automated Git CI/CD pipelines verify builds cleanly before promoting live and allow instant one-click rollback.",
      },
    ],
    whyChoose: [
      {
        title: "Billing stays in your own account",
        detail: "Domain registrars, Vercel, Hostinger, or AWS accounts stay registered directly under your business.",
      },
      {
        title: "SEO-aware edge configuration",
        detail: "Cache-Control headers for static assets, preview-alias `X-Robots-Tag` protections, and clean domain redirects built in.",
      },
      {
        title: "End-to-end email DNS hygiene",
        detail: "Proper MX, SPF, and DKIM setup so website enquiry notifications and business mailboxes land in inboxes cleanly.",
      },
      {
        title: "Clean environment & key separation",
        detail: "Production database credentials, payment secrets, and analytics keys stored strictly server-side per environment.",
      },
    ],
    processHeading: "Cloud deployment & migration workflow",
    processSteps: [
      { title: "Infrastructure Audit", description: "Inspect current domain registrar, DNS records, email MX entries, and hosting load." },
      { title: "Environment Sizing", description: "Recommend right-sized cloud hosting and managed database plans without bloated retainers." },
      { title: "Staging & Build Pipeline", description: "Configure Git repository builds, environment variables, and database migrations." },
      { title: "DNS, SSL & Redirects", description: "Set canonical domain rules, SSL certificates, and email DNS records using staged pre-checked cutover steps." },
      { title: "Performance & Cache Tuning", description: "Apply static asset cache headers and verify live TTFB, status codes, and security headers." },
      { title: "Monitoring & Handover", description: "Transfer full credentials, verify automated backups, and document deployment steps." },
    ],
    stackNote:
      "Verified production experience deploying Vercel Edge/Next.js apps, Neon Serverless PostgreSQL, Cloudflare DNS/Pages, Hostinger hosting, and GitHub deployment pipelines; broader AWS/VPS/CI setups scoped on request.",
    supportedTechnologies: [
      "Vercel",
      "Hostinger",
      "Cloudflare DNS & SSL",
      "PostgreSQL / Neon",
      "GitHub Actions CI/CD",
      "AWS / VPS (Per Scope)",
      "SPF / DKIM / MX",
    ],
    demonstratedExperience: [
      "WebSpark360's Vercel + Neon PostgreSQL production architecture with 308 multi-domain redirects, static image caching, and preview noindex headers",
      "Cloudflare Pages production deployments (Croshiya Store, Frontline Coins)",
    ],
    securityNote:
      "Infrastructure configurations enforce strict HTTPS, security response headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`), and SSL-verified PostgreSQL connections.",
    pricingScopeNote:
      "One-time cloud deployment, DNS/SSL setup, or domain redirect fixes start from ₹1,500. Multi-environment CI/CD pipelines, AWS/VPS architecture, or complex server migrations are quoted transparently by scope. Hosting and domain subscription bills are paid directly to your provider.",
    verifiedProjectIds: [],
    faqs: [
      {
        question: "What does the ₹1,500 starting Cloud Services package cover?",
        answer:
          "Foundational cloud setup tasks such as DNS configuration, SSL certificate verification, canonical domain redirect rules, or deploying an existing ready project.",
      },
      {
        question: "Are server hosting, domain, and database fees included?",
        answer:
          "No. Cloud, domain, mailbox, and database provider subscriptions remain billed directly in your company's account so you keep full administrative control.",
      },
      {
        question: "Can you move our website to a faster host without breaking business emails?",
        answer:
          "Yes. Before changing any DNS A or CNAME records, we audit your existing MX, SPF, and DKIM mail records so email delivery stays uninterrupted.",
      },
      {
        question: "How does cloud infrastructure impact Google SEO?",
        answer:
          "Fast Time to First Byte (TTFB), valid HTTPS/SSL, proper asset cache headers, and clean canonical 308 redirects directly improve Core Web Vitals and crawl efficiency.",
      },
      {
        question: "Do you offer ongoing server monitoring or maintenance?",
        answer:
          "Yes. You can add our optional Monthly Care Plan or request scope-based DevOps maintenance whenever your team needs ongoing monitoring or updates.",
      },
    ],
    relatedServices: [
      { slug: "website-development", reason: "Deploy fast Next.js business websites cleanly from development to production." },
      { slug: "seo-growth", reason: "Improve Core Web Vitals, crawl efficiency, and canonical domain redirects." },
      { slug: "custom-software", reason: "Host secure PostgreSQL databases and role-based web portals reliably." },
    ],
  },
};

export function getServicePageContent(slug: string): ServicePageContent | undefined {
  return SERVICE_PAGE_CONTENT[slug];
}
