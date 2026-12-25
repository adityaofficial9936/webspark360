import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  CONTACT_DEFAULTS,
  resolveContactConfig,
  toE164Phone,
  toTelHref,
  toWhatsAppHref,
} from "../src/config/contacts.ts";
import { settingLabels, settingsSchema } from "../src/lib/admin-settings.ts";
import {
  FOUNDER_ID,
  ORG_ID,
  buildFounderPersonSchema,
  buildOrganizationSchema,
} from "../src/lib/seo-schema.ts";

const root = process.cwd();

describe("Phase 8.7.1 Dual Contact Configuration", () => {
  it("formats Indian & E.164 phone and WhatsApp links accurately", () => {
    assert.equal(toE164Phone("+91 96548 20152"), "+919654820152");
    assert.equal(toE164Phone("9654820152"), "+919654820152");
    assert.equal(toTelHref("+91 96548 20152"), "tel:+919654820152");
    assert.equal(toTelHref("+91 99367 06276"), "tel:+919936706276");
    assert.equal(toWhatsAppHref("919654820152"), "https://wa.me/919654820152");
    assert.equal(toWhatsAppHref(""), "");
  });

  it("preserves legacy single-number DB installations without overwriting founder contact or enabling personal WhatsApp", () => {
    const legacyDbState = resolveContactConfig({
      phone: "+91 99367 06276",
      whatsapp: "919936706276",
      email: "hello@webspark360.com",
    });

    assert.equal(legacyDbState.businessPhone, "+91 96548 20152");
    assert.equal(legacyDbState.businessTelHref, "tel:+919654820152");
    assert.equal(legacyDbState.businessWhatsappHref, "https://wa.me/919654820152");
    assert.equal(legacyDbState.founderPhone, "+91 99367 06276");
    assert.equal(legacyDbState.founderTelHref, "tel:+919936706276");
    assert.equal(legacyDbState.founderWhatsapp, "");
    assert.equal(legacyDbState.founderWhatsappHref, "");
  });

  it("honors explicit Admin settings including optional founder WhatsApp only when configured", () => {
    const migrated = resolveContactConfig({
      phone: "+91 96548 20152",
      whatsapp: "919654820152",
      founderPhone: "+91 99367 06276",
      founderWhatsapp: "",
    });
    assert.equal(migrated.businessTelHref, "tel:+919654820152");
    assert.equal(migrated.founderTelHref, "tel:+919936706276");
    assert.equal(migrated.founderWhatsappHref, "");

    const withFounderWa = resolveContactConfig({
      phone: "+91 96548 20152",
      whatsapp: "919654820152",
      founderPhone: "+91 99367 06276",
      founderWhatsapp: "919936706276",
    });
    assert.equal(withFounderWa.founderWhatsappHref, "https://wa.me/919936706276");

    const clearedFounder = resolveContactConfig({
      phone: "+91 96548 20152",
      whatsapp: "919654820152",
      founderPhone: "",
      founderWhatsapp: "",
    });
    assert.equal(clearedFounder.founderPhone, "");
    assert.equal(clearedFounder.founderTelHref, "");

    const disabledCompanyWa = resolveContactConfig({
      phone: "+91 96548 20152",
      whatsapp: "",
      founderPhone: "+91 99367 06276",
      founderWhatsapp: "",
    });
    assert.equal(disabledCompanyWa.businessWhatsapp, "");
    assert.equal(disabledCompanyWa.businessWhatsappHref, "");
  });

  it("provides exact Task 3 Admin setting labels and independent phone validation", () => {
    assert.equal(settingLabels.phone, "Primary Business Phone");
    assert.equal(settingLabels.founderPhone, "Founder Direct Phone");
    assert.equal(settingLabels.whatsapp, "Business WhatsApp Number");
    assert.equal(settingLabels.founderWhatsapp, "Founder WhatsApp Number (Optional)");
    assert.equal(settingLabels.founderName, "Founder Name");
    assert.equal(settingLabels.founderRole, "Founder Designation");

    const validPayload = {
      siteName: "WebSpark360",
      email: "hello@webspark360.com",
      supportEmail: "support@webspark360.com",
      techEmail: "tech@webspark360.com",
      phone: CONTACT_DEFAULTS.businessPhone,
      whatsapp: CONTACT_DEFAULTS.businessWhatsapp,
      founderPhone: CONTACT_DEFAULTS.founderPhone,
      founderWhatsapp: "",
      founderName: CONTACT_DEFAULTS.founderName,
      founderRole: CONTACT_DEFAULTS.founderRole,
      address: "Noida, Uttar Pradesh, India",
      projectsDelivered: "50+",
      happyCustomers: "30+",
      instagram: "",
      linkedin: "",
      facebook: "",
      quoteValidityDays: "15",
      advance: "40",
      development: "30",
      launch: "30",
      taxEnabled: "false",
    };

    assert.equal(settingsSchema.safeParse(validPayload).success, true);
    assert.equal(
      settingsSchema.safeParse({ ...validPayload, whatsapp: "" }).success,
      true,
    );
    assert.equal(
      settingsSchema.safeParse({ ...validPayload, founderWhatsapp: "919936706276" }).success,
      true,
    );
    assert.equal(
      settingsSchema.safeParse({ ...validPayload, founderWhatsapp: "invalid" }).success,
      false,
    );
    assert.equal(
      settingsSchema.safeParse({ ...validPayload, phone: "" }).success,
      false,
    );
  });

  it("emits valid E.164 company & founder telephone values in JSON-LD", () => {
    const org = buildOrganizationSchema({
      name: "WebSpark360",
      email: "hello@webspark360.com",
      supportEmail: "support@webspark360.com",
      telephone: "+91 96548 20152",
      address: "Noida, Uttar Pradesh, India",
    });
    assert.equal(org["@id"], ORG_ID);
    assert.equal(org.telephone, "+919654820152");
    assert.equal(org.contactPoint[0].contactType, "sales");
    assert.equal(org.contactPoint[0].telephone, "+919654820152");
    assert.equal(org.contactPoint[1].contactType, "customer support");
    assert.equal(org.contactPoint[1].telephone, "+919654820152");
    assert.deepEqual(org.founder, { "@id": FOUNDER_ID });

    const person = buildFounderPersonSchema({
      address: "Noida, Uttar Pradesh, India",
      telephone: "+91 99367 06276",
    });
    assert.equal(person["@id"], FOUNDER_ID);
    assert.equal(person.telephone, "+919936706276");
    assert.deepEqual(person.worksFor, { "@id": ORG_ID });

    const hiddenPhonePerson = buildFounderPersonSchema({
      address: "Noida, Uttar Pradesh, India",
      telephone: "",
    });
    assert.equal("telephone" in hiddenPhonePerson, false);
  });

  it("enforces dual-contact placement, gated founder WhatsApp, and PII-free analytics params", () => {
    const navbarSrc = fs.readFileSync(path.join(root, "src/components/layout/Navbar.tsx"), "utf8");
    assert.equal(navbarSrc.includes("businessTelHref"), true);
    assert.equal(navbarSrc.includes('contactType="business"'), true);
    assert.equal(navbarSrc.includes("99367"), false);

    const waSrc = fs.readFileSync(path.join(root, "src/components/layout/WhatsAppButton.tsx"), "utf8");
    assert.equal(waSrc.includes("CONTACT_DEFAULTS.businessWhatsapp"), true);
    assert.equal(waSrc.includes("99367"), false);
    assert.equal(waSrc.includes('trackWhatsappClick("floating_button", "business")'), true);

    const footerSrc = fs.readFileSync(path.join(root, "src/components/layout/Footer.tsx"), "utf8");
    assert.equal(footerSrc.includes('contactType="business"'), true);
    assert.equal(footerSrc.includes('contactType="founder"'), true);
    assert.equal(footerSrc.includes("founderWhatsappHref &&"), true);

    const contactSrc = fs.readFileSync(path.join(root, "src/app/(public)/contact/page.tsx"), "utf8");
    assert.equal(contactSrc.includes("BUSINESS &amp; SALES ENQUIRIES"), true);
    assert.equal(contactSrc.includes("FOUNDER DIRECT CONTACT"), true);
    assert.equal(contactSrc.includes("data.contacts.founderWhatsappHref &&"), true);

    const aboutSrc = fs.readFileSync(path.join(root, "src/app/(public)/about/page.tsx"), "utf8");
    assert.equal(aboutSrc.includes('contactType="founder"'), true);
    assert.equal(aboutSrc.includes("data.contacts.founderWhatsappHref &&"), true);

    const analyticsSrc = fs.readFileSync(path.join(root, "src/lib/analytics.ts"), "utf8");
    assert.equal(analyticsSrc.includes("contact_type: contactType"), true);
    assert.equal(analyticsSrc.includes('contact_method: "phone"'), true);
    assert.equal(analyticsSrc.includes('contact_method: "whatsapp"'), true);
    assert.equal(analyticsSrc.includes("placement"), true);
    assert.equal(waSrc.includes("stopImmediatePropagation"), true);
    const trackedLinkSrc = fs.readFileSync(
      path.join(root, "src/components/analytics/TrackedLink.tsx"),
      "utf8",
    );
    assert.equal(trackedLinkSrc.includes("stopImmediatePropagation"), true);
  });
});
