import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BrowserMockProps {
  url?: string;
  children: ReactNode;
  className?: string;
}

export function BrowserMock({
  url = "webspark360.com",
  children,
  className,
}: BrowserMockProps) {
  return (
    <div
      className={cn(
        "rounded-[20px] border-2 border-ink bg-white p-4 shadow-hard-lg",
        className
      )}
    >
      <div className="flex items-center gap-2 border-b-2 border-ink pb-3">
        <span className="h-3 w-3 rounded-full border-2 border-ink bg-coral" />
        <span className="h-3 w-3 rounded-full border-2 border-ink bg-sun" />
        <span className="h-3 w-3 rounded-full border-2 border-ink bg-cream" />
        <span className="ml-2 rounded-full border-2 border-ink bg-cream px-3 py-0.5 font-mono text-xs font-semibold text-ink">
          {url}
        </span>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}
