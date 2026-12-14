import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund Policy | WebSpark360",
  description: "Refund Policy for WebSpark360.",
};

export default function RefundPolicyPage() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold text-navy">Refund Policy</h1>
        <p className="text-sm text-slate-500">Last updated: {new Date().getFullYear()}</p>
        <p className="text-slate-700 leading-relaxed">
          Milestone payments for completed work are non-refundable. If a project is cancelled
          before work begins on a milestone, any unused advance may be refunded at our discretion.
          Contact{" "}
          <a href="mailto:hello@webspark360.com" className="text-electric hover:underline">
            hello@webspark360.com
          </a>{" "}
          for billing questions.
        </p>
      </div>
    </section>
  );
}
