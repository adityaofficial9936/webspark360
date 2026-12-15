import type { Metadata } from "next";
import Link from "next/link";
import { Intro } from "@/components/sections/Public";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | WebSpark360",
  description:
    "Refund and cancellation terms for WebSpark360 website, app, and software projects.",
  alternates: { canonical: "/refund-policy" },
};

const SECTIONS = [
  {
    title: "1. Milestone-Based Payment Structure",
    body: "All WebSpark360 projects follow a transparent milestone schedule (40% advance, 30% on development completion, and 30% prior to launch) as stated in your approved quotation.",
  },
  {
    title: "2. Cancellation Before Work Begins",
    body: "If you cancel a project in writing before design or development work has commenced and before any third-party purchases are made, your advance payment is eligible for a full refund.",
  },
  {
    title: "3. Cancellation During an Active Project",
    body: "If a project is cancelled after work has started, we calculate the value of completed milestones, engineering hours spent, and any committed third-party expenses, and deduct those from the refundable balance.",
  },
  {
    title: "4. Non-Refundable Items",
    body: "Completed and approved milestones, domain registrations, hosting subscriptions, email mailbox licenses, paid plugins, and third-party API credits purchased on your behalf are non-refundable.",
  },
  {
    title: "5. How to Request a Cancellation or Refund",
    body: "Email hello@webspark360.com with your project name and quotation reference (e.g., WS-Q-2026-XXXX). Approved refunds are processed within 7–10 business days to the original payment method.",
  },
];

export default function RefundPolicyPage() {
  return (
    <>
      <Intro
        eyebrow="LEGAL"
        title="Refund & Cancellation Policy"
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
            Need help with billing? Email{" "}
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
