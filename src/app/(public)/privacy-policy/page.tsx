import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | WebSpark360",
  description: "Privacy Policy for WebSpark360.",
};

export default function PrivacyPolicyPage() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold text-navy">Privacy Policy</h1>
        <p className="text-sm text-slate-500">Last updated: {new Date().getFullYear()}</p>
        <p className="text-slate-700 leading-relaxed">
          WebSpark360 respects your privacy. We collect only the information you provide when
          requesting a quote, registering for the client portal, or communicating with our team.
        </p>
        <p className="text-slate-700 leading-relaxed">
          We never sell your personal data to third parties. For privacy inquiries, contact{" "}
          <a href="mailto:hello@webspark360.com" className="text-electric hover:underline">
            hello@webspark360.com
          </a>.
        </p>
      </div>
    </section>
  );
}
