"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { budgets, quoteSchema, type QuoteValues } from "@/lib/quote";
import { trackGenerateLead, trackQuoteRequest } from "@/lib/analytics";
import { readCampaign } from "./Campaign";

type Props = {
  services: string[];
  plans: { name: string; slug: string; service: string }[];
  initialService: string;
  initialPlan: string;
};

export function ContactForm({
  services,
  plans,
  initialService,
  initialPlan,
}: Props) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QuoteValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: { serviceInterest: initialService, planSlug: initialPlan },
  });
  const service = useWatch({ control, name: "serviceInterest" });
  const options = plans.filter((p) => !service || p.service === service);
  async function onSubmit(values: QuoteValues) {
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, campaign: readCampaign() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(
          data.error || "We couldn't save your request. Please try again.",
        );
        return;
      }
      setSubmitted(true);
      if (res.status === 201) {
        trackGenerateLead({
          source: "contact_page",
          service: values.serviceInterest,
          plan: values.planSlug,
        });
        trackQuoteRequest({
          source: "contact_page",
          service: values.serviceInterest,
          plan: values.planSlug,
          budget: values.budget,
        });
      }
    } catch {
      setError(
        "We couldn't confirm your submission. Check your connection and try again.",
      );
    }
  }

  if (submitted)
    return (
      <div
        role="status"
        className="rounded-card border-2 border-ink bg-sun p-8 shadow-hard"
      >
        <CheckCircle2 size={40} />
        <h2 className="mt-5 text-3xl font-bold">
          Thank you! We received your request.
        </h2>
        <p className="mt-3">
          Our team will review your requirements and follow up using the contact
          details you provided.
        </p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center font-bold underline"
          href="/"
        >
          Back to home
        </Link>
      </div>
    );

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-card border-2 border-ink bg-white p-5 shadow-hard-lg sm:p-8"
    >
      <p className="text-sm">Fields marked * are required.</p>
      <input tabIndex={-1} autoComplete="off" hidden {...register("website")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Full name *"
          required
          autoComplete="name"
          {...register("name")}
          error={errors.name?.message}
        />
        <Input
          label="Email *"
          type="email"
          required
          autoComplete="email"
          {...register("email")}
          error={errors.email?.message}
        />
        <Input
          label="Phone or WhatsApp"
          type="tel"
          autoComplete="tel"
          {...register("phone")}
          error={errors.phone?.message}
        />
        <Input
          label="Company"
          autoComplete="organization"
          {...register("company")}
          error={errors.company?.message}
        />
        <Select
          label="Service"
          {...register("serviceInterest", {
            onChange: () => setValue("planSlug", ""),
          })}
          error={errors.serviceInterest?.message}
        >
          <option value="">Help me choose</option>
          {services.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Select
          label="Plan"
          {...register("planSlug", {
            onChange: (e) => {
              const selected = plans.find((p) => p.slug === e.target.value);
              if (selected) setValue("serviceInterest", selected.service);
            },
          })}
          error={errors.planSlug?.message}
        >
          <option value="">
            {options.length ? "Choose a plan" : "Custom quote"}
          </option>
          {options.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select
          label="Budget range"
          {...register("budget")}
          error={errors.budget?.message}
        >
          <option value="">Select a range</option>
          {budgets.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </Select>
        <Input
          label="Business type"
          placeholder="e.g. Retail store"
          {...register("businessType")}
          error={errors.businessType?.message}
        />
      </div>
      <Textarea
        label="Project details *"
        rows={5}
        required
        maxLength={4000}
        placeholder="What should your customers be able to do? Include any deadlines or features you have in mind."
        {...register("message")}
        error={errors.message?.message}
      />
      <p className="text-sm">
        We’ll use your details to respond to this request.{" "}
        <Link className="underline" href="/privacy-policy">
          Privacy policy
        </Link>
      </p>
      {error && (
        <p
          role="alert"
          className="rounded-input border-2 border-ink bg-sun p-3"
        >
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={isSubmitting}
        size="lg"
        className="w-full"
      >
        {isSubmitting ? "Sending…" : "Get a Free Quote"}{" "}
        <ArrowRight size={18} />
      </Button>
    </form>
  );
}
