"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { attribution, campaignKeys } from "@/lib/quote";

const key = "ws-attribution";
export function readCampaign() {
  try {
    return (
      attribution.safeParse(JSON.parse(sessionStorage.getItem(key) || "{}"))
        .data || {}
    );
  } catch {
    return {};
  }
}

export function Campaign() {
  const pathname = usePathname();
  const params = useSearchParams();
  useEffect(() => {
    const tags = Object.fromEntries(
      campaignKeys.flatMap((k) => {
        const value = params
          .get(k)
          ?.trim()
          .replace(/[\r\n]/g, " ")
          .slice(0, 120);
        return value ? [[k, value]] : [];
      }),
    );
    if (Object.keys(tags).length || !Object.keys(readCampaign()).length) {
      try {
        sessionStorage.setItem(
          key,
          JSON.stringify({ landing: pathname, ...tags }),
        );
      } catch {
        /* Private browsing can disable storage. */
      }
    }
  }, [pathname, params]);
  return null;
}
