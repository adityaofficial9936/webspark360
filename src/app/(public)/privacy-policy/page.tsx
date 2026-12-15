import type { Metadata } from "next";
import Link from "next/link";
import { Intro } from "@/components/sections/Public";

export const metadata: Metadata = {
  title: "Privacy Policy | WebSpark360",
  description:
    "How WebSpark360 collects, uses, and protects your personal and project information.",
  alternates: { canonical: "/privacy-policy" },
};

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you request a quotation, submit a contact form, or register for the WebSpark360 Client Portal, we collect the details you provide—such as your name, email address, phone number, company name, service requirements, and project files. Please avoid sending passwords or sensitive financial credentials through public enquiry forms.",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use your information to prepare personalized quotations, deliver contracted web, mobile, cloud, or AI services, manage invoices and support tickets in the Client Portal, and communicate project updates. We never sell or rent your personal data to third parties.",
  },
  {
    title: "3. Cookies & Analytics",
    body: "We use essential session cookies for authentication and security. If Google Analytics is enabled, we collect anonymized usage metrics (such as page views and form submissions) to improve site performance and user experience.",
  },
  {
    title: "4. Third-Party Service Providers",
    body: "We rely on trusted infrastructure providers—including cloud hosting, PostgreSQL database hosting, transactional email (Resend), and payment processing (Razorpay)—strictly to operate our platform and deliver your project.",
  },
  {
    title: "5. Data Security & Retention",
    body: "We apply industry-standard encryption in transit (HTTPS/SSL), hashed passwords, and role-based access controls. We retain project and quotation records only as long as necessary to fulfill our services or comply with applicable laws.",
  },
  {
    title: "6. Your Rights & Contact",
    body: "You may request access to, correction of, or deletion of your personal data at any time by emailing hello@webspark360.com. WebSpark360 operates from Noida, Uttar Pradesh, India.",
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
      <section className="wrap py-12 lg:py-16">
        <div className="max-w-3xl space-y-8">
          {SECTIONS.map((s) => (
            <div key={s.title} className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-text">{s.title}</h2>
              <p className="text-base leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
          <div className="border-t border-border pt-6 text-sm text-muted">
            Questions? Email{" "}
            <a href="mailto:hello@webspark360.com" className="font-semibold text-accent underline">
              hello@webspark360.com
            </a>{" "}
            or{" "}
            <Link href="/terms" className="font-semibold text-accent underline">
              read our Terms of Service →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
