"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import {
  trackEmailClick,
  trackPhoneClick,
  trackWhatsappClick,
} from "@/lib/analytics";

type TrackKind = "whatsapp_click" | "phone_click" | "email_click";

export function TrackedLink({
  event,
  location,
  children,
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  event: TrackKind;
  location: string;
  children: ReactNode;
}) {
  return (
    <a
      {...props}
      onClick={(e) => {
        if (event === "whatsapp_click") trackWhatsappClick(location);
        else if (event === "phone_click") trackPhoneClick(location);
        else if (event === "email_click") trackEmailClick(location);
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
