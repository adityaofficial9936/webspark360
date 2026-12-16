"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "webspark360_cookie_consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function handleChoice(choice: "accepted" | "rejected") {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
      document.cookie = `ws360_consent=${choice}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed right-4 bottom-4 left-4 z-50 rounded-[24px] bg-surface p-5 shadow-lg sm:right-auto sm:bottom-5 sm:left-5 sm:max-w-md"
    >
      <div className="space-y-3">
        <span className="eyebrow block">COOKIES &amp; TELEMETRY</span>
        <p className="text-xs leading-relaxed text-muted sm:text-sm">
          We use essential cookies for a smooth experience.{" "}
          <Link
            href="/privacy-policy"
            className="font-semibold text-ink underline underline-offset-2 hover:opacity-75"
          >
            Learn more
          </Link>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="pill pill-ink px-4 py-2 text-xs font-semibold"
            onClick={() => handleChoice("accepted")}
          >
            Accept
          </button>
          <button
            type="button"
            className="pill bg-paper px-4 py-2 text-xs font-medium"
            onClick={() => handleChoice("rejected")}
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
