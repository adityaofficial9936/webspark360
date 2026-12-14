import { active } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";

export async function MarqueeStrip() {
  const services = await prisma.service.findMany({
    ...active,
    select: { title: true },
  });
  const ITEMS = services.map((service) => service.title);
  if (!ITEMS.length) return null;
  const repeated = [...ITEMS, ...ITEMS];
  return (
    <div
      aria-hidden
      className="overflow-hidden border-y-2 border-ink bg-sun py-3"
    >
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="flex items-center gap-8 font-heading text-base font-bold uppercase tracking-wide text-ink"
          >
            <span>{item}</span>
            <span aria-hidden="true" className="text-coral-dark">
              ★
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
