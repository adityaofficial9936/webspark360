"use client";

import { useEffect, useState } from "react";

export function FloatingSocials() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 240);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-label="Social media links"
      className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2 rounded-card border border-accent/40 bg-footer-bg p-1.5 ring-1 ring-accent/30 shadow-[0_0_24px_rgba(27,103,178,0.45),0_8px_24px_rgba(11,18,32,0.45)] sm:flex"
    >
      <a
        href="https://www.instagram.com/webspark.360"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className="inline-flex h-9 w-9 items-center justify-center rounded-btn text-white/90 transition-all duration-300 hover:bg-accent hover:text-white hover:shadow-[0_0_14px_rgba(27,103,178,0.75)]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <a
        href="https://www.linkedin.com/in/webspark-tech-a13086456/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn"
        className="inline-flex h-9 w-9 items-center justify-center rounded-btn text-white/90 transition-all duration-300 hover:bg-accent hover:text-white hover:shadow-[0_0_14px_rgba(27,103,178,0.75)]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      </a>
      <a
        href="https://x.com/webspark3600"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="X (Twitter)"
        className="inline-flex h-9 w-9 items-center justify-center rounded-btn text-white/90 transition-all duration-300 hover:bg-accent hover:text-white hover:shadow-[0_0_14px_rgba(27,103,178,0.75)]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
    </div>
  );
}
