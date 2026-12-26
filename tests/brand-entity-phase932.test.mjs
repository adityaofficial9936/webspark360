import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import manifest from "../src/app/manifest.ts";
import {
  BRAND_DEFAULTS,
  checkCompanyProfileEligibility,
  parseAndValidateBrandSocialProfiles,
  resolveBrandConfig,
} from "../src/config/brand.ts";
import { settingsSchema } from "../src/lib/admin-settings.ts";
import {
  FOUNDER_ID,
  ORG_ID,
  WEBSITE_ID,
  buildFounderPersonSchema,
  buildOrganizationSchema,
  buildWebSiteSchema,
} from "../src/lib/seo-schema.ts";

const root = process.cwd();

describe("Phase 9.3.2 Favicons, Manifest & Brand Identity Assets", () => {
  it("provides custom WebSpark360 favicon.ico, PNG sizes, apple-icon, vector icon, and manifest while preserving historical PDF logo", () => {
    const requiredFiles = [
      "src/app/favicon.ico",
      "src/app/apple-icon.png",
      "src/app/icon.svg",
      "src/app/manifest.ts",
      "public/icons/icon-48x48.png",
      "public/icons/icon-96x96.png",
      "public/icons/icon-192x192.png",
      "public/icons/icon-512x512.png",
      "public/logo/webspark360-brand-mark.png",
      // Must retain legacy PDF asset referenced by quote-pdf.tsx / invoice-pdf.tsx
      "public/logo/webspark360-logo.png",
    ];
    for (const rel of requiredFiles) {
      assert.equal(fs.existsSync(path.join(root, rel)), true, `Missing asset: ${rel}`);
    }

    // Replaced stock 15,086-byte Next.js default favicon with WebSpark360 multi-size ICO
    const icoBytes = fs.statSync(path.join(root, "src/app/favicon.ico")).size;
    assert.notEqual(icoBytes, 15086);
    assert.ok(icoBytes > 1000);

    const mf = manifest();
    assert.equal(mf.name, "WebSpark360 — Web Development & IT Services");
    assert.equal(mf.short_name, "WebSpark360");
    assert.equal(mf.icons?.some((i) => i.sizes === "192x192"), true);
    assert.equal(mf.icons?.some((i) => i.sizes === "512x512"), true);

    const layoutSrc = fs.readFileSync(
      path.join(root, "src/app/layout.tsx"),
      "utf8",
    );
    assert.equal(/applicationName:\s*"WebSpark360"/.test(layoutSrc), true);
    assert.equal(/manifest:\s*"\/manifest\.webmanifest"/.test(layoutSrc), true);
    assert.equal(/\/icons\/icon-48x48\.png/.test(layoutSrc), true);
    assert.equal(/\/icons\/icon-192x192\.png/.test(layoutSrc), true);
    assert.equal(/\/apple-icon\.png/.test(layoutSrc), true);
  });
});

