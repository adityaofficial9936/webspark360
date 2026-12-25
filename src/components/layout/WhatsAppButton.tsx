"use client";

import { trackWhatsappClick } from "@/lib/analytics";
import { CONTACT_DEFAULTS, toWhatsAppHref } from "@/config/contacts";

export function WhatsAppButton({
  number,
  phone = CONTACT_DEFAULTS.businessWhatsapp,
}: {
  number?: string;
  phone?: string;
}) {
  const target = number !== undefined ? number : phone;
  const href = toWhatsAppHref(
    target,
    "Hi WebSpark360, I would like to discuss a project.",
  );
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with WebSpark360 Business on WhatsApp"
      onClick={(e) => {
        // Prevent GA4 Enhanced Measurement document listener from logging wa.me/<phone> URLs as outbound click_url PII.
        e.stopPropagation();
        e.nativeEvent.stopImmediatePropagation();
        trackWhatsappClick("floating_button", "business");
      }}
      className="fixed right-5 bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#1ebe5d]"
    >
      <svg viewBox="0 0 32 32" className="h-7 w-7 fill-current" aria-hidden="true">
        <path d="M16.004 3C8.832 3 3 8.832 3 16.004c0 2.29.602 4.525 1.745 6.494L3 29l6.682-1.752A12.94 12.94 0 0 0 16.004 29C23.172 29 29 23.172 29 16.004 29 8.832 23.172 3 16.004 3zm7.58 18.43c-.318.895-1.845 1.71-2.55 1.815-.655.098-1.484.14-2.394-.15-.552-.175-1.26-.41-2.167-.802-3.813-1.646-6.303-5.487-6.493-5.74-.19-.253-1.55-2.062-1.55-3.934 0-1.872.982-2.792 1.33-3.172.348-.38.76-.475 1.013-.475.253 0 .506.002.728.013.234.012.548-.089.857.654.318.76 1.078 2.633 1.173 2.823.095.19.158.412.032.665-.127.253-.19.412-.38.634-.19.222-.4.496-.57.665-.19.19-.388.396-.167.776.222.38.985 1.625 2.115 2.632 1.453 1.296 2.678 1.698 3.058 1.888.38.19.602.158.823-.095.222-.253.95-1.108 1.203-1.488.253-.38.506-.317.854-.19.348.127 2.216 1.045 2.596 1.235.38.19.633.285.728.443.095.159.095.92-.222 1.815z" />
      </svg>
    </a>
  );
}
