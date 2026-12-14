import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { quoteDefaults, findQuote } from "@/lib/quote-data";
import { websitePlans } from "@/lib/catalog";
import { idSchema, type PackageOption } from "@/lib/quotation";
import { QuoteEditor } from "@/components/admin/QuoteEditor";

export default async function Editor({
  searchParams,
}: {
  searchParams: Promise<{ lead?: string; draft?: string }>;
}) {
  await requireRole(["ADMIN", "SALES"]);
  const query = await searchParams;
  const args = idSchema.optional().safeParse(query.draft);
  const source = idSchema.optional().safeParse(query.lead);
  if (!args.success || !source.success) notFound();
  const draft = args.data ? await findQuote(args.data) : null;
  if (args.data && (!draft || draft.status !== "DRAFT")) notFound();
  const leadId = draft?.leadId || source.data;
  const [lead, plans, defaults] = await Promise.all([
    leadId ? prisma.lead.findUnique({ where: { id: leadId } }) : null,
    websitePlans(),
    quoteDefaults(),
  ]);
  if (leadId && !lead) notFound();
  const options: PackageOption[] = plans.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    deliveryMinDays: p.deliveryMin,
    deliveryMaxDays: p.deliveryMax,
    deliveryOpenEnded: p.deliveryOpenEnded,
    scope: [
      p.description,
      ...p.features.filter((f) => f !== p.scope),
      p.revisionRounds + " revision rounds",
      p.supportDays + " days of support",
    ].join("\n"),
    structure: p.scope,
  }));
  const initial = {
    id: draft?.id,
    version: draft?.updatedAt.toISOString(),
    leadId,
    email: draft?.email ?? lead?.email ?? "",
    contact: draft?.contact ?? lead?.name ?? "",
    title: draft?.title ?? "",
    company: draft?.company ?? lead?.company ?? "",
    phone: draft?.phone ?? lead?.phone ?? "",
    address: draft?.address ?? "",
    planId:
      draft?.planId ?? plans.find((p) => p.slug === lead?.planSlug)?.id ?? "",
    scope: draft?.scope ?? "",
    structure: draft?.structure ?? "",
    deliveryMinDays: draft?.deliveryMinDays ?? 0,
    deliveryMaxDays: draft?.deliveryMaxDays ?? 0,
    deliveryOpenEnded: draft?.deliveryOpenEnded ?? false,
    notes: draft?.notes ?? "",
    validity: draft
      ? Math.floor(
          (draft.validUntil.getTime() - draft.issueDate.getTime()) / 86400000,
        )
      : defaults.validity,
    items:
      draft?.items.map(({ description, qty, amount }) => ({
        description,
        qty,
        amount,
      })) ?? [],
  };
  return (
    <div className="space-y-6">
      <h1 className="section-title">
        {draft ? "Edit " + draft.ref : "New quotation"}
      </h1>
      {lead && (
        <div className="rounded-card border border-ink bg-sun p-5">
          <strong>
            Lead · {lead.serviceInterest || lead.name} · {lead.budget}
          </strong>
          <p className="mt-1 whitespace-pre-line">{lead.message}</p>
        </div>
      )}
      <QuoteEditor initial={initial} plans={options} split={defaults.split} />
    </div>
  );
}
