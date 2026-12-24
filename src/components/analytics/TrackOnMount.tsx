"use client";

import { useEffect, useRef } from "react";
import { trackPricingView, trackViewService } from "@/lib/analytics";

type TrackOnMountProps =
  | { event: "view_service"; serviceSlug: string; serviceName: string }
  | { event: "pricing_view"; section?: string };

export function TrackOnMount(props: TrackOnMountProps) {
  const firedRef = useRef(false);

  useEffect(() => {
    if (firedRef.current) return;
    firedRef.current = true;

    if (props.event === "view_service") {
      trackViewService({
        serviceSlug: props.serviceSlug,
        serviceName: props.serviceName,
      });
    } else if (props.event === "pricing_view") {
      trackPricingView(props.section);
    }
  }, [props]);

  return null;
}
