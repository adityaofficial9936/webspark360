"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Globe,
  Smartphone,
  Code2,
  Palette,
  TrendingUp,
  ShoppingCart,
  Bot,
  MessageSquare,
  Cloud,
} from "lucide-react";
import type { ServiceIconName } from "@/config/services";

const FALLBACK_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjYiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjYiIGZpbGw9IiNFQUYwRkIiLz48L3N2Zz4=";

const ICONS: Record<ServiceIconName, typeof Code2> = {
  Globe,
  Smartphone,
  Code2,
  Palette,
  TrendingUp,
  ShoppingCart,
  Bot,
  MessageSquare,
  Cloud,
};

const warnedPaths = new Set<string>();

interface ServiceImageProps {
  src: string;
  alt: string;
  title?: string;
  icon?: ServiceIconName;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
}

export function ServiceImage({
  src,
  alt,
  title,
  icon = "Code2",
  className = "",
  priority = false,
  fill = true,
  width,
  height,
  sizes,
}: ServiceImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed && process.env.NODE_ENV === "development" && src && !warnedPaths.has(src)) {
      warnedPaths.add(src);
      console.warn(`[WebSpark360] Missing or failed service image: ${src}`);
    }
  }, [failed, src]);

  if (failed || !src) {
    const FallbackIcon = ICONS[icon] ?? Code2;
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#0B1220] via-[#13294B] to-[#1B67B2] p-6 text-center text-white ${
          fill ? "absolute inset-0 h-full w-full" : "h-full w-full"
        } ${className}`}
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white shadow-sm">
          <FallbackIcon className="h-6 w-6 stroke-[1.75]" />
        </span>
        {title && (
          <span className="font-heading text-sm font-semibold tracking-tight text-white/95 sm:text-base">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      sizes={sizes}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      placeholder="blur"
      blurDataURL={FALLBACK_BLUR_DATA_URL}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
