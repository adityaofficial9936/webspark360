import { NextResponse } from "next/server";
import { PostStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const trackSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  action: z.enum(["view", "cta"]),
});

const dedupeMap = new Map<string, number>();
const COOLDOWN_MS = 10 * 60 * 1000;

export async function POST(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const key = `${ip}:${parsed.data.slug}:${parsed.data.action}`;
  const now = Date.now();
  const prev = dedupeMap.get(key) || 0;
  if (now - prev < COOLDOWN_MS) {
    return NextResponse.json({ ok: true, counted: false });
  }
  if (dedupeMap.size > 5000) dedupeMap.clear();
  dedupeMap.set(key, now);

  try {
    const res = await prisma.post.updateMany({
      where: {
        slug: parsed.data.slug,
        status: PostStatus.PUBLISHED,
        isPublished: true,
      },
      data:
        parsed.data.action === "view"
          ? { viewCount: { increment: 1 } }
          : { ctaClickCount: { increment: 1 } },
    });
    return NextResponse.json({ ok: true, counted: res.count > 0 });
  } catch {
    return NextResponse.json({ ok: true, counted: false });
  }
}
