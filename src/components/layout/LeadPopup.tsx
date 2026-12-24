"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LeadPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (pathname === "/contact") return;
    if (sessionStorage.getItem("ws-popup-dismissed")) return;

    const timer = setTimeout(() => {
      setOpen(true);
    }, 60000);

    return () => clearTimeout(timer);
  }, [pathname]);

  function dismiss() {
    setOpen(false);
    sessionStorage.setItem("ws-popup-dismissed", "1");
  }

  const visible = open && pathname !== "/contact";
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/50 p-4">
      <div className="relative w-full max-w-md rounded-card border border-border bg-bg p-6 shadow-lg sm:p-8">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close popup"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-btn border border-border text-muted hover:text-text"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          GET IN TOUCH
        </p>
        <h2 className="mt-2 font-heading text-2xl font-bold text-text">
          Need help with your website or app?
        </h2>
        <p className="mt-2 text-sm text-muted">
          Share your requirements and get a personalized quotation from our Noida team within 24 hours.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/contact" onClick={dismiss}>
              Get Free Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="secondary" onClick={dismiss}>
            Maybe later
          </Button>
        </div>
      </div>
    </div>
  );
}
