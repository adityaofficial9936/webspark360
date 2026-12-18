export function BrandLogo({
  tone = "dark",
  compact = false,
}: {
  tone?: "light" | "dark";
  compact?: boolean;
}) {
  const colorClass = tone === "light" ? "text-white" : "text-text";

  return (
    <span className={`inline-flex flex-col items-center leading-none ${colorClass}`}>
      <svg
        viewBox="0 0 36 32"
        className="-mb-1.5 h-6 w-7 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        {/* Click spark lines */}
        <path d="M12 2.5V6.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M5.5 6L8.8 8.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M4 13.5H8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M19 4.5L16.5 7.8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        {/* Cursor arrow */}
        <path
          d="M12 9.5L27 17L20 19.5L17 26.5L12 9.5Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.18"
        />
      </svg>
      {!compact && (
        <span className="font-heading text-lg font-bold tracking-tight">
          WebSpark360
        </span>
      )}
    </span>
  );
}
