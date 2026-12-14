import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GridBackgroundProps {
  children: ReactNode;
  theme?: "light" | "dark";
  glow?: boolean;
  className?: string;
}

export function GridBackground({
  children,
  theme = "light",
  glow = false,
  className,
}: GridBackgroundProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden",
        theme === "dark"
          ? "bg-ink-950 bg-precision-grid-dark text-white"
          : "bg-canvas bg-precision-grid-light text-ink-950",
        className
      )}
    >
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-coral-500/20 blur-[120px]"
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
