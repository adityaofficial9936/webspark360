import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  children: ReactNode;
  tone?: "dark" | "light" | "navy";
  className?: string;
}

const toneClasses = {
  dark: "bg-[#0A0E1A] text-white",
  light: "bg-[#FAF8F4] text-[#0A0E1A]",
  navy: "bg-[#0F1629] text-white",
};

export function Section({
  children,
  tone = "light",
  className,
}: SectionProps) {
  return (
    <section className={cn("relative isolate", toneClasses[tone], className)}>
      {children}
    </section>
  );
}
