import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  type Catalog,
  planScope,
  planSummary,
  commonFeatures,
  delivery,
  mailbox,
  money,
} from "@/lib/catalog";

export function PricingCards({ plans }: { plans: Catalog["plans"] }) {
  const included = commonFeatures(plans);
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {plans.map((plan) => (
        <Card
          key={plan.id}
          hoverable={!plan.isPopular}
          variant={plan.isPopular ? "white" : "white"}
          className={`flex flex-col gap-4 ${
            plan.isPopular ? "border-accent ring-1 ring-accent shadow-md" : ""
          }`}
        >
          <div className="min-h-7">
            {plan.isPopular && <Badge>Most Popular</Badge>}
          </div>
          <h3 className="text-2xl font-bold">{plan.name}</h3>
          <p className="min-h-12">{planSummary(plan)}</p>
          <div className="border-y-2 border-ink py-4">
            <p className="text-sm font-semibold">
              {plan.isStartingFrom ? "Starting price" : "One-time price"}
            </p>
            <strong className="font-heading text-4xl">
              {money(plan.price)}
              {plan.isStartingFrom ? "+" : ""}
            </strong>
          </div>
          <ul className="space-y-1 text-sm font-semibold">
            <li>{delivery(plan)}</li>
            <li>{plan.supportDays} days of support</li>
            <li>{plan.revisionRounds} revision rounds</li>
            <li>Mailbox setup · {mailbox(plan.mailboxes)}</li>
          </ul>
          <p className="mb-3 text-sm leading-relaxed">
            {planScope(plan, included)}
          </p>
          <Button
            variant={plan.isPopular ? "secondary" : "default"}
            asChild
            className="mt-auto"
          >
            <Link href={`/contact?plan=${encodeURIComponent(plan.slug)}`}>
              Get this plan
            </Link>
          </Button>
        </Card>
      ))}
    </div>
  );
}
