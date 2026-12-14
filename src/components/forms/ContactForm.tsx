"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  company: z.string().optional(),
  serviceInterest: z.string().optional(),
  budget: z.string().optional(),
  message: z.string().min(10, "Please describe your project (at least 10 characters)"),
  website: z.string().optional(), // honeypot
});

type ContactValues = z.infer<typeof contactSchema>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function ContactForm({ services }: { services: string[] }) {
  const searchParams = useSearchParams();
  const defaultService = searchParams.get("service") || searchParams.get("plan") || "";
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      serviceInterest: defaultService,
    },
  });

  async function onSubmit(values: ContactValues) {
    setServerError(null);
    const utmSource = searchParams.get("utm_source");
    const source = utmSource
      ? `utm:${utmSource}`
      : typeof window !== "undefined"
      ? window.location.pathname
      : "/contact";

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, source }),
    });

    const data = await res.json();
    if (!res.ok) {
      setServerError(data.error || "Something went wrong. Please try again.");
      return;
    }

    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "generate_lead", {
        event_category: "engagement",
        event_label: values.serviceInterest || "General",
      });
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-4 text-xl font-bold text-navy">Thank you! Your request is received.</h3>
        <p className="mt-2 text-sm text-slate-600">
          We have sent a confirmation to your email and will get back to you within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      {/* Honeypot field */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        {...register("website")}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Full Name *</label>
          <input
            type="text"
            {...register("name")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-electric focus:outline-none"
            placeholder="Aarav Mehta"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Email *</label>
          <input
            type="email"
            {...register("email")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-electric focus:outline-none"
            placeholder="you@company.com"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Phone / WhatsApp</label>
          <input
            type="tel"
            {...register("phone")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-electric focus:outline-none"
            placeholder="+91 98765 43210"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Company</label>
          <input
            type="text"
            {...register("company")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-electric focus:outline-none"
            placeholder="Acme Pvt Ltd"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Service Interested In</label>
          <select
            {...register("serviceInterest")}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-electric focus:outline-none"
          >
            <option value="">Select a service...</option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Budget Range</label>
          <select
            {...register("budget")}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-electric focus:outline-none"
          >
            <option value="">Select budget...</option>
            <option value="Under ₹25,000">Under ₹25,000</option>
            <option value="₹25,000 – ₹60,000">₹25,000 – ₹60,000</option>
            <option value="₹60,000 – ₹1,50,000">₹60,000 – ₹1,50,000</option>
            <option value="₹1,50,000+">₹1,50,000+</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Project Details *</label>
        <textarea
          rows={4}
          {...register("message")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-electric focus:outline-none"
          placeholder="Tell us about your goals, timeline, and key features..."
        />
        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-electric py-2.5 text-base font-semibold text-white hover:bg-electric/90"
      >
        {isSubmitting ? "Sending..." : "Get a Free Quote"}
      </Button>
    </form>
  );
}
