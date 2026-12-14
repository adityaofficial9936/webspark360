import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface IconHolderProps {
  children: ReactNode;
  bg?: "sun" | "coral" | "cream" | "white";
  className?: string;
}

const bgClasses = {
  sun: "bg-sun text-ink",
  coral: "bg-coral text-ink",
  cream: "bg-cream text-ink",
  white: "bg-white text-ink",
};

export function IconHolder({ children, bg = "sun", className }: IconHolderProps) {
  return (
    <div
      className={cn(
        "inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink",
        bgClasses[bg],
        className
      )}
    >
      {children}
    </div>
  );
}
