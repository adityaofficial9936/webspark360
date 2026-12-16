import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, "public", "images", "services-source");
const OUT_DIR = path.join(ROOT, "public", "images", "services");
const FORCE = process.argv.includes("--force");
const MAX_BYTES = 200 * 1024;
const QUALITY_STEPS = [82, 78, 75, 72];

async function run() {
  fs.mkdirSync(SOURCE_DIR, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const entries = fs
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.(png|jpe?g|webp|svg)$/i.test(d.name));

  if (!entries.length) {
    console.log(`No source images found in ${SOURCE_DIR}`);
    return;
  }

  for (const entry of entries) {
    const baseName = entry.name.replace(/\.(png|jpe?g|webp|svg)$/i, "");
    const inputPath = path.join(SOURCE_DIR, entry.name);
    const outputPath = path.join(OUT_DIR, `${baseName}.webp`);

    if (fs.existsSync(outputPath) && !FORCE) {
      console.log(`SKIP (exists, use --force): ${baseName}.webp`);
      continue;
    }

    const isOverview = baseName === "services-overview";
    const width = isOverview ? 1920 : 1600;
    const height = isOverview ? 1080 : 1200;

    let finalBuffer = null;
    let finalQuality = QUALITY_STEPS[0];

    for (const quality of QUALITY_STEPS) {
      const buf = await sharp(inputPath)
        .resize(width, height, { fit: "cover", position: "center" })
        .webp({ quality })
        .toBuffer();

      finalBuffer = buf;
      finalQuality = quality;
      if (buf.byteLength <= MAX_BYTES) break;
    }

    fs.writeFileSync(outputPath, finalBuffer);
    const kb = (finalBuffer.byteLength / 1024).toFixed(1);
    const status = finalBuffer.byteLength <= MAX_BYTES ? "OK" : "OVER 200KB";
    console.log(`${baseName}.webp -> ${width}x${height} q${finalQuality} (${kb} KB) [${status}]`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
