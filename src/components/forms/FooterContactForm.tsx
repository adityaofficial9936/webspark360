"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { trackGenerateLead, trackQuoteRequest } from "@/lib/analytics";

const BUDGET_OPTIONS = [
  "Not sure yet",
  "₹7,999 (Starter)",
  "₹13,999 (Professional)",
  "₹22,999+ (Premium)",
  "₹34,999+ (Elite)",
];

export function FooterContactForm({ services }: { services: string[] }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    serviceInterest: "",
    budget: "Not sure yet",
    message: "",
    consent: false,
    website: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.consent) {
      setError("Please accept the Privacy Policy to submit.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${form.firstName} ${form.lastName}`.trim(),
          email: form.email,
          phone: form.phone,
          company: form.company,
          serviceInterest: form.serviceInterest,
          budget: form.budget,
          message: form.message,
          source: "footer-form",
          website: form.website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please try again.");
        setLoading(false);
        return;
      }
      setSent(true);
      trackGenerateLead({
        source: "footer_form",
        service: form.serviceInterest,
      });
      trackQuoteRequest({
        source: "footer_form",
        service: form.serviceInterest,
        budget: form.budget,
      });
    } catch {
      setError("Network error. Your details are preserved—please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-card border border-border bg-bg p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
        <h3 className="mt-3 font-heading text-xl font-bold text-text">
          Thank you! Enquiry received.
        </h3>
        <p className="mt-2 text-sm text-muted">
          We have sent a confirmation to your email and will reply shortly.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-card border border-border bg-bg p-6 shadow-sm sm:p-8"
    >
      {error && (
        <div className="rounded-btn border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {error}
        </div>
      )}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="First Name *"
          required
          value={form.firstName}
          onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          placeholder="Aarav"
        />
        <Input
          label="Last Name *"
          required
          value={form.lastName}
          onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          placeholder="Mehta"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Email *"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="you@company.com"
        />
        <Input
          label="Mobile *"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          pattern="[0-9]{10}"
          required
          value={form.phone}
          onChange={(e) =>
            setForm({
              ...form,
              phone: e.target.value.replace(/\D/g, "").slice(0, 10),
            })
          }
          placeholder="9876543210"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="Company"
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
          placeholder="Company name"
        />
        <Select
          label="Service needed *"
          required
          value={form.serviceInterest}
          onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })}
        >
          <option value="">Select service...</option>
          {services.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Select
          label="Budget"
          value={form.budget}
          onChange={(e) => setForm({ ...form, budget: e.target.value })}
        >
          {BUDGET_OPTIONS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </Select>
      </div>

      <Textarea
        label="Your Requirements"
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        placeholder="Tell us about your project goals and timeline (optional)..."
      />

      <label className="flex items-start gap-2.5 text-xs text-muted">
        <input
          type="checkbox"
          checked={form.consent}
          onChange={(e) => setForm({ ...form, consent: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-border accent-accent"
        />
        <span>
          I agree to the{" "}
          <Link href="/privacy-policy" className="font-medium text-accent underline">
            Privacy Policy
          </Link>{" "}
          and consent to WebSpark360 contacting me about my enquiry.
        </span>
      </label>

      <Button type="submit" disabled={loading} size="lg" className="w-full sm:w-auto">
        {loading ? "Sending..." : "Submit Enquiry"}
      </Button>
    </form>
  );
}
