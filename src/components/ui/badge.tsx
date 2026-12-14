import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  variant?: "sun" | "coral" | "white" | "cream";
  className?: string;
}

const badgeVariants = {
  sun: "bg-sun text-ink",
  coral: "bg-coral text-ink",
  white: "bg-white text-ink",
  cream: "bg-cream text-ink",
};

export function Badge({ children, variant = "sun", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border-2 border-ink px-3 py-0.5 text-xs font-bold uppercase tracking-wide",
        badgeVariants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
