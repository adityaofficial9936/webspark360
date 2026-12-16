import { servicePlans } from "@/lib/service-plans";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { catalogSchemas, editors, type Kind } from "@/lib/admin-catalog";
import { CatalogManager } from "./CatalogManager";

async function records(kind: Kind) {
  const query = {
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  };
  switch (kind) {
    case "service": {
      const [rows, plans] = await Promise.all([prisma.service.findMany(query), servicePlans()]);
      return rows.map((row) => ({
        ...row,
        startingPrice: row.startingPrice ??
          plans.find((plan) => plan.serviceId === row.id)?.startingPrice ?? null,
      }));
    }
    case "plan":
      return prisma.plan.findMany(query);
    case "planFeatureRow":
      return prisma.planFeatureRow.findMany(query);
    case "addOn":
      return prisma.addOn.findMany(query);
    case "carePlan":
      return prisma.carePlan.findMany(query);
    case "termsSection":
      return prisma.termsSection.findMany(query);
    case "infrastructureTerm":
      return prisma.infrastructureTerm.findMany(query);
    case "post":
      return prisma.post.findMany(query);
    case "portfolioItem":
      return prisma.portfolioItem.findMany(query);
    case "testimonial":
      return prisma.testimonial.findMany(query);
  }
}
export async function CatalogPage({ kinds }: { kinds: Kind[] }) {
  const session = await requireRole(editors(kinds[0]));
  const services = await prisma.service.findMany({
    select: { title: true, slug: true, id: true },
    orderBy: { sortOrder: "asc" },
  });
  return (
    <div className="space-y-12">
      {await Promise.all(
        kinds.map(async (kind) => {
          const fields = Object.keys(catalogSchemas[kind].shape);
          const rows = (await records(kind)).map((record) =>
            Object.fromEntries(
              Object.entries(record)
                .filter(([key]) => fields.includes(key) || key === "id")
                .map(([key, v]) => [
                  key,
                  Array.isArray(v)
                    ? v
                        .filter(
                          (line) =>
                            !("scope" in record && line === record.scope),
                        )
                        .join("\n")
                    : String(v ?? ""),
                ]),
            ),
          );
          return (
            <CatalogManager
              key={kind}
              kind={kind}
              fields={fields}
              rows={rows}
              services={services}
              admin={session.user.role === "ADMIN"}
            />
          );
        }),
      )}
    </div>
  );
}
