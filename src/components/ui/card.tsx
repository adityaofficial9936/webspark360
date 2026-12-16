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
        "group/card h-full rounded-card border p-6 transition-[transform,box-shadow,border-color] duration-200 ease-out",
        isDark
          ? "border-white/10 bg-footer-bg text-white shadow-md"
          : variant === "soft"
          ? "border-border bg-bg-soft text-text shadow-sm"
          : "border-border bg-bg text-text shadow-sm",
        hoverable &&
          !isDark &&
          "hover:translate-y-[var(--hover-lift,-2px)] hover:border-primary/35 hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] focus-within:translate-y-[var(--hover-lift,-2px)] focus-within:border-primary/35 focus-within:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)]",
        className
      )}
    >
      {children}
    </div>
  );
}
