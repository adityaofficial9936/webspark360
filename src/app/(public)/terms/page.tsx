import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | WebSpark360",
  description: "Terms of Service for WebSpark360.",
};

export default function TermsPage() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold text-navy">Terms of Service</h1>
        <p className="text-sm text-slate-500">Last updated: {new Date().getFullYear()}</p>
        <p className="text-slate-700 leading-relaxed">
          By accessing WebSpark360 or engaging our services, you agree to these terms. Project
          scopes, timelines, and deliverables are governed by individual project proposals and
          invoices issued through our platform.
        </p>
      </div>
    </section>
  );
}
