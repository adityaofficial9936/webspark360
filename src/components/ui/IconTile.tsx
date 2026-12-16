import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type IconTileSize = "sm" | "md" | "lg";
export type IconTileVariant = "soft" | "outline";
export type IconTileAnimation =
  | "draw-check"
  | "flash"
  | "pulse"
  | "lift"
  | "spin-slow"
  | "rise"
  | "none";

const SIZE_CLASSES: Record<IconTileSize, string> = {
  sm: "h-10 w-10",
  md: "h-12 w-12",
  lg: "h-14 w-14",
};

const ICON_SIZES: Record<IconTileSize, string> = {
  sm: "h-[18px] w-[18px]",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

export interface IconTileProps {
  icon?: LucideIcon;
  label?: string;
  size?: IconTileSize;
  variant?: IconTileVariant;
  animation?: IconTileAnimation;
  replay?: boolean;
  className?: string;
}

export function IconTile({
  icon: Icon,
  label,
  size = "md",
  variant = "soft",
  animation = "pulse",
  replay = false,
  className,
}: IconTileProps) {
  return (
    <span
      data-variant={variant}
      data-anim={animation}
      data-replay={replay ? "true" : undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "icon-tile inline-flex shrink-0 items-center justify-center rounded-[12px]",
        SIZE_CLASSES[size],
        className
      )}
    >
      {Icon ? (
        <Icon
          aria-hidden="true"
          focusable="false"
          strokeWidth={1.75}
          className={cn("icon-tile-main relative z-10", ICON_SIZES[size])}
        />
      ) : (
        <span className="relative z-10 font-mono text-xs font-semibold">
          {label}
        </span>
      )}
    </span>
  );
}
