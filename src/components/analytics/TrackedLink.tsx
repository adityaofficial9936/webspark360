"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import {
  trackEmailClick,
  trackPhoneClick,
  trackSocialProfileClick,
  trackWhatsappClick,
  type ContactType,
} from "@/lib/analytics";

type TrackKind = "whatsapp_click" | "phone_click" | "email_click" | "social_click";

export function TrackedLink({
  event,
  location,
  contactType = "business",
  platform,
  children,
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  event: TrackKind;
  location: string;
  contactType?: ContactType;
  platform?: string;
  children: ReactNode;
}) {
  return (
    <a
      {...props}
      onClick={(e) => {
        if (event === "whatsapp_click") {
          // Prevent GA4 Enhanced Measurement document listener from logging wa.me/<phone> URLs as outbound click_url PII.
          e.stopPropagation();
          e.nativeEvent.stopImmediatePropagation();
          trackWhatsappClick(location, contactType);
        } else if (event === "phone_click") {
          e.stopPropagation();
          e.nativeEvent.stopImmediatePropagation();
          trackPhoneClick(location, contactType);
        } else if (event === "email_click") {
          e.stopPropagation();
          e.nativeEvent.stopImmediatePropagation();
          trackEmailClick(location);
        } else if (event === "social_click") {
          trackSocialProfileClick({
            platform: platform || "social",
            placement: location,
          });
        }
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
