"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CONSENT_EVENT,
  GA_MEASUREMENT_ID,
  getConsentChoice,
  isProductionAnalyticsOrigin,
  isPublicTrackablePath,
  sanitizePageLocation,
  trackPageView,
} from "@/lib/analytics";

function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getAnalyticsAllowedSnapshot() {
  return isProductionAnalyticsOrigin() && getConsentChoice() === "accepted";
}

function getServerSnapshot() {
  return false;
}

export function GoogleAnalytics() {
  const allowed = useSyncExternalStore(
    subscribeConsent,
    getAnalyticsAllowedSnapshot,
    getServerSnapshot,
  );
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPathRef = useRef<string | null>(null);
  const scriptReadyRef = useRef(false);

  const searchString = searchParams.toString();

  useEffect(() => {
    if (!allowed || !scriptReadyRef.current) return;
    if (!isPublicTrackablePath(pathname)) return;

    const { pagePath } = sanitizePageLocation(pathname, searchParams);
    if (lastTrackedPathRef.current === pagePath) return;
    lastTrackedPathRef.current = pagePath;
    trackPageView(pathname, searchParams);
  }, [allowed, pathname, searchString, searchParams]);

  if (!allowed || !GA_MEASUREMENT_ID) return null;

  return (
    <>
      <Script id="ga4-consent-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          window['ga-disable-${GA_MEASUREMENT_ID}'] = false;
          gtag('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
          });
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', {
            send_page_view: false,
            allow_google_signals: false,
            allow_ad_personalization_signals: false
          });
        `}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
        onLoad={() => {
          scriptReadyRef.current = true;
          if (!isPublicTrackablePath(pathname)) return;
          const { pagePath } = sanitizePageLocation(pathname, searchParams);
          if (lastTrackedPathRef.current !== pagePath) {
            lastTrackedPathRef.current = pagePath;
            trackPageView(pathname, searchParams);
          }
        }}
      />
    </>
  );
}
