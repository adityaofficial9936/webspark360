"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "webspark360_cookie_consent";
const CONSENT_EVENT = "ws360-consent-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getSnapshot() {
  try {
    return !window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return true;
  }
}

function getServerSnapshot() {
  return false;
}

export function CookieConsent() {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function handleChoice(choice: "accepted" | "rejected") {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
      document.cookie = `ws360_consent=${choice}; path=/; max-age=31536000; SameSite=Lax`;
      window.dispatchEvent(new Event(CONSENT_EVENT));
    } catch {
      // ignore storage errors
    }
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-50 rounded-[16px] border border-border bg-bg p-5 shadow-lg sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-lg"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-btn bg-accent/10 text-accent">
          <Cookie className="h-4 w-4" />
        </div>
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-text">
            We use cookies to give you the best possible experience while you browse through our
            website. By pursuing the use of our website you implicitly agree to the usage of
            cookies on this site.{" "}
            <Link
              href="/privacy-policy"
              className="font-semibold text-accent underline underline-offset-2 hover:text-accent-hover"
            >
              Learn more
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="default"
              size="sm"
              className="min-h-10 px-4"
              onClick={() => handleChoice("accepted")}
            >
              Accept All
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="min-h-10 px-4"
              onClick={() => handleChoice("rejected")}
            >
              Reject
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
