import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { websitePlans } from "@/lib/catalog";
import { FieldLeadForm } from "@/components/sales/FieldLeadForm";

export default async function NewFieldLeadPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; service?: string }>;
}) {
  await requireRole([Role.SALES, Role.ADMIN]);

  const [plans, params] = await Promise.all([websitePlans(), searchParams]);
  const choices = plans.map((p) => ({
    slug: p.slug,
    name: p.name,
    price: p.price,
    isStartingFrom: p.isStartingFrom,
  }));

  return (
    <div className="mx-auto max-w-4xl">
      <FieldLeadForm
        plans={choices}
        initialPlan={params.plan}
        initialService={params.service}
      />
    </div>
  );
}
