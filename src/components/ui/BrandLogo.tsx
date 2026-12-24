export function BrandLogo({
  tone = "dark",
  compact = false,
}: {
  tone?: "light" | "dark";
  compact?: boolean;
}) {
  const isLight = tone === "light";
  const wordColor = isLight ? "text-white" : "text-[#071329]";
  const accentColor = isLight ? "text-[#7DD3FC]" : "text-[#0066FF]";
  const markColor = isLight ? "#FFFFFF" : "#0066FF";

  return (
    <span className="inline-flex flex-col items-center leading-none select-none">
      {/* Crisp vector W + upward growth arrow mark */}
      <svg
        viewBox="0 0 120 72"
        className={compact ? "h-8 w-auto shrink-0" : "h-7 w-auto shrink-0"}
        fill="none"
        aria-hidden="true"
      >
        {/* Left V stroke */}
        <path
          d="M14 22L32 58L47 28"
          stroke={markColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right V stroke rising into the arrow shaft */}
        <path
          d="M47 28L66 58L91 18"
          stroke={markColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Sharp upward growth arrowhead */}
        <path
          d="M78 14L104 6L99 31L78 14Z"
          fill={markColor}
        />
      </svg>

      {!compact && (
        <span className="mt-0.5 font-heading text-[16px] font-extrabold tracking-[-0.03em] leading-none">
          <span className={wordColor}>WebSpark</span>
          <span className={accentColor}>360</span>
        </span>
      )}
    </span>
  );
}
