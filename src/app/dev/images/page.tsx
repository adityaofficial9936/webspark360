import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { EXPECTED_SERVICE_IMAGES } from "@/config/services";

export const dynamic = "force-dynamic";

function readWebpDimensions(filePath: string): { width: number; height: number } {
  const buf = Buffer.alloc(30);
  const fd = fs.openSync(filePath, "r");
  try {
    fs.readSync(fd, buf, 0, 30, 0);
  } finally {
    fs.closeSync(fd);
  }
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === "VP8L") {
    const b0 = buf[21];
    const b1 = buf[22];
    const b2 = buf[23];
    const b3 = buf[24];
    const width = 1 + (((b1 & 0x3f) << 8) | b0);
    const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
    return { width, height };
  }
  if (chunk === "VP8 ") {
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }
  return { width: 0, height: 0 };
}

export default async function DevImagesPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const rows = EXPECTED_SERVICE_IMAGES.map((item) => {
    const diskPath = path.join(process.cwd(), "public", item.path.replace(/^\//, ""));
    const exists = fs.existsSync(diskPath);
    if (!exists) {
      return {
        ...item,
        exists: false,
        sizeKb: null as number | null,
        width: null as number | null,
        height: null as number | null,
        ratioOk: false,
        sizeOk: false,
      };
    }

    const stat = fs.statSync(diskPath);
    const sizeKb = Number((stat.size / 1024).toFixed(1));
    const { width, height } = readWebpDimensions(diskPath);
    const ratio = height ? width / height : 0;
    const targetRatio = item.expectedWidth / item.expectedHeight;
    const ratioOk = Math.abs(ratio - targetRatio) < 0.02;
    const sizeOk = stat.size <= 200 * 1024;

    return {
      ...item,
      exists: true,
      sizeKb,
      width,
      height,
      ratioOk,
      sizeOk,
    };
  });

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-12">
      <h1 className="font-heading text-3xl font-bold text-text">
        Dev: Service Images QA ({rows.filter((r) => r.exists).length}/{rows.length} present)
      </h1>
      <p className="mt-2 text-sm text-muted">
        Source files: <code>public/images/services-source/</code> → run <code>npm run images:optimize</code>
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <div key={r.filename} className="rounded-card border border-border bg-bg p-4 shadow-sm">
            <div className="aspect-[4/3] overflow-hidden rounded-btn border border-border bg-[#EAF0FB]">
              {r.exists ? (
                <img src={r.path} alt={r.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#0B1220] to-[#1B67B2] text-xs font-semibold text-white">
                  MISSING FILE
                </div>
              )}
            </div>
            <p className="mt-3 font-mono text-xs font-semibold text-text">{r.filename}</p>
            <p className="mt-1 text-xs text-muted">
              {r.exists ? `${r.width}×${r.height}px · ${r.sizeKb} KB` : `Expected ${r.expectedWidth}×${r.expectedHeight}px (${r.expectedRatioLabel})`}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] font-semibold">
              <span className={`rounded px-2 py-0.5 ${r.exists ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                {r.exists ? "PASS: EXISTS" : "FAIL: MISSING"}
              </span>
              <span className={`rounded px-2 py-0.5 ${r.ratioOk ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                {r.ratioOk ? `PASS: ${r.expectedRatioLabel}` : `FAIL: ${r.expectedRatioLabel}`}
              </span>
              <span className={`rounded px-2 py-0.5 ${r.sizeOk ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                {r.sizeOk ? "PASS: <200KB" : "FAIL: <200KB"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
