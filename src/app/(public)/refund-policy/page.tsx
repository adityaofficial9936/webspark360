import type { Metadata } from "next";
import { Intro, meta } from "@/components/sections/Public";
import { PolicyHoverExplorer } from "@/components/sections/PolicyHoverExplorer";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORG_ID,
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";

const REFUND_DESC =
  "Refund and cancellation terms for WebSpark360 website, app, and software projects.";

const BREADCRUMBS = [
  { label: "Home", path: "/" },
  { label: "Refund Policy", path: "/refund-policy" },
];

export const metadata: Metadata = meta(
  "Refund & Cancellation Policy",
  REFUND_DESC,
  "/refund-policy",
);

const SECTIONS = [
  {
    id: "milestone-structure",
    number: "01",
    title: "Milestone-Based Payment Structure",
    clauses: [
      "All WebSpark360 projects follow a transparent milestone schedule (40% advance, 30% on development completion, and 30% prior to launch) as stated in your approved quotation.",
    ],
  },
  {
    id: "cancellation-before-start",
    number: "02",
    title: "Cancellation Before Work Begins",
    clauses: [
      "If you cancel a project in writing before design or development work has commenced and before any third-party purchases are made, your advance payment is eligible for a full refund.",
    ],
  },
  {
    id: "cancellation-during-project",
    number: "03",
    title: "Cancellation During an Active Project",
    clauses: [
      "If a project is cancelled after work has started, we calculate the value of completed milestones, engineering hours spent, and any committed third-party expenses, and deduct those from the refundable balance.",
    ],
  },
  {
    id: "non-refundable-items",
    number: "04",
    title: "Non-Refundable Items",
    clauses: [
      "Completed and approved milestones, domain registrations, hosting subscriptions, email mailbox licenses, paid plugins, and third-party API credits purchased on your behalf are non-refundable.",
    ],
  },
  {
    id: "request-refund",
    number: "05",
    title: "How to Request a Cancellation or Refund",
    clauses: [
      "Email hello@webspark360.com with your project name and quotation reference (e.g., WS-Q-2026-XXXX).",
      "Approved refunds are processed within 7–10 business days to the original payment method.",
    ],
  },
];

export default function RefundPolicyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        path: "/refund-policy",
        name: "Refund & Cancellation Policy | WebSpark360",
        description: REFUND_DESC,
        type: "WebPage",
        breadcrumbPath: "/refund-policy",
        aboutId: ORG_ID,
      }),
      buildBreadcrumbSchema(BREADCRUMBS, "/refund-policy"),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Intro
        eyebrow="LEGAL"
        title="Refund & Cancellation Policy"
        description="Last updated: December 2026 · WebSpark360 (Noida, Uttar Pradesh, India)"
        breadcrumbs={BREADCRUMBS}
      />
      <PolicyHoverExplorer
        sections={SECTIONS}
        footerText="Need help with billing? Email"
        footerLink={{ label: "Read Terms of Service →", href: "/terms" }}
      />
    </>
  );
}