describe("Phase 9.3.2 Centralized Social Settings & Personal/Company Entity Separation", () => {
  it("never auto-verifies legacy URLs and excludes unverified, disabled, invalid, or personal profiles", () => {
    // Legacy production DB snapshot without explicit brandSocialProfiles confirmation
    const legacyResolved = resolveBrandConfig({
      siteName: "WebSpark360",
      instagram: "https://www.instagram.com/webspark.360/",
      linkedin: "https://www.linkedin.com/in/webspark-tech-a13086456/",
      facebook: "https://www.facebook.com/profile.php?id=61597652620595",
    });
    assert.equal(legacyResolved.alternateName, BRAND_DEFAULTS.alternateName);
    assert.equal(legacyResolved.socialProfiles.facebook.url, "https://www.facebook.com/profile.php?id=61597652620595");
    assert.equal(legacyResolved.socialProfiles.instagram.verified, false);
    assert.deepEqual(legacyResolved.sameAsUrls, []);
    assert.deepEqual(legacyResolved.verifiedCompanyProfiles, []);

    const mixedState = resolveBrandConfig({
      brandSocialProfiles: JSON.stringify({
        linkedin: {
          url: "https://www.linkedin.com/in/webspark-tech-a13086456/",
          enabled: true,
          verified: true, // Personal /in/ must still be rejected by company resolver
        },
        instagram: {
          url: "https://www.instagram.com/webspark.360/",
          enabled: true,
          verified: false, // Unverified must be excluded
        },
        facebook: {
          url: "https://www.facebook.com/profile.php?id=61597652620595",
          enabled: true,
          verified: true, // Approved company business page
        },
        youtube: {
          url: "https://www.youtube.com/@adityayadav-d6m4z",
          enabled: true,
          verified: true, // Personal founder channel must be excluded from company sameAs
        },
        x: {
          url: "https://x.com/webspark3600",
          enabled: false, // Disabled must be excluded even if verified
          verified: true,
        },
        reddit: {
          url: "https://evil.example.com/user/webspark360",
          enabled: true,
          verified: true, // Wrong host must be rejected
        },
        github: {
          url: "https://github.com/webspark360",
          enabled: true,
          verified: true,
        },
      }),
    });

    assert.deepEqual(mixedState.sameAsUrls, [
      "https://www.facebook.com/profile.php?id=61597652620595",
      "https://github.com/webspark360",
    ]);
  });

  it("validates URL domains, blocks HTTP/OAuth tokens, and rejects personal LinkedIn/FB/YT verification server-side", () => {
    assert.equal(checkCompanyProfileEligibility("linkedin", "http://linkedin.com/company/x").valid, false);
    assert.equal(checkCompanyProfileEligibility("instagram", "https://facebook.com/webspark360").valid, false);
    assert.equal(
      checkCompanyProfileEligibility("x", "https://x.com/webspark3600?access_token=secret123").valid,
      false,
    );

    const personalLinkedinAttempt = parseAndValidateBrandSocialProfiles(
      JSON.stringify({
        linkedin: {
          url: "https://www.linkedin.com/in/webspark-tech-a13086456/",
          enabled: true,
          verified: true,
        },
      }),
    );
    assert.equal(personalLinkedinAttempt.ok, false);

    const personalFbAttempt = parseAndValidateBrandSocialProfiles(
      JSON.stringify({
        facebook: {
          url: "https://www.facebook.com/profile.php?id=61598089490283",
          enabled: true,
          verified: true,
        },
      }),
    );
    assert.equal(personalFbAttempt.ok, false);

    const validCompanySave = parseAndValidateBrandSocialProfiles(
      JSON.stringify({
        linkedin: {
          url: "https://www.linkedin.com/company/webspark360/",
          enabled: true,
          verified: true,
        },
        facebook: {
          url: "https://www.facebook.com/profile.php?id=61597652620595",
          enabled: true,
          verified: true,
        },
      }),
    );
    assert.equal(validCompanySave.ok, true);
  });

  it("emits alternateName on Organization and WebSite, omits empty sameAs, and keeps Founder sameAs separate", () => {
    const orgUnverified = buildOrganizationSchema({
      name: "WebSpark360",
      alternateName: "WebSpark 360",
      telephone: "+91 96548 20152",
      sameAs: [],
    });
    assert.equal(orgUnverified["@id"], ORG_ID);
    assert.equal(orgUnverified.alternateName, "WebSpark 360");
    assert.equal("sameAs" in orgUnverified, false);
    assert.equal(
      orgUnverified.logo.url,
      "https://webspark360.com/logo/webspark360-brand-mark.png",
    );

    const orgVerified = buildOrganizationSchema({
      name: "WebSpark360",
      alternateName: "WebSpark 360",
      sameAs: ["https://www.facebook.com/profile.php?id=61597652620595"],
    });
    assert.deepEqual(orgVerified.sameAs, [
      "https://www.facebook.com/profile.php?id=61597652620595",
    ]);

    const website = buildWebSiteSchema({
      name: "WebSpark360",
      alternateName: "WebSpark 360",
    });
    assert.equal(website["@id"], WEBSITE_ID);
    assert.equal(website.alternateName, "WebSpark 360");
    assert.equal("potentialAction" in website, false);

    const founder = buildFounderPersonSchema({
      name: "Aditya Yadav",
      sameAs: [
        "https://www.linkedin.com/in/webspark-tech-a13086456/",
        "https://www.youtube.com/@adityayadav-d6m4z",
      ],
    });
    assert.equal(founder["@id"], FOUNDER_ID);
    assert.equal(founder.sameAs?.length, 2);
  });

  it("preserves legacy Settings schema compatibility, ADMIN RBAC, crawlable Header Sitelinks, and dynamic public socials", () => {
    const navSrc = fs.readFileSync(
      path.join(root, "src/components/layout/Navbar.tsx"),
      "utf8",
    );
    for (const href of ["/about", "/services", "/pricing", "/work", "/blog", "/contact"]) {
      assert.equal(
        navSrc.includes(href),
        true,
        `Navbar missing sitelink path ${href}`,
      );
    }

    const footerSrc = fs.readFileSync(
      path.join(root, "src/components/layout/Footer.tsx"),
      "utf8",
    );
    const floatingSrc = fs.readFileSync(
      path.join(root, "src/components/layout/FloatingSocials.tsx"),
      "utf8",
    );
    // Ensure old personal/hardcoded URLs are completely removed from UI components
    for (const stale of ["61598089490283", "webspakr360", "@adityayadav-d6m4z"]) {
      assert.equal(footerSrc.includes(stale), false);
      assert.equal(floatingSrc.includes(stale), false);
    }

    const settingsActionSrc = fs.readFileSync(
      path.join(root, "src/actions/settings.ts"),
      "utf8",
    );
    assert.equal(/requireRole\(\["ADMIN"\]\)/.test(settingsActionSrc), true);
    assert.equal(/parseAndValidateBrandSocialProfiles/.test(settingsActionSrc), true);

    assert.equal(
      settingsSchema.safeParse({
        siteName: "WebSpark360",
        email: "hello@webspark360.com",
        supportEmail: "support@webspark360.com",
        techEmail: "tech@webspark360.com",
        phone: "+91 96548 20152",
        founderPhone: "+91 99367 06276",
        whatsapp: "919654820152",
        founderWhatsapp: "",
        founderName: "Aditya Yadav",
        founderRole: "Founder & CEO",
        address: "Noida, Uttar Pradesh, India",
        projectsDelivered: "50+",
        happyCustomers: "30+",
        quoteValidityDays: "15",
        advance: "40",
        development: "30",
        launch: "30",
        taxEnabled: "false",
      }).success,
      true,
    );
  });
});
