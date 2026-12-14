const ITEMS = [
  "Websites",
  "Mobile Apps",
  "UI/UX",
  "CRM",
  "AI & Automation",
  "SEO & Growth",
  "Cloud",
];

export function MarqueeStrip() {
  const repeated = [...ITEMS, ...ITEMS];
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-b-2 border-ink bg-ink py-3.5 text-cream"
    >
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="flex items-center gap-8 font-mono text-sm font-semibold uppercase tracking-wider text-cream"
          >
            <span>{item}</span>
            <span className="text-sun">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
