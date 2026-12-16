"use client";

import { useEffect, useState } from "react";

export function WhatsAppButton({
  number,
  phone = "919936706276",
}: {
  number?: string;
  phone?: string;
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHidden(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  if (hidden) return null;

  const digits = (number || phone).replace(/[^0-9]/g, "") || "919936706276";

  return (
    <a
      href={`https://wa.me/${digits}?text=Hi%20WebSpark360%2C%20I%20would%20like%20to%20discuss%20a%20project.`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="pill pill-ink fixed right-5 bottom-5 z-40 px-4 py-2.5 font-mono text-xs shadow-md"
    >
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
      <span>WhatsApp ↗</span>
    </a>
  );
}
