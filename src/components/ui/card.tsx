import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  variant?: "white" | "soft" | "dark";
  hoverable?: boolean;
  featured?: boolean;
  className?: string;
}

export function Card({
  children,
  variant = "white",
  hoverable = false,
  featured = false,
  className,
}: CardProps) {
  const isDark = variant === "dark" || featured;
  return (
    <div
      className={cn(
        "rounded-card border p-6 transition-all duration-150 ease-out",
        isDark
          ? "border-white/10 bg-footer-bg text-white shadow-md"
          : variant === "soft"
          ? "border-border bg-bg-soft text-text shadow-sm"
          : "border-border bg-bg text-text shadow-sm",
        hoverable && !isDark && "hover:-translate-y-[3px] hover:border-accent hover:shadow-md",
        className
      )}
    >
      {children}
    </div>
  );
}
