import { requireRole } from "@/lib/auth";
import { findQuote } from "@/lib/quote-data";
import { idSchema } from "@/lib/quotation";
import { quotePDF } from "@/lib/quote-pdf";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireRole(["ADMIN", "SALES"]);
  const id = idSchema.safeParse((await params).id);
  const quote = id.success ? await findQuote(id.data) : null;
  if (!quote) return new Response(null, { status: 404 });
  const pdf = await quotePDF(quote);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${quote.ref}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
