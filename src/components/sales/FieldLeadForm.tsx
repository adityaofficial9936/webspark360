"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, MapPin, Send, Sparkles } from "lucide-react";
import { submitFieldLead } from "@/actions/sales-leads";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const BUSINESS_TYPES = [
  "Restaurant / Cafe",
  "Real Estate",
  "Retail / Showroom",
  "E-commerce / D2C Brand",
  "Healthcare / Clinic / Gym",
  "Education / Academy",
  "Manufacturing / Engineering",
  "Startup / SaaS",
  "Local Service Business",
  "Other",
];

const SERVICE_OPTIONS = [
  "Website Development",
  "Mobile App Development",
  "Shopify & E-commerce",
  "Custom Software / Portal",
  "CRM & Chatbots",
  "AI & Automation",
  "UI/UX Design",
  "SEO & Growth",
  "Cloud Services",
];

export interface PlanChoice {
  slug: string;
  name: string;
  price: number;
  isStartingFrom: boolean;
}

export function FieldLeadForm({
  plans,
  initialPlan,
  initialService,
}: {
  plans: PlanChoice[];
  initialPlan?: string;
  initialService?: string;
}) {
  const matchedPlan = initialPlan
    ? plans.find((p) => p.slug === initialPlan)
    : undefined;
  const matchedService = initialService
    ? SERVICE_OPTIONS.find((s) =>
        s.toLowerCase().includes(initialService.toLowerCase().split(" ")[0]),
      )
    : undefined;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0]);
  const [location, setLocation] = useState("Noida");
  const [services, setServices] = useState<string[]>([
    matchedService || "Website Development",
  ]);
  const [planSlug, setPlanSlug] = useState(matchedPlan?.slug || "");
  const [budget, setBudget] = useState(
    matchedPlan
      ? `₹${matchedPlan.price.toLocaleString("en-IN")}${matchedPlan.isStartingFrom ? "+" : ""} (${matchedPlan.name})`
      : "",
  );
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState("");

  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function toggleService(service: string) {
    setServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service],
    );
  }

  function handlePlanChange(slug: string) {
    setPlanSlug(slug);
    const chosen = plans.find((p) => p.slug === slug);
    if (chosen) {
      setBudget(
        `₹${chosen.price.toLocaleString("en-IN")}${chosen.isStartingFrom ? "+" : ""} (${chosen.name})`,
      );
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const res = await submitFieldLead({
        name,
        phone,
        email,
        company,
        businessType,
        location,
        services,
        planSlug,
        budget,
        message,
        notes,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSubmitted(true);
    });
  }

  function resetForm() {
    setName("");
    setPhone("");
    setEmail("");
    setCompany("");
    setBusinessType(BUSINESS_TYPES[0]);
    setLocation("Noida");
    setServices(["Website Development"]);
    setPlanSlug("");
    setBudget("");
    setMessage("");
    setNotes("");
    setError("");
    setSubmitted(false);
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl rounded-card border border-success/30 bg-bg p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-heading text-2xl font-bold text-text">
          Client requirement saved!
        </h2>
        <p className="mt-2 text-sm text-muted">
          The lead has been logged under your account and is now visible in both{" "}
          <strong>My Leads</strong> and the Admin dashboard.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={resetForm}>Add Another Client Lead</Button>
          <Button asChild variant="outline">
            <Link href="/sales/leads">View My Leads</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/sales/plans">Show Plans to Client</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-card border border-border bg-bg p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            Field Intake Form
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-text sm:text-3xl">
            Capture Client Requirement
          </h1>
          <p className="mt-1 text-sm text-muted">
            Log details from your client meeting — restaurant, real estate, retail, or any business.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/sales/plans">Open Plans &amp; Pitch</Link>
        </Button>
      </div>

      {error && (
        <div className="rounded-btn border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* 1. Client Details */}
      <div className="space-y-4">
        <h2 className="font-heading text-base font-bold text-text">
          1. Client &amp; Business Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Owner / Contact Name *"
            placeholder="e.g. Rajesh Sharma"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Mobile Number (10 digits) *"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="9876543210"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            required
          />
          <Input
            label="Business / Brand Name"
            placeholder="e.g. Spice Garden Restaurant"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
          <Input
            label="Email Address (optional)"
            type="email"
            placeholder="owner@business.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Select
            label="Business Type *"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
          >
            {BUSINESS_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <div className="relative">
            <Input
              label="Location / Area"
              placeholder="e.g. Sector 62, Noida"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <MapPin className="pointer-events-none absolute right-3 top-[38px] h-4 w-4 text-muted" />
          </div>
        </div>
      </div>

      {/* 2. Requirements (Multi-select) */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-heading text-base font-bold text-text">
            2. What does the client need? *
          </h2>
          <span className="text-xs text-muted">
            Select all that apply ({services.length} selected)
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SERVICE_OPTIONS.map((service) => {
            const active = services.includes(service);
            return (
              <button
                key={service}
                type="button"
                onClick={() => toggleService(service)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-150 sm:text-sm ${
                  active
                    ? "border-accent bg-accent text-white shadow-sm"
                    : "border-border bg-bg-soft text-text/80 hover:border-accent/40 hover:text-accent"
                }`}
              >
                {active ? "✓ " : ""}
                {service}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Plan & Budget */}
      <div className="space-y-4">
        <h2 className="font-heading text-base font-bold text-text">
          3. Suggested Plan &amp; Budget
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Interested Plan"
            value={planSlug}
            onChange={(e) => handlePlanChange(e.target.value)}
          >
            <option value="">Not decided yet</option>
            {plans.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} — ₹{p.price.toLocaleString("en-IN")}
                {p.isStartingFrom ? "+" : ""}
              </option>
            ))}
          </Select>
          <Input
            label="Client Budget / Range"
            placeholder="e.g. ₹15,000 – ₹25,000 or Not sure"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>
      </div>

      {/* 4. Notes & Requirements */}
      <div className="space-y-4">
        <h2 className="font-heading text-base font-bold text-text">
          4. Meeting Notes &amp; Specific Requirements
        </h2>
        <Textarea
          label="Client Requirements (optional)"
          rows={4}
          placeholder="e.g. Needs online menu + table booking, WhatsApp order notifications, Google Maps SEO, and admin dashboard to update prices..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <Textarea
          label="Private Follow-up Notes (internal)"
          rows={2}
          placeholder="e.g. Best time to call tomorrow after 5 PM, owner interested in Starter vs Professional plan..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" size="lg" disabled={pending}>
          <Send className="h-4 w-4" />
          {pending ? "Saving Lead..." : "Submit Client Requirement"}
        </Button>
        <Button asChild type="button" variant="outline" size="lg">
          <Link href="/sales">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
