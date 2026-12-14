const ITEMS = [
  "Websites",
  "Apps",
  "UI/UX",
  "AI & Automation",
  "SEO",
  "Cloud",
  "CRM",
  "Chatbots",
];

export function MarqueeStrip() {
  const repeated = [...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden border-y-2 border-ink bg-sun py-3">
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="flex items-center gap-8 font-heading text-base font-bold uppercase tracking-wide text-ink"
          >
            <span>{item}</span>
            <span aria-hidden="true" className="text-coral-dark">★</span>
          </span>
        ))}
      </div>
    </div>
  );
}
