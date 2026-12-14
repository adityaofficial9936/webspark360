import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "WebSpark360 <hello@webspark360.com>";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "hello@webspark360.com";

export async function sendLeadEmails(lead: {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  serviceInterest?: string | null;
  budget?: string | null;
  message: string;
}) {
  if (!resend) {
    console.warn("RESEND_API_KEY not set; skipping lead emails.");
    return;
  }

  await Promise.allSettled([
    resend.emails.send({
      from: FROM_EMAIL,
      to: lead.email,
      subject: "We received your quote request | WebSpark360",
      html: `
        <p>Hi ${lead.name},</p>
        <p>Thank you for reaching out to <strong>WebSpark360</strong>. We have received your inquiry${
          lead.serviceInterest ? ` regarding <strong>${lead.serviceInterest}</strong>` : ""
        } and will get back to you within 24 hours.</p>
        <p>Best regards,<br/>Team WebSpark360</p>
      `,
    }),
    resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `New Lead: ${lead.name} (${lead.serviceInterest || "General"})`,
      html: `
        <h2>New Quote Request</h2>
        <p><strong>Name:</strong> ${lead.name}</p>
        <p><strong>Email:</strong> ${lead.email}</p>
        <p><strong>Phone:</strong> ${lead.phone || "—"}</p>
        <p><strong>Company:</strong> ${lead.company || "—"}</p>
        <p><strong>Service:</strong> ${lead.serviceInterest || "—"}</p>
        <p><strong>Budget:</strong> ${lead.budget || "—"}</p>
        <p><strong>Message:</strong></p>
        <p>${lead.message}</p>
      `,
    }),
  ]);
}
