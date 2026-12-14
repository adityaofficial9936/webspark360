import { z } from "zod";

const single = z
  .string()
  .trim()
  .max(180)
  .regex(/^[^\r\n]*$/);
const required = single.min(1);
const positive = z.number().int().positive();
export const splitSchema = z
  .tuple([positive, positive, positive])
  .refine((values) => values.reduce((a, b) => a + b, 0) === 100);
export const itemSchema = z.object({
  description: required,
  qty: positive.max(10000),
  amount: z.number().int().min(0).max(999999999),
});
export type Line = z.infer<typeof itemSchema>;
export type Split = z.infer<typeof splitSchema>;
export const idSchema = z.string().min(1).max(120);
export const draftSchema = z
  .object({
    id: idSchema.optional(),
    version: z.iso.datetime().optional(),
    leadId: idSchema.optional(),
    planId: idSchema,
    company: single,
    contact: required,
    title: single,
    address: z.string().trim().max(800),
    phone: single.max(30),
    email: z.email().max(254).toLowerCase(),
    scope: z.string().trim().min(1).max(8000),
    structure: z.string().trim().min(1).max(8000),
    notes: z.string().trim().max(4000),
    deliveryMinDays: positive.max(3650),
    deliveryMaxDays: positive.max(3650),
    deliveryOpenEnded: z.boolean(),
    validity: positive.max(999),
    items: z.array(itemSchema).min(1).max(50),
  })
  .refine((d) => d.deliveryMaxDays >= d.deliveryMinDays, {
    message: "Maximum delivery must be at least the minimum",
    path: ["deliveryMaxDays"],
  });
export type Draft = z.infer<typeof draftSchema>;
export const formatINR = (amount: number) =>
  "₹" + amount.toLocaleString("en-IN");
export function calculate(items: Line[], split: Split) {
  const total = items.reduce((sum, item) => sum + item.qty * item.amount, 0);
  let remaining = total;
  const milestones = split.map((percent, position) => {
    const amount =
      position === split.length - 1
        ? remaining
        : Math.round((total * percent) / 100);
    remaining -= amount;
    return {
      label: ["Advance", "Development complete", "Before launch"][position],
      position,
      percent,
      amount,
    };
  });
  return { total, milestones };
}
export function validity(issue: Date, days: number) {
  const midnight = new Date(issue.getTime() + 330 * 60000);
  midnight.setUTCHours(0, 0, 0, 0);
  return new Date(midnight.getTime() + (days + 1) * 86400000 - 330 * 60000 - 1);
}
export const dateLabel = (date: Date) =>
  date.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export function timeline(
  q: Pick<Draft, "deliveryMinDays" | "deliveryMaxDays" | "deliveryOpenEnded">,
) {
  return (
    q.deliveryMinDays +
    "–" +
    q.deliveryMaxDays +
    (q.deliveryOpenEnded ? "+" : "") +
    " working days"
  );
}
export type PackageOption = Pick<
  Draft,
  | "scope"
  | "structure"
  | "deliveryMinDays"
  | "deliveryMaxDays"
  | "deliveryOpenEnded"
> & { id: string; name: string; price: number; slug: string };
