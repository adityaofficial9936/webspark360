import { NextResponse } from "next/server";
import { verifyCronAuthorization } from "@/lib/blog-scheduler-core";
import { runScheduledPublishingJob } from "@/lib/blog-scheduler";

export const dynamic = "force-dynamic";

async function handleCron(req: Request) {
  const authResult = verifyCronAuthorization(
    req.headers.get("authorization"),
    process.env.CRON_SECRET,
  );
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      {
        status: authResult.status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  try {
    const report = await runScheduledPublishingJob({ batchSize: 10 });
    console.info(
      `[BlogCron] checked=${report.checked} promoted=${report.promotedCount} skipped=${report.skippedConcurrentCount} slugs=${report.promotedSlugs.join(",") || "none"}`,
    );
    return NextResponse.json(
      { ok: true, ...report },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.name : "SchedulerError";
    console.error(`[BlogCron] execution failed type=${message}`);
    return NextResponse.json(
      { ok: false, error: "Scheduled publish run failed." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(req: Request) {
  return handleCron(req);
}

export async function GET(req: Request) {
  return handleCron(req);
}
