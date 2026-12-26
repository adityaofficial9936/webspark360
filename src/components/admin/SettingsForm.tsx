"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { updateSettings } from "@/actions/settings";
import {
  BRAND_DEFAULTS,
  SOCIAL_PLATFORM_SPECS,
  checkCompanyProfileEligibility,
  type BrandSocialProfilesRecord,
  type ResolvedBrandConfig,
  type SocialPlatformId,
} from "@/config/brand";
import {
  settingGroups,
  settingHints,
  settingLabels,
  settingPlaceholders,
} from "@/lib/admin-settings";
import { SocialPlatformIcon } from "@/components/ui/SocialPlatformIcon";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";

export function SettingsForm({
  values,
  initialBrand,
}: {
  values: Record<string, string>;
  initialBrand: ResolvedBrandConfig;
}) {
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);

  const [socialProfiles, setSocialProfiles] =
    useState<BrandSocialProfilesRecord>(initialBrand.socialProfiles);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function updateSocialField(
    id: SocialPlatformId,
    patch: Partial<{ url: string; enabled: boolean; verified: boolean }>,
  ) {
    setDirty(true);
    setSocialProfiles((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  }

  const verifiedActiveCount = SOCIAL_PLATFORM_SPECS.filter((spec) => {
    const row = socialProfiles[spec.id];
    const check = checkCompanyProfileEligibility(spec.id, row.url);
    return row.enabled && row.verified && check.valid && !check.personalOrInvalidReason && Boolean(check.normalizedUrl);
  }).length;

  return (
    <form
      className="max-w-4xl space-y-6"
      onChange={() => setDirty(true)}
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setError("");
        setNotice("");
        start(async () => {
          const result = await updateSettings(form);
          if (result.error) {
            setError(result.error);
          } else {
            setDirty(false);
            setNotice("Settings saved");
          }
        });
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="section-title">Settings</h1>
          <p className="mt-1 text-xs text-muted">
            Centralized Company Identity, Official Social Profiles, Dual Business Contacts &amp; Quotation Defaults.
          </p>
        </div>
        {dirty && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Unsaved changes
          </span>
        )}
      </div>

      {/* Brand Identity & Entity Configuration */}
      <section className="space-y-4 rounded-card border border-ink bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Brand Identity &amp; Entity Schema</h2>
            <p className="mt-1 text-xs text-muted">
              Used for public brand copy and <code className="font-mono">Organization</code> / <code className="font-mono">WebSite</code> structured data (<code className="font-mono">https://webspark360.com/#business</code>).
            </p>
          </div>
          <span className="rounded-full border border-border bg-bg-soft px-3 py-1 font-mono text-xs text-ink">
            {BRAND_DEFAULTS.canonicalUrl}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={settingLabels.alternateName}
            name="alternateName"
            defaultValue={values.alternateName ?? initialBrand.alternateName}
            placeholder="WebSpark 360"
          />
          <Input
            label={settingLabels.brandLogoUrl}
            name="brandLogoUrl"
            defaultValue={values.brandLogoUrl ?? initialBrand.brandLogoUrl}
            placeholder={BRAND_DEFAULTS.brandLogoUrl}
          />
        </div>
        <Textarea
          label={settingLabels.brandDescription}
          name="brandDescription"
          className="min-h-[84px]"
          defaultValue={values.brandDescription ?? initialBrand.brandDescription}
        />
      </section>

      {/* Centralized Brand & Social Media Settings */}
      <section className="space-y-4 rounded-card border border-ink bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Official Company Social Profiles</h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
              Single source of truth for Footer, Floating Socials, and <code className="font-mono">Organization.sameAs</code>. Profiles appear publicly <strong>only when Enabled AND Owner Verified</strong>. Public links stay strictly separate from future Phase 13 OAuth tokens.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {verifiedActiveCount} / 7 Verified &amp; Live
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-btn border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-950">
          <span>
            <strong>Founder Personal Profiles</strong> (e.g. Aditya Yadav LinkedIn <code className="font-mono">/in/...</code> or YouTube) belong separately on{" "}
            <code className="font-mono">#founder</code> so company &amp; founder entities never conflict.
          </span>
          <Link
            href="/admin/blog/authors"
            className="font-semibold text-accent underline underline-offset-2"
          >
            Manage Founder Profile →
          </Link>
        </div>

        <input
          type="hidden"
          name="brandSocialProfiles"
          value={JSON.stringify(socialProfiles)}
        />

        <div className="space-y-3">
          {SOCIAL_PLATFORM_SPECS.map((spec) => {
            const entry = socialProfiles[spec.id];
            const check = checkCompanyProfileEligibility(spec.id, entry.url);
            const hasUrl = Boolean(entry.url.trim());
            const blockedWarning = !check.valid || Boolean(check.personalOrInvalidReason);

            return (
              <div
                key={spec.id}
                className="rounded-card border border-border bg-bg-soft/60 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border bg-white text-ink">
                      <SocialPlatformIcon platform={spec.id} className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{spec.label}</p>
                      <p className="text-[11px] text-muted">{spec.companyHint}</p>
                    </div>
                  </div>

                  {hasUrl ? (
                    entry.verified && entry.enabled && !blockedWarning ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Verified &amp; Active
                      </span>
                    ) : blockedWarning ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800">
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        Needs Review / Excluded
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        Unverified / Disabled
                      </span>
                    )
                  ) : (
                    <span className="rounded-full border border-border bg-white px-2.5 py-0.5 text-[11px] text-muted">
                      Not configured
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <input
                      type="url"
                      aria-label={spec.label}
                      placeholder={spec.placeholder}
                      value={entry.url}
                      onChange={(e) => {
                        const nextUrl = e.target.value;
                        updateSocialField(spec.id, {
                          url: nextUrl,
                          // Changing URL automatically resets Verified until confirmed again
                          verified: false,
                        });
                      }}
                      className="h-10 w-full rounded-input border border-border bg-white px-3 text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
                    />
                  </div>
                  {check.valid && check.normalizedUrl && (
                    <a
                      href={check.normalizedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-btn border border-border bg-white px-3 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                    >
                      Open
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-0.5 text-xs">
                  <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={entry.enabled}
                      disabled={!hasUrl || !check.valid}
                      onChange={(e) =>
                        updateSocialField(spec.id, { enabled: e.target.checked })
                      }
                      className="h-4 w-4 accent-accent"
                    />
                    Enable on public site
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={entry.verified}
                      disabled={!hasUrl || blockedWarning}
                      onChange={(e) =>
                        updateSocialField(spec.id, { verified: e.target.checked })
                      }
                      className="h-4 w-4 accent-accent"
                    />
                    Owner Verified (include in Organization.sameAs)
                  </label>
                </div>

                {check.personalOrInvalidReason && (
                  <p className="rounded border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] text-rose-900">
                    {check.personalOrInvalidReason}
                  </p>
                )}
                {!check.personalOrInvalidReason && spec.legacyAuditNote && (
                  <p className="text-[11px] text-muted">{spec.legacyAuditNote}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {settingGroups.map(([title, keys]) => (
        <section
          key={title}
          className="rounded-card border border-ink bg-white p-5"
        >
          <h2 className="mb-4 text-2xl font-bold">{title}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {keys.map((key) => {
              const lower = key.toLowerCase();
              const hint = settingHints[key];
              const hintId = hint ? `${key}-hint` : undefined;
              const type = lower.includes("email")
                ? "email"
                : lower.includes("phone") || lower.includes("whatsapp")
                  ? "tel"
                  : "text";
              return (
                <div key={key} className="space-y-1">
                  <Input
                    label={settingLabels[key]}
                    type={type}
                    name={key}
                    placeholder={settingPlaceholders[key]}
                    aria-describedby={hintId}
                    defaultValue={values[key] ?? ""}
                  />
                  {hint && (
                    <p id={hintId} className="text-xs leading-snug text-muted">
                      {hint}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="taxEnabled"
          defaultChecked={values.taxEnabled === "true"}
          className="size-5 accent-ink"
        />{" "}
        Enable tax on quotations and invoices
      </label>
      {error && (
        <p role="alert" className="font-semibold text-danger">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </Button>
      {notice && <Toast message={notice} dismiss={() => setNotice("")} />}
    </form>
  );
}
