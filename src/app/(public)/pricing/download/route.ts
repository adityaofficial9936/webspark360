import { catalog, copy } from "@/lib/catalog";
import { plansPDF } from "@/lib/plans-pdf";

export async function GET() {
  const [data, settings] = await Promise.all([catalog(), copy()]);
  if (!data.plans.length) return new Response(null, { status: 404 });
  const pdf = await plansPDF(data, settings.siteName, settings.email);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'attachment; filename="WebSpark360_Website_Plans.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
