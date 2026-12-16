import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "dark" | "sun" | "white";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const isDark = variant === "dark";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.1em]",
        isDark
          ? "bg-ink text-paper"
          : "bg-stone-pill text-ink",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      {children}
    </span>
  );
}
