"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CONSENT_EVENT,
  CONSENT_OPEN_EVENT,
  CONSENT_STORAGE_KEY,
  setConsentChoice,
} from "@/lib/analytics";

function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getNeedsPromptSnapshot() {
  try {
    return !window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return true;
  }
}

function getServerSnapshot() {
  return false;
}

function subscribeManualOpen(callback: () => void) {
  window.addEventListener(CONSENT_OPEN_EVENT, callback);
  return () => window.removeEventListener(CONSENT_OPEN_EVENT, callback);
}

export function CookieConsent() {
  const needsPrompt = useSyncExternalStore(
    subscribeConsent,
    getNeedsPromptSnapshot,
    getServerSnapshot,
  );
  const [manualOpen, setManualOpen] = useState(false);

  // Allow reopening preferences from the Footer or Privacy Policy without effects
  useSyncExternalStore(
    (cb) =>
      subscribeManualOpen(() => {
        setManualOpen(true);
        cb();
      }),
    () => manualOpen,
    () => false,
  );

  const visible = needsPrompt || manualOpen;
  if (!visible) return null;

  function choose(choice: "accepted" | "rejected") {
    setConsentChoice(choice);
    setManualOpen(false);
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-50 rounded-[16px] border border-border bg-bg p-5 shadow-lg sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-lg"
    >
      {manualOpen && !needsPrompt && (
        <button
          type="button"
          onClick={() => setManualOpen(false)}
          aria-label="Close cookie preferences"
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-btn text-muted hover:text-text"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-btn bg-accent/10 text-accent">
          <Cookie className="h-4 w-4" />
        </div>
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-text">
            We use essential cookies for site functionality and, only with your permission,
            privacy-friendly Google Analytics to understand traffic without collecting personal
            contact data or enabling ads.{" "}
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
              onClick={() => choose("accepted")}
            >
              Accept All
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="min-h-10 px-4"
              onClick={() => choose("rejected")}
            >
              Reject
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
