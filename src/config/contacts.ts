export const CONTACT_DEFAULTS = {
  siteName: "WebSpark360",
  businessPhone: "+91 96548 20152",
  businessPhoneE164: "+919654820152",
  businessWhatsapp: "919654820152",
  founderName: "Aditya Yadav",
  founderRole: "Founder & CEO",
  founderPhone: "+91 99367 06276",
  founderPhoneE164: "+919936706276",
  // Disabled until the founder number is confirmed on WhatsApp and explicitly configured in Settings.
  founderWhatsapp: "",
  email: "hello@webspark360.com",
  supportEmail: "support@webspark360.com",
  techEmail: "tech@webspark360.com",
  address: "Noida, Uttar Pradesh, India",
} as const;

export interface ResolvedContacts {
  siteName: string;
  businessPhone: string;
  businessPhoneE164: string;
  businessTelHref: string;
  businessWhatsapp: string;
  businessWhatsappHref: string;
  founderName: string;
  founderRole: string;
  founderPhone: string;
  founderPhoneE164: string;
  founderTelHref: string;
  founderWhatsapp: string;
  founderWhatsappHref: string;
  email: string;
  supportEmail: string;
  techEmail: string;
  address: string;
}

function normalizePhoneDigits(input?: string | null): string {
  const digits = (input || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

export function toE164Phone(input?: string | null): string {
  const digits = normalizePhoneDigits(input);
  return digits ? `+${digits}` : "";
}

export function toTelHref(input?: string | null): string {
  const e164 = toE164Phone(input);
  return e164 ? `tel:${e164}` : "";
}

export function toWhatsAppDigits(input?: string | null): string {
  return normalizePhoneDigits(input);
}

export function toWhatsAppHref(
  input?: string | null,
  prefillText?: string,
): string {
  const digits = toWhatsAppDigits(input);
  if (!digits) return "";
  const query = prefillText?.trim()
    ? `?text=${encodeURIComponent(prefillText.trim())}`
    : "";
  return `https://wa.me/${digits}${query}`;
}

const LEGACY_FOUNDER_DIGITS = "919936706276";

/**
 * Resolves company-primary and founder-direct contact settings cleanly from DB Setting rows.
 * If an older database still only stores the legacy founder number inside `phone`/`whatsapp`
 * without `founderPhone` configured yet, this promotes +91 96548 20152 as company primary while
 * preserving +91 99367 06276 as the secondary founder contact until an admin saves Settings.
 */
export function resolveContactConfig(
  settings?: Record<string, string | undefined>,
): ResolvedContacts {
  const hasExplicitFounderKey = settings?.founderPhone !== undefined;
  const hasExplicitWhatsappKey = settings?.whatsapp !== undefined;
  const rawPhone = settings?.phone?.trim();
  const rawWhatsapp = settings?.whatsapp?.trim();

  const isUnmigratedLegacyPhone =
    !hasExplicitFounderKey &&
    (!rawPhone || toWhatsAppDigits(rawPhone) === LEGACY_FOUNDER_DIGITS);

  const businessPhone = isUnmigratedLegacyPhone
    ? CONTACT_DEFAULTS.businessPhone
    : rawPhone || CONTACT_DEFAULTS.businessPhone;

  const isUnmigratedLegacyWhatsapp =
    !hasExplicitFounderKey &&
    settings?.founderWhatsapp === undefined &&
    (!rawWhatsapp || toWhatsAppDigits(rawWhatsapp) === LEGACY_FOUNDER_DIGITS);

  const businessWhatsapp = isUnmigratedLegacyWhatsapp
    ? CONTACT_DEFAULTS.businessWhatsapp
    : hasExplicitWhatsappKey
      ? toWhatsAppDigits(rawWhatsapp)
      : CONTACT_DEFAULTS.businessWhatsapp;

  const founderPhone = hasExplicitFounderKey
    ? settings?.founderPhone?.trim() || ""
    : CONTACT_DEFAULTS.founderPhone;

  // Task 4 safety: never auto-enable personal WhatsApp unless explicitly saved in Settings.
  const founderWhatsapp =
    settings?.founderWhatsapp !== undefined
      ? toWhatsAppDigits(settings.founderWhatsapp.trim())
      : CONTACT_DEFAULTS.founderWhatsapp;

  return {
    siteName: settings?.siteName?.trim() || CONTACT_DEFAULTS.siteName,
    businessPhone,
    businessPhoneE164: toE164Phone(businessPhone) || CONTACT_DEFAULTS.businessPhoneE164,
    businessTelHref: toTelHref(businessPhone),
    businessWhatsapp,
    businessWhatsappHref: toWhatsAppHref(businessWhatsapp),
    founderName: settings?.founderName?.trim() || CONTACT_DEFAULTS.founderName,
    founderRole: settings?.founderRole?.trim() || CONTACT_DEFAULTS.founderRole,
    founderPhone,
    founderPhoneE164: toE164Phone(founderPhone),
    founderTelHref: toTelHref(founderPhone),
    founderWhatsapp,
    founderWhatsappHref: toWhatsAppHref(founderWhatsapp),
    email: settings?.email?.trim() || CONTACT_DEFAULTS.email,
    supportEmail: settings?.supportEmail?.trim() || CONTACT_DEFAULTS.supportEmail,
    techEmail: settings?.techEmail?.trim() || CONTACT_DEFAULTS.techEmail,
    address: settings?.address?.trim() || CONTACT_DEFAULTS.address,
  };
}
