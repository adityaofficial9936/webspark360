"use server";

import { servicePlans, planFields, planKey } from "@/lib/service-plans";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  booleanFields,
  catalogSchemas,
  editors,
  fieldLabel,
  type Kind,
} from "@/lib/admin-catalog";

const input = z
  .object({
    kind: z.enum(Object.keys(catalogSchemas) as [Kind, ...Kind[]]),
    op: z.enum(["save", "delete", "activate", "deactivate", "up", "down"]),
    id: z.string().min(1).max(120).optional(),
  })
  .refine((v) => v.op === "save" || v.id);

export async function changeCatalog(request: unknown, form?: FormData) {
  const parsed = input.safeParse(request);
  if (!parsed.success) return { error: "Invalid operation." };
  const { kind, op, id } = parsed.data;
  await requireRole(op === "delete" ? ["ADMIN"] : editors(kind));

  try {
    if (op === "save") {
      if (!(form instanceof FormData)) return { error: "Missing form." };
      const values = Object.fromEntries(
        Object.keys(catalogSchemas[kind].shape).map((key) => [
          key,
          form.get(key) ?? (booleanFields.includes(key) ? "off" : ""),
        ]),
      );
      // Each branch uses its own schema to keep Prisma's create and update inputs typed.
      switch (kind) {
        case "service": {
          const record = catalogSchemas.service.parse(values);
          if (id) await prisma.service.update({ where: { id }, data: record });
          else await prisma.service.create({ data: record });
          break;
        }
        case "plan": {
          const record = catalogSchemas.plan.parse(values);
          if (id) {
            const previous = await prisma.plan.findUniqueOrThrow({
              where: { id },
              select: { bestFor: true, description: true },
            });
            if (
              previous.description === "Best for " + previous.bestFor + "." &&
              record.description === previous.description
            ) {
              record.description = "Best for " + record.bestFor + ".";
            }
            await prisma.plan.update({ where: { id }, data: record });
          } else await prisma.plan.create({ data: record });
          break;
        }
        case "planFeatureRow": {
          const record = catalogSchemas.planFeatureRow.parse(values);
          if (id)
            await prisma.planFeatureRow.update({ where: { id }, data: record });
          else await prisma.planFeatureRow.create({ data: record });
          break;
        }
        case "addOn": {
          const record = catalogSchemas.addOn.parse(values);
          if (id) await prisma.addOn.update({ where: { id }, data: record });
          else await prisma.addOn.create({ data: record });
          break;
        }
        case "carePlan": {
          const record = catalogSchemas.carePlan.parse(values);
          if (id) await prisma.carePlan.update({ where: { id }, data: record });
          else await prisma.carePlan.create({ data: record });
          break;
        }
        case "termsSection": {
          const record = catalogSchemas.termsSection.parse(values);
          if (id)
            await prisma.termsSection.update({ where: { id }, data: record });
          else await prisma.termsSection.create({ data: record });
          break;
        }
        case "infrastructureTerm": {
          const record = catalogSchemas.infrastructureTerm.parse(values);
          if (id)
            await prisma.infrastructureTerm.update({
              where: { id },
              data: record,
            });
          else await prisma.infrastructureTerm.create({ data: record });
          break;
        }
        case "post": {
          const data = catalogSchemas.post.parse(values);
          const previous = id
            ? await prisma.post.findUnique({
                where: { id },
                select: { publishedAt: true },
              })
            : null;
          const record = {
            ...data,
            publishedAt: data.isPublished
              ? (previous?.publishedAt ?? new Date())
              : previous?.publishedAt,
          };
          if (id) await prisma.post.update({ where: { id }, data: record });
          else await prisma.post.create({ data: record });
          break;
        }
        case "portfolioItem": {
          const record = catalogSchemas.portfolioItem.parse(values);
          if (id)
            await prisma.portfolioItem.update({ where: { id }, data: record });
          else await prisma.portfolioItem.create({ data: record });
          break;
        }
        case "testimonial": {
          const record = catalogSchemas.testimonial.parse(values);
          if (id)
            await prisma.testimonial.update({ where: { id }, data: record });
          else await prisma.testimonial.create({ data: record });
          break;
        }
      }
    } else if (id) {
      await prisma.$transaction(
        async (tx) => {
          // Only these common operations are available on a validated catalog delegate.
          const model = tx[kind] as unknown as Pick<
            typeof tx.service,
            "findMany" | "delete"
          > & {
            update(args: {
              where: { id: string };
              data:
                | { sortOrder: number }
                | { isActive: boolean }
                | { isPublished: boolean; publishedAt?: Date };
            }): Promise<unknown>;
          };
          if (op === "delete") {
            await model.delete({ where: { id } });
          } else if (op === "activate" || op === "deactivate") {
            const enabled = op === "activate";
            await model.update({
              where: { id },
              data:
                kind === "post"
                  ? {
                      isPublished: enabled,
                      publishedAt: enabled ? new Date() : undefined,
                    }
                  : { isActive: enabled },
            });
          } else {
            const rows = await model.findMany({
              select: { id: true, sortOrder: true },
              orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            });
            const from = rows.findIndex((r) => r.id === id);
            const to = from + (op === "up" ? -1 : 1);
            if (from < 0 || !rows[to]) return;
            [rows[from], rows[to]] = [rows[to], rows[from]];
            for (const [i, row] of rows.entries())
              if (row.sortOrder !== i + 1)
                await model.update({
                  where: { id: row.id },
                  data: { sortOrder: i + 1 },
                });
          }
        },
        { timeout: 30000, maxWait: 15000, isolationLevel: "Serializable" },
      );
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issue = error.issues[0];
      return {
        error:
          fieldLabel(String(issue.path[0] || "form")) + " — " + issue.message,
      };
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      return { error: "That slug or section number already exists." };
    return {
      error: "Could not apply this change. Refresh and check linked records.",
    };
  }
  revalidatePath("/", "layout");
  return { success: true };
}

export async function saveServicePlan(form: FormData) {
  await requireRole(editors("plan"));
  const plan = (await servicePlans()).find((item) => item.slug === form.get("slug"));
  const price = String(form.get("startingPrice"));
  const result = planFields.safeParse({
    startingPrice: /^\d+$/.test(price) ? Number(price) : NaN,
    shortDescription: form.get("shortDescription"),
    bullets: String(form.get("bullets") ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
  });
  if (!plan || !result.success) {
    return { error: "Enter a whole rupee amount, a description and 1–12 deliverables of up to 200 characters each." };
  }
  const key = planKey(plan.slug);
  const value = JSON.stringify(result.data);
  try {
    await prisma.$transaction(async (tx) => {
      if (plan.serviceId) {
        await tx.service.update({
          where: { id: plan.serviceId },
          data: { startingPrice: result.data.startingPrice },
        });
      }
      await tx.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
    });
  } catch {
    return { error: "Could not save this plan. Please try again." };
  }
  revalidatePath("/", "layout");
  return { success: true };
}
