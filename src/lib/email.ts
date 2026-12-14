import type { Lead } from "@prisma/client";
import { Resend } from "resend";
import { z } from "zod";

export async function sendLeadEmails(
  lead: Lead,
  inbox: string,
  planName?: string,
) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !z.email().safeParse(inbox).success) {
    console.warn(
      "Quote saved without email. Check Resend and the enquiry inbox.",
      lead.id,
    );
    return;
  }
  const resend = new Resend(key);
  const from = process.env.RESEND_FROM_EMAIL || "WebSpark360 <" + inbox + ">";
  const messages = [
    {
      from,
      to: lead.email,
      replyTo: inbox,
      subject: "We received your quote request | WebSpark360",
      text: [
        "Hi " + lead.name + ",",
        "Thank you for contacting WebSpark360. We received your request" +
          (planName ? " for the " + planName + " plan" : "") +
          ".",
        "We’ll review your requirements and contact you about next steps. If you have anything to add, reply to this email.",
        "Team WebSpark360",
      ].join("\n\n"),
    },
    {
      from,
      to: inbox,
      replyTo: lead.email,
      subject: "New quote request | WebSpark360",
      text: Object.entries({
        Name: lead.name,
        Email: lead.email,
        Phone: lead.phone,
        Company: lead.company,
        "Business type": lead.businessType,
        Service: lead.serviceInterest,
        Plan: planName,
        Budget: lead.budget,
        Source: lead.source,
        "Project details": lead.message,
      })
        .map(([label, value]) => label + " — " + (value || "Unspecified"))
        .join("\n"),
    },
  ];
  const results = await Promise.allSettled(
    messages.map((message, i) =>
      resend.emails.send(message, {
        idempotencyKey: "lead-" + lead.id + "-" + i,
      }),
    ),
  );
  results.forEach((result, i) => {
    if (result.status === "rejected" || result.value.error)
      console.error(
        "Quote email failed",
        lead.id,
        i === 0 ? "visitor" : "inbox",
        result.status === "rejected" ? "transport" : result.value.error?.name,
      );
  });
}
