"use server";
import {clientAccount,invite} from "@/lib/clients"
import {branded,siteUrl} from "@/lib/email"
import {acceptedMail,invoiceMail} from "@/lib/billing"
import { z } from "zod";
import { Resend } from "resend";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  calculate,
  dateLabel,
  draftSchema,
  formatINR,
  idSchema,
  timeline,
  validity,
} from "@/lib/quotation";
import {
  findQuote,
  snapshot,
  snapshotSchema,
  type FullQuote,
} from "@/lib/quote-data";
import { quotePDF } from "@/lib/quote-pdf";

const transaction = { maxWait: 15000, timeout: 30000 };
function refresh() {
  revalidatePath("/admin", "layout");
}
export async function saveDraft(
  payload: unknown,
): Promise<{ error: string } | { id: string }> {
  await requireRole(["ADMIN", "SALES"]);
  const parsed = draftSchema.safeParse(payload);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue.path.join(" ") + " — " + issue.message };
  }
  const { id, version, items, validity: days, ...fields } = parsed.data;
  const [plan, defaults] = await Promise.all([
    prisma.plan.findFirst({
      where: { id: fields.planId, isActive: true, billingType: "ONE_TIME" },
      select: { name: true },
    }),
    snapshot(),
  ]);
  if (!plan) return { error: "Select an active one-time plan." };
  const { total, milestones } = calculate(items, defaults.split);
  if (total > 999999999 || milestones.some((m) => m.amount < 1))
    return {
      error:
        "Check the total. Each payment must be at least ₹1 and the total must be below ₹1 billion.",
    };
  const now = new Date();
  const children = {
    items: { create: items.map((item, position) => ({ ...item, position })) },
    milestones: { create: milestones },
  };
  const values = {
    ...fields,
    planName: plan.name,
    total,
    snapshot: defaults.content,
  };
  try {
    const saved = await prisma.$transaction(async (tx) => {
      if (id) {
        if (!version) throw new Error("Missing version");
        const draft = await tx.quote.findUniqueOrThrow({
          where: { id },
          select: { issueDate: true },
        });
        const until = validity(draft.issueDate, days);
        if (until < now) throw new Error("Expired");
        return tx.quote.update({
          where: {
            id,
            status: "DRAFT",
            sendingAt: null,
            validUntil: { gte: now },
            updatedAt: new Date(version),
          },
          data: {
            ...values,
            validUntil: until,
            items: { deleteMany: {}, ...children.items },
            milestones: { deleteMany: {}, ...children.milestones },
          },
        });
      }
      const year = new Date(now.getTime() + 330 * 60000).getUTCFullYear();
      const sequence = await tx.quoteSequence.upsert({
        where: { year },
        create: { year, last: 1 },
        update: { last: { increment: 1 } },
      });
      const ref = "WS-Q-" + year + "-" + String(sequence.last).padStart(4, "0");
      return tx.quote.create({
        data: {
          ...values,
          ...children,
          ref,
          issueDate: now,
          validUntil: validity(now, days),
        },
      });
    }, transaction);
    refresh();
    return { id: saved.id };
  } catch {
    return {
      error:
        "Could not save. Check the validity and linked records, then reload if this draft has changed.",
    };
  }
}

