"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import {
  trackBlogCtaClick,
  trackBlogShareClick,
  trackBlogView,
} from "@/lib/analytics";

export function BlogTrackView({
  slug,
  category,
}: {
  slug: string;
  category?: string | null;
}) {
  useEffect(() => {
    trackBlogView({ slug, category: category || "general" });
    const controller = new AbortController();
    fetch("/api/blog/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, action: "view" }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [slug, category]);

  return null;
}

export function BlogTrackedCtaLink({
  href,
  slug,
  category,
  destinationCategory,
  className,
  children,
}: {
  href: string;
  slug: string;
  category?: string | null;
  destinationCategory: string;
  className?: string;
  children: React.ReactNode;
}) {
  function handleClick() {
    trackBlogCtaClick({
      slug,
      category: category || "general",
      destinationCategory,
    });
    fetch("/api/blog/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, action: "cta" }),
      keepalive: true,
    }).catch(() => {});
  }

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}

export function BlogShareBar({
  title,
  slug,
  category,
  canonicalUrl,
}: {
  title: string;
  slug: string;
  category?: string | null;
  canonicalUrl: string;
}) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(canonicalUrl);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      platform: "linkedin",
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      platform: "x",
      label: "X",
      href: `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    },
    {
      platform: "whatsapp",
      label: "WhatsApp",
      href: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`,
    },
  ];

  async function handleCopy() {
    trackBlogShareClick({
      slug,
      category: category || "general",
      platform: "copy_link",
    });
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored gracefully
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-bg-soft px-4 py-3">
      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
        <Share2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        Share this article
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {links.map((item) => (
          <a
            key={item.platform}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackBlogShareClick({
                slug,
                category: category || "general",
                platform: item.platform,
              })
            }
            className="inline-flex h-8 items-center rounded-btn border border-border bg-white px-3 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent"
          >
            {item.label}
          </a>
        ))}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-btn border border-border bg-white px-3 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy link
            </>
          )}
        </button>
      </div>
    </div>
  );
}
