import { SERVICES } from "@/config/services";
import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendLeadEmails } from "@/lib/email";
import { attribution, quoteSchema } from "@/lib/quote";

const requestSchema = quoteSchema.extend({ campaign: attribution.optional() });
const windowMs = 10 * 60 * 1000;
const attempts = new Map<string, { count: number; until: number }>();
function limited(ip: string) {
  const now = Date.now();
  const hit = attempts.get(ip);
  if (hit && hit.until > now) return ++hit.count > 5;
  if (attempts.size >= 10000) {
    for (const [key, value] of attempts)
      if (value.until <= now) attempts.delete(key);
    if (attempts.size >= 10000) return true;
  }
  attempts.set(ip, { count: 1, until: now + windowMs });
  return false;
}

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip))
    return failure("Too many attempts. Please try again in ten minutes.", 429);
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return failure("Expected JSON.", 415);
  if (Number(req.headers.get("content-length")) > 32768)
    return failure("Request too large.", 413);
  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return failure(parsed.error.issues[0].message, 400);
  const { website, campaign, planSlug, serviceInterest, ...values } =
    parsed.data;
  if (website) return NextResponse.json({ success: true });

  try {
    // This public form accepts guests and all recognized signed-in roles.
    const session = await auth();
    if (session && !Object.values(Role).includes(session.user.role))
      return failure("Invalid session.", 403);
    const [plan, service, inbox, recent] = await Promise.all([
      planSlug
        ? prisma.plan.findFirst({
            where: {
              slug: planSlug,
              isActive: true,
              billingType: "ONE_TIME",
              service: { isActive: true, slug: "website-development" },
            },
            select: { name: true, service: { select: { title: true } } },
          })
        : null,
      serviceInterest
        ? prisma.service.findFirst({
            where: { title: serviceInterest, isActive: true },
            select: { title: true },
          })
        : null,
      prisma.setting.findUnique({ where: { key: "email" } }),
      prisma.lead.count({
        where: {
          email: values.email,
          createdAt: { gte: new Date(Date.now() - windowMs) },
        },
      }),
    ]);
    if (recent >= 3)
      return failure(
        "We already received several requests. Please try again in ten minutes.",
        429,
      );
    const selectedTitle = service?.title ??
      SERVICES.find((item) => item.title === serviceInterest)?.title;
    if (
      (planSlug && !plan) ||
      (serviceInterest && !selectedTitle) ||
      (plan && selectedTitle && plan.service?.title !== selectedTitle)
    )
      return failure(
        "Please choose an available plan and a matching service.",
        400,
      );

    const lead = await prisma.lead.create({
      data: {
        ...values,
        planSlug: planSlug || null,
        serviceInterest: selectedTitle || plan?.service?.title || null,
        source: JSON.stringify({ page: "/contact", ...campaign }),
      },
    });
    // A mail provider failure must never prompt the visitor to create a duplicate lead.
    await sendLeadEmails(lead, inbox?.value || "", plan?.name).catch(() => {
      console.error("Quote email unavailable", lead.id);
    });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    console.error("Unable to save quote request");
    return failure("We couldn't save your request. Please try again.", 500);
  }
}
