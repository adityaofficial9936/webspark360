import { CatalogPage } from "@/components/admin/CatalogPage";
import { ServicePlanEditor } from "@/components/admin/ServicePlanEditor";
import { requireRole } from "@/lib/auth";
import { editors } from "@/lib/admin-catalog";
import { servicePlans } from "@/lib/service-plans";

export default async function Page() {
  await requireRole(editors("plan"));
  const plans = await servicePlans();
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Service plans</h2>
        <p>Select a service to edit its public starting price, description and deliverables.</p>
        <div className="grid items-start gap-3 lg:grid-cols-2">
          {plans.map((plan) => <ServicePlanEditor key={plan.slug} plan={plan} />)}
        </div>
      </section>
      <CatalogPage kinds={["plan", "planFeatureRow"]} />
    </div>
  );
}
