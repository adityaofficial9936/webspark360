import { cn } from "@/lib/utils";

interface TerminalLineProps {
  command: string;
  theme?: "light" | "dark";
  className?: string;
}

export function TerminalLine({
  command,
  theme = "dark",
  className,
}: TerminalLineProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-input border-2 px-3.5 py-2 font-mono text-xs font-semibold",
        theme === "dark"
          ? "border-cream/40 bg-night-soft text-cream"
          : "border-ink bg-white text-ink shadow-hard",
        className
      )}
    >
      <span className="text-coral">$</span>
      <span>{command}</span>
      <span
        aria-hidden="true"
        className="inline-block h-3.5 w-2 bg-coral animate-pulse"
      />
    </div>
  );
}
