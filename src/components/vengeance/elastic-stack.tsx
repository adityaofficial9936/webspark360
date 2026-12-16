"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

export interface ElasticStackItem {
  id: string | number;
  image?: string;
  name?: string;
}

export interface ElasticStackProps extends React.HTMLAttributes<HTMLDivElement> {
  items: ElasticStackItem[];
  itemSize?: number;
  overlap?: number;
  pushForce?: number;
}

export function ElasticStack({
  items,
  itemSize = 56,
  overlap = 20,
  pushForce = 12,
  className,
  ...props
}: ElasticStackProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const total = items.length;
  const springEasing =
    "linear(0, 0.79 14.4%, 1.026 22.4%, 1.164 31.2%, 1.207 38.2%, 1.208 46.2%, 1.033 80%, 1)";

  return (
    <div
      className={cn("flex cursor-pointer items-center py-4", className)}
      onMouseLeave={() => setHoveredIndex(null)}
      {...props}
    >
      {items.map((item, i) => {
        let translateX = 0;
        let scale = 1;
        let zIndex = i;
        const isHovered = hoveredIndex === i;

        if (hoveredIndex !== null) {
          if (i > hoveredIndex) {
            translateX = Math.max(
              Math.min(pushForce * (total - i - 1), overlap),
              overlap - pushForce * (i - hoveredIndex - 1)
            );
          } else if (i < hoveredIndex) {
            translateX = -Math.min(pushForce * i, overlap);
          } else {
            scale = 1.2;
            zIndex = 100;
          }
        }

        return (
          <div
            key={item.id}
            onMouseEnter={() => setHoveredIndex(i)}
            title={item.name}
            className={cn(
              "relative isolate flex items-center justify-center rounded-full border-2 border-paper bg-stone-pill font-mono text-xs font-semibold text-ink",
              isHovered ? "shadow-lg" : "shadow-sm"
            )}
            style={{
              width: itemSize,
              height: itemSize,
              marginLeft: i === 0 ? 0 : -overlap,
              transform: `translateX(${translateX}px) scale(${scale})`,
              transitionProperty: "transform, box-shadow, z-index",
              transitionDuration: "700ms, 700ms, 0ms",
              transitionDelay: isHovered ? "0ms, 0ms, 150ms" : "0ms",
              transitionTimingFunction: springEasing,
              zIndex,
            }}
          >
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image}
                alt={item.name || `Item ${i}`}
                className="pointer-events-none h-full w-full rounded-full object-cover"
              />
            ) : (
              <span>{item.name ? item.name.slice(0, 3) : i + 1}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default ElasticStack;
