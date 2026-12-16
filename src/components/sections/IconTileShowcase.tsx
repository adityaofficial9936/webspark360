"use client";

import { useState } from "react";
import { ShieldCheck, Zap, Headphones, Layers, Settings, TrendingUp, RotateCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { IconTile, type IconTileAnimation, type IconTileSize, type IconTileVariant } from "@/components/ui/IconTile";

const ITEMS: Array<{
  title: string;
  icon: typeof ShieldCheck;
  anim: IconTileAnimation;
  size: IconTileSize;
  variant: IconTileVariant;
}> = [
  { title: "draw-check (ShieldCheck)", icon: ShieldCheck, anim: "draw-check", size: "md", variant: "soft" },
  { title: "flash (Zap)", icon: Zap, anim: "flash", size: "md", variant: "soft" },
  { title: "pulse (Headphones)", icon: Headphones, anim: "pulse", size: "md", variant: "soft" },
  { title: "lift (Layers)", icon: Layers, anim: "lift", size: "lg", variant: "soft" },
  { title: "spin-slow (Settings)", icon: Settings, anim: "spin-slow", size: "sm", variant: "outline" },
  { title: "rise (TrendingUp)", icon: TrendingUp, anim: "rise", size: "md", variant: "soft" },
];

export function IconTileShowcase() {
  const [replaying, setReplaying] = useState<Record<string, boolean>>({});

  function replay(key: string) {
    setReplaying((prev) => ({ ...prev, [key]: false }));
    requestAnimationFrame(() => {
      setReplaying((prev) => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setReplaying((prev) => ({ ...prev, [key]: false }));
      }, 900);
    });
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {ITEMS.map((item) => (
        <Card key={item.title} hoverable className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <IconTile
              icon={item.icon}
              size={item.size}
              variant={item.variant}
              animation={item.anim}
              replay={Boolean(replaying[item.title])}
            />
            <div>
              <p className="text-sm font-semibold text-text">{item.title}</p>
              <p className="text-xs text-muted">
                size: {item.size} · variant: {item.variant}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => replay(item.title)}
            aria-label={`Replay ${item.title}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border text-muted transition-colors hover:border-primary/40 hover:text-primary"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </Card>
      ))}
    </div>
  );
}
