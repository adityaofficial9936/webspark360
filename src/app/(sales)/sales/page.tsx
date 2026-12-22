import Link from "next/link";
import { LeadStatus, Role } from "@prisma/client";
import {
  PlusCircle,
  Presentation,
  ClipboardList,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default async function SalesDashboardPage() {
  const session = await requireRole([Role.SALES, Role.ADMIN]);
  const isAdmin = session.user.role === Role.ADMIN;

  const where = isAdmin ? {} : { salespersonId: session.user.id };

  const [total, newCount, contactedCount, wonCount, recent] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.count({ where: { ...where, status: LeadStatus.NEW } }),
    prisma.lead.count({ where: { ...where, status: LeadStatus.CONTACTED } }),
    prisma.lead.count({ where: { ...where, status: LeadStatus.WON } }),
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        salesperson: { select: { name: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-card border border-border bg-footer-bg p-6 text-white shadow-sm sm:p-8">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-sky-300">
          WebSpark360 · Field Sales Portal
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
          Welcome, {session.user.name || "Team Member"}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-white/75">
          Meet clients, present WebSpark360 plans &amp; live work, and submit project requirements straight from the field.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/sales/new-lead">
              <PlusCircle className="h-4 w-4" />
              New Client Requirement
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/sales/plans">
              <Presentation className="h-4 w-4" />
              Show Plans &amp; Pitch
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/sales/leads">
              <ClipboardList className="h-4 w-4" />
              My Leads
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: isAdmin ? "Total Leads" : "My Total Leads", value: total, tone: "text-text" },
          { label: "New", value: newCount, tone: "text-accent" },
          { label: "Contacted / Follow-up", value: contactedCount, tone: "text-text" },
          { label: "Deals Won", value: wonCount, tone: "text-success" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-card border border-border bg-bg p-5 shadow-sm"
          >
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
              {card.label}
            </p>
            <p className={`mt-2 font-heading text-3xl font-bold ${card.tone}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Leads */}
      <section className="rounded-card border border-border bg-bg p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border">
          <h2 className="font-heading text-lg font-bold text-text">
            Recent Client Requirements
          </h2>
          <Link
            href="/sales/leads"
            className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-muted">
              No client leads logged yet. Tap &ldquo;New Client Requirement&rdquo; after your first meeting.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {recent.map((lead) => (
              <li
                key={lead.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-semibold text-text">
                    {lead.company || lead.name}
                    {lead.businessType && (
                      <span className="ml-2 rounded-full bg-bg-soft px-2 py-0.5 text-xs font-medium text-muted">
                        {lead.businessType}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {lead.serviceInterest}
                    {lead.location ? (
                      <span className="ml-2 inline-flex items-center gap-0.5">
                        <MapPin className="h-3 w-3" /> {lead.location}
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-border bg-bg-soft px-2.5 py-0.5 text-xs font-semibold text-text">
                    {lead.status}
                  </span>
                  <span className="text-xs text-muted">
                    {lead.createdAt.toLocaleDateString("en-IN")}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
