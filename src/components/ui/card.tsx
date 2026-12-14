import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  variant?: "white" | "cream" | "sun" | "coral";
  featured?: boolean;
  className?: string;
}

const variantClasses = {
  white: "bg-white text-ink",
  cream: "bg-cream text-ink",
  sun: "bg-sun text-ink",
  coral: "bg-coral text-ink",
};

export function Card({
  children,
  variant = "white",
  featured = false,
  className,
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[18px] border-2 border-ink p-6",
        featured ? "shadow-hard-lg" : "shadow-hard",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </div>
  );
}
