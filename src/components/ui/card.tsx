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
        "rounded-[24px] p-6 transition-all duration-300 ease-out",
        isDark
          ? "bg-ink text-paper"
          : variant === "soft"
          ? "bg-surface text-ink"
          : "border border-hairline bg-paper text-ink",
        hoverable && !isDark && "hover:-translate-y-1 hover:bg-surface",
        className
      )}
    >
      {children}
    </div>
  );
}
