"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface PlanItem {
  id: string;
  name: string;
  price: number;
  billingType: "ONE_TIME" | "MONTHLY";
  description: string;
  features: string[];
  isPopular: boolean;
}

export function PricingCards({ plans }: { plans: PlanItem[] }) {
  const [billing, setBilling] = useState<"ALL" | "ONE_TIME" | "MONTHLY">("ALL");

  const filtered =
    billing === "ALL" ? plans : plans.filter((p) => p.billingType === billing);

  return (
    <div>
      <div className="mb-10 flex justify-center">
        <div className="inline-flex rounded-[14px] border-2 border-ink bg-white p-1 shadow-hard">
          {(["ALL", "ONE_TIME", "MONTHLY"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setBilling(type)}
              className={`min-h-11 rounded-input px-2 py-2 text-xs sm:px-4 sm:text-sm font-semibold transition-colors ${
                billing === type
                  ? "bg-coral text-ink border-2 border-ink"
                  : "text-ink/70 hover:text-ink"
              }`}
            >
              {type === "ALL"
                ? "All Plans"
                : type === "ONE_TIME"
                ? "One-Time"
                : "Monthly"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((plan) => (
          <div
            key={plan.id}
            className={`relative flex flex-col justify-between rounded-[20px] border-2 border-ink p-8 ${
              plan.isPopular
                ? "bg-coral text-ink shadow-hard-lg"
                : "bg-white text-ink shadow-hard"
            }`}
          >
            {plan.isPopular && (
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                <Badge variant="sun">Most Popular</Badge>
              </div>
            )}
            <div>
              <h3 className="font-heading text-2xl font-bold text-ink">{plan.name}</h3>
              <p className="mt-2 text-sm text-ink/80">{plan.description}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-heading text-4xl font-bold text-ink">
                  ₹{plan.price.toLocaleString("en-IN")}
                </span>
                <span className="text-sm font-medium text-ink/75">
                  {plan.billingType === "MONTHLY" ? "/month" : "one-time"}
                </span>
              </div>
              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-ink">
                    <Check className="h-4 w-4 shrink-0 text-ink mt-0.5 stroke-[2.5]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Button
              asChild
              variant={plan.isPopular ? "secondary" : "default"}
              className="mt-8 w-full"
            >
              <Link href={`/contact?plan=${encodeURIComponent(plan.name)}`}>
                Get a Free Quote
              </Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
