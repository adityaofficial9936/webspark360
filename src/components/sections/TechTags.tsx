const DEFAULT_TAGS = ["React", "Next.js", "Node.js", "PostgreSQL", "AWS", "Figma"];

export function TechTags({
  tags = DEFAULT_TAGS,
  theme = "dark",
}: {
  tags?: string[];
  theme?: "light" | "dark";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className={`rounded-full border px-3 py-1 font-mono text-xs ${
            theme === "dark"
              ? "border-white/[0.18] bg-white/[0.04] text-white/80"
              : "border-border bg-surface text-muted"
          }`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