async function send(q: FullQuote) {
  const key = process.env.RESEND_API_KEY;
  if (!key)
    return "Configure Resend before sending. You can still download the PDF.";
  const business = snapshotSchema.parse(q.snapshot);
  const client=await clientAccount(q.email,q.contact,q.phone)
  if(!client)return "This address belongs to a disabled or staff account."
  const pdf = await quotePDF(q);
        const text= [
          `Dear ${q.contact},`,
          `Thank you for considering ${business.siteName}. Please find your personalized ${q.planName} quotation attached.`,
          `Investment: ${formatINR(q.total)}\nDelivery: ${timeline(q)} after the advance and receipt of required materials\nValid through: ${dateLabel(q.validUntil)} (India time)`,
          q.milestones
            .map(
              (m) => m.label + " · " + m.percent + "% · " + formatINR(m.amount),
            )
            .join("\n"),
          "Please review the scope and payment schedule. To proceed, sign in and accept online or return the signed acceptance page.",siteUrl+"/portal/quotes",
          business.siteName + "\n" + business.phone + " · " + business.email,
        ].join("\n\n");

  const now = new Date();
  const locked = await prisma.quote.updateMany({
    where: {
      id: q.id,
      status: "DRAFT",
      updatedAt: q.updatedAt,
      validUntil: { gte: now },
      OR: [
        { sendingAt: null },
        { sendingAt: { lt: new Date(now.getTime() - 300000) } },
      ],
    },
    data: { sendingAt: now },
  });
  if (!locked.count) return "The quote has changed or is already being sent.";
  const where = { id: q.id, status: "DRAFT" as const, sendingAt: now };
  try {
    const response = await new Resend(key).emails.send(
      {
        from:
          process.env.RESEND_FROM_EMAIL ||
          business.siteName + " <" + business.email + ">",
        to: q.email,
        replyTo: business.email,
        subject:
          q.ref + " · " + q.planName + " quotation from " + business.siteName,
text,html:branded(q.ref+" · Quotation",text),
        attachments: [{ filename: q.ref + ".pdf", content: pdf }],
      },
      { idempotencyKey: "quotation-" + q.ref + "-" + q.id },
    );
    if (response.error || !response.data) throw new Error("Send failed");
    await prisma.quote.update({
      where,
      data: {
        status: "SENT",
clientId:client.id, sentAt: new Date(),
        emailId: response.data.id,
        sendingAt: null,
      },
    });
  } catch {
    await prisma.quote.updateMany({ where, data: { sendingAt: null } });
    return "Send could not be confirmed. Check Resend before retrying.";
  }
  if(!client.verifiedAt)await invite(client)
}

async function convert(q: FullQuote) {
  const client=await clientAccount(q.email,q.contact,q.phone)
  if(!client || (q.clientId && q.clientId!==client.id))return "Check the active client email."
  const invoices=await prisma.$transaction(async (tx) => {
    const plan = q.planId
      ? await tx.plan.findUnique({
          where: { id: q.planId },
          select: { serviceId: true },
        })
      : null;
    const project = await tx.project.create({
      data: {
        title: q.planName + " · " + (q.company || q.contact),
        clientId: client.id,
        serviceId: plan?.serviceId,
        notes: [q.scope, q.structure, q.notes].filter(Boolean).join("\n\n"),
        files: [],
      },
    });
    await tx.quote.update({
      where: { id: q.id, status: "ACCEPTED", AND: { projectId: null } },
      data: { clientId: client.id, projectId: project.id },
    });
    for (const m of q.milestones) {
      await tx.quoteMilestone.update({
        where: { id: m.id, AND: { invoiceId: null } },
        data: {
          invoice: {
            create: {
              projectId: project.id,
              clientId: client.id,
              amount: m.amount,
              dueDate: m.position === 0 ? new Date() : null,
            },
          },
        },
      });
    }
    if (q.leadId)
      await tx.lead.update({
        where: { id: q.leadId },
        data: { status: "WON" },
      });
  return tx.invoice.findMany({where:{projectId:project.id}})
  }, transaction);
  if(!client.verifiedAt&&!q.sentAt)await invite(client)
  for(const invoice of invoices)await invoiceMail(invoice,client.email)
}

export async function quoteAction(payload: unknown) {
  await requireRole(["ADMIN", "SALES"]);
  const parsed = z
    .object({
      id: idSchema,
      version: z.iso.datetime(),
      op: z.enum(["send", "accept", "reject", "convert"]),
    })
    .safeParse(payload);
  if (!parsed.success) return { error: "Invalid quotation action." };
  const { id, op, version } = parsed.data;
  const quote = await findQuote(id);
  if (!quote || quote.updatedAt.toISOString() !== version)
    return {
      error: "Quotation updated or expired. Refresh to see its current status.",
    };
  try {
    if (op === "send") {
      if (quote.status !== "DRAFT")
        return { error: "Only a draft can be sent." };
      const error = await send(quote);
      if (error) return { error };
    } else if (op === "convert") {
      if (quote.status !== "ACCEPTED" || quote.projectId)
        return { error: "Select an accepted, unconverted quotation." };
      const error = await convert(quote);
      if (error) return { error };
    } else {
      const now = new Date();
      const updated=await prisma.quote.update({
        where: {
          id,
          status: { in: ["DRAFT", "SENT"] },
          updatedAt: quote.updatedAt,
          sendingAt: null,
          validUntil: { gte: now },
        },
        data: {
          status: op === "accept" ? "ACCEPTED" : "REJECTED",
          decidedAt: now,
        },
      });
    if(op==="accept")await acceptedMail(updated)
    }
    refresh();
    return { success: true };
  } catch {
    return {
      error:
        "Could not apply this change. Refresh and check the current quotation status.",
    };
  }
}
