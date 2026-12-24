import type { Metadata } from "next";
import { Intro } from "@/components/sections/Public";
import { PolicyHoverExplorer } from "@/components/sections/PolicyHoverExplorer";

export const metadata: Metadata = {
  title: "Privacy Policy | WebSpark360",
  description:
    "How WebSpark360 collects, uses, and protects your personal and project information.",
  alternates: { canonical: "/privacy-policy" },
};

const SECTIONS = [
  {
    id: "information-collected",
    number: "01",
    title: "Information We Collect",
    clauses: [
      "When you request a quotation, submit a contact form, or register for the WebSpark360 Client Portal, we collect the details you provide—such as your name, email address, phone number, company name, service requirements, and project files.",
      "Please avoid sending passwords or sensitive financial credentials through public enquiry forms.",
    ],
  },
  {
    id: "how-we-use",
    number: "02",
    title: "How We Use Your Information",
    clauses: [
      "We use your information to prepare personalized quotations, deliver contracted web, mobile, cloud, or AI services, manage invoices and support tickets in the Client Portal, and communicate project updates.",
      "We never sell or rent your personal data to third parties.",
    ],
  },
  {
    id: "cookies-analytics",
    number: "03",
    title: "Cookies & Analytics",
    clauses: [
      "We use essential cookies for authentication, security, and remembering your cookie preference.",
      "Google Analytics (GA4) loads on production only after you explicitly accept cookies. Advertising features and personalization remain disabled, we never send personal contact details (emails, phone numbers, or messages) to Analytics, and you may withdraw consent anytime via Cookie Preferences in the footer.",
    ],
  },
  {
    id: "third-party-providers",
    number: "04",
    title: "Third-Party Service Providers",
    clauses: [
      "We rely on trusted infrastructure providers—including cloud hosting, PostgreSQL database hosting, transactional email (Resend), and payment processing (Razorpay)—strictly to operate our platform and deliver your project.",
    ],
  },
  {
    id: "security-retention",
    number: "05",
    title: "Data Security & Retention",
    clauses: [
      "We apply industry-standard encryption in transit (HTTPS/SSL), hashed passwords, and role-based access controls.",
      "We retain project and quotation records only as long as necessary to fulfill our services or comply with applicable laws.",
    ],
  },
  {
    id: "your-rights",
    number: "06",
    title: "Your Rights & Contact",
    clauses: [
      "You may request access to, correction of, or deletion of your personal data at any time by emailing hello@webspark360.com.",
      "WebSpark360 operates from Noida, Uttar Pradesh, India.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <Intro
        eyebrow="LEGAL"
        title="Privacy Policy"
        description="Last updated: December 2026 · WebSpark360 (Noida, Uttar Pradesh, India)"
      />
      <PolicyHoverExplorer
        sections={SECTIONS}
        footerText="Questions? Email"
        footerLink={{ label: "Read Terms of Service →", href: "/terms" }}
      />
    </>
  );
}
