import { ReactNode } from "react";

export function SquiggleUnderline({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 14"
        fill="none"
        className="absolute -bottom-1.5 left-0 w-full h-3 text-coral"
        preserveAspectRatio="none"
      >
        <path
          d="M2 10C30 2 55 12 85 6C115 0 145 12 198 4"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
