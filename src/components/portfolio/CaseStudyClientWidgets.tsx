"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  trackCaseStudyCtaClick,
  trackCaseStudyLiveSiteClick,
  trackCaseStudyView,
} from "@/lib/analytics";

export function CaseStudyTrackView({
  slug,
  industry,
  service,
}: {
  slug: string;
  industry?: string | null;
  service?: string | null;
}) {
  useEffect(() => {
    trackCaseStudyView({
      slug,
      industry: industry || "general",
      service: service || "general",
    });
    const controller = new AbortController();
    fetch("/api/case-studies/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, action: "view" }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [slug, industry, service]);

  return null;
}

export function CaseStudyTrackedLink({
  href,
  slug,
  industry,
  service,
  destination,
  external = false,
  className,
  children,
}: {
  href: string;
  slug: string;
  industry?: string | null;
  service?: string | null;
  destination: string;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  function handleClick() {
    if (external) {
      trackCaseStudyLiveSiteClick({
        slug,
        industry: industry || "general",
        service: service || "general",
      });
    } else {
      trackCaseStudyCtaClick({
        slug,
        industry: industry || "general",
        service: service || "general",
        destination,
      });
    }

    fetch("/api/case-studies/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        action: external ? "live_site" : "cta",
      }),
      keepalive: true,
    }).catch(() => {});
  }

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
