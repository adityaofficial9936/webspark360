"use client";

import type { SocialPlatformId } from "@/config/brand";
import { SocialPlatformIcon } from "@/components/ui/SocialPlatformIcon";
import { TrackedLink } from "@/components/analytics/TrackedLink";

export interface PublicSocialProfileLink {
  id: SocialPlatformId;
  url: string;
  shortLabel: string;
  label: string;
}

export function FloatingSocials({
  profiles = [],
}: {
  profiles?: PublicSocialProfileLink[];
}) {
  if (!profiles.length) return null;

  return (
    <div
      aria-label="Official WebSpark360 social media links"
      className="fixed right-4 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-2 rounded-full border border-border/80 bg-white/95 p-2 shadow-[0_10px_30px_rgba(15,23,42,0.12)] backdrop-blur-md sm:flex"
    >
      {profiles.map((item) => (
        <TrackedLink
          key={item.id}
          event="social_click"
          platform={item.id}
          location="floating_bar"
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WebSpark360 on ${item.shortLabel}`}
          title={item.shortLabel}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-all duration-300 ease-out hover:scale-105 hover:bg-accent hover:text-white hover:shadow-[0_0_20px_rgba(27,103,178,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <SocialPlatformIcon platform={item.id} className="h-[18px] w-[18px]" />
        </TrackedLink>
      ))}
    </div>
  );
}
