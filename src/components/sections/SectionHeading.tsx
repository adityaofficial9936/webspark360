interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  theme?: "light" | "dark";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  theme = "light",
}: SectionHeadingProps) {
  const titleColor = theme === "dark" ? "text-white" : "text-text";
  const descColor = theme === "dark" ? "text-white/75" : "text-muted";
  const eyebrowColor = theme === "dark" ? "text-white/80" : "text-accent";

  return (
    <div className="max-w-2xl text-left">
      {eyebrow && (
        <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${eyebrowColor}`}>
          {eyebrow.replace(/^\/\/\s*/, "")}
        </p>
      )}
      <h2 className={`mt-3 section-title ${titleColor}`}>{title}</h2>
      {description && (
        <p className={`mt-3 text-base leading-relaxed ${descColor}`}>
          {description}
        </p>
      )}
    </div>
  );
}
