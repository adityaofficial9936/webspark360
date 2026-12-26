import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_ROLES = new Set(["ADMIN", "DEVELOPER"]);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

const MIME_BY_EXT: Record<string, string> = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

function detectImageType(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: MIME_BY_EXT.webp };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { ext: "png", mime: MIME_BY_EXT.png };
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: MIME_BY_EXT.jpeg };
  }
  return null;
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!ALLOWED_ROLES.has(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = form.get("file");
  const altText = String(form.get("altText") || "").trim().slice(0, 240);
  const caption = String(form.get("caption") || "").trim().slice(0, 300) || null;
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }
  if (altText.length < 2) {
    return NextResponse.json(
      { error: "Descriptive alt text (at least 2 characters) is required." },
      { status: 400 },
    );
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image file must be under 2 MB." },
      { status: 400 },
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detected = detectImageType(buffer);
  if (!detected) {
    return NextResponse.json(
      { error: "Unsupported or invalid image binary. Upload WebP, PNG, or JPEG only." },
      { status: 400 },
    );
  }

  const rawStem = path.parse(file.name).name
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "article-image";
  const hash = crypto.createHash("sha256").update(buffer).digest("hex").slice(0, 8);
  const fileName = `${rawStem}-${hash}.${detected.ext}`;
  const publicUrl = `/images/blog/${fileName}`;

  try {
    const dir = path.join(process.cwd(), "public", "images", "blog");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, fileName), buffer);
  } catch {
    return NextResponse.json(
      {
        error:
          "Serverless runtime has a read-only filesystem. Register a verified HTTPS image URL or choose a repository WebP asset in Media Library.",
      },
      { status: 422 },
    );
  }

  const asset = await prisma.mediaAsset.upsert({
    where: { url: publicUrl },
    create: {
      url: publicUrl,
      altText,
      caption,
      mimeType: detected.mime,
      sizeBytes: buffer.byteLength,
      source: "upload",
      uploadedById: session.user.id,
    },
    update: {
      altText,
      caption,
    },
  });

  return NextResponse.json({ asset }, { status: 201 });
}
