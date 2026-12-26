import {copy} from "./catalog";
import {origin} from "./site";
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
      resend.emails.send({...message,html:branded(message.subject,message.text)}, {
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

function escapeHtml(text:string){
return text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")
}
export function branded(title:string,text:string){
return '<div style="background:#f8fafc;padding:24px;color:#0b1220;font:16px/1.6 Arial,sans-serif"><div style="max-width:580px;margin:auto;border:1px solid #e2e8f0;border-radius:16px;padding:24px;background:white"><strong style="font-size:22px;color:#0b1220">WebSpark<span style="color:#0066ff">360</span></strong><h2 style="color:#0b1220">'+escapeHtml(title)+'</h2>'+escapeHtml(text).replaceAll("\n","<br>")+'</div></div>'
}
export const siteUrl=process.env.NEXT_PUBLIC_SITE_URL || origin
export async function notify(to:string|null,title:string,body:string,path:string,key:string){
try{
if(!process.env.RESEND_API_KEY)return false
const {email}=await copy()
const url=new URL(path,siteUrl).href
const text=body+"\n\n"+url
const result=await new Resend(process.env.RESEND_API_KEY).emails.send({
from:process.env.RESEND_FROM_EMAIL || "WebSpark360 <"+email+">",to:to||email,replyTo:email,
subject:title+" | WebSpark360",text,html:branded(title,body).replace("</div></div>",'<p><a style="background:#1b67b2;color:#ffffff;padding:10px 16px;border-radius:8px;text-decoration:none;display:inline-block" href="'+escapeHtml(url)+'">Open WebSpark360</a></p></div></div>')
},{idempotencyKey:key})
if(result.data)return true
}catch{}
console.warn("Notification unavailable",key.split("-")[0]);return false
}
