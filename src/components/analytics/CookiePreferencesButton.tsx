"use client";

import { openCookiePreferences } from "@/lib/analytics";

export function CookiePreferencesButton() {
  return (
    <button
      type="button"
      onClick={openCookiePreferences}
      className="inline-flex min-h-10 cursor-pointer items-center text-white/55 transition-colors hover:text-white"
    >
      Cookie Preferences
    </button>
  );
}
