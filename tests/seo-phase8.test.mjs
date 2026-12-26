import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  LEGACY_SERVICE_REDIRECTS,
  LEGACY_SERVICE_REDIRECT_MAP,
  LEGACY_SERVICE_SLUGS,
  SERVICES,
} from "../src/config/services.ts";
import { SERVICE_PAGE_CONTENT } from "../src/config/service-pages.ts";
import { WORK_PROJECTS } from "../src/config/work.ts";
import {
  FOUNDER_ID,
  ORG_ID,
  WEBSITE_ID,
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildFounderPersonSchema,
  buildOrganizationSchema,
  buildPricingOfferCatalogSchema,
  buildServiceSchema,
  buildServicesListSchema,
  buildWebPageSchema,
  buildWebSiteSchema,
  serializeJsonLd,
} from "../src/lib/seo-schema.ts";
import { validateIndexNowUrls } from "../src/lib/indexnow-core.ts";

describe("Canonical services & legacy 308 consolidation", () => {
  it("defines exactly 9 canonical services with zero legacy duplicates", () => {
    assert.equal(SERVICES.length, 9);
    const slugs = new Set(SERVICES.map((s) => s.slug));
    assert.equal(slugs.size, 9);
    for (const legacySlug of LEGACY_SERVICE_SLUGS) {
      assert.equal(slugs.has(legacySlug), false, `Legacy slug ${legacySlug} must not be canonical`);
    }
  });

  it("maps all 5 legacy service URLs cleanly to canonical targets without chains", () => {
    assert.deepEqual(LEGACY_SERVICE_REDIRECT_MAP, {
      "seo-and-growth": "seo-growth",
      "shopify-and-e-commerce": "shopify-ecommerce",
      "ai-and-automation": "ai-automation",
      "crm-solutions": "crm-chatbots",
      chatbots: "crm-chatbots",
    });

    const canonicalSet = new Set(SERVICES.map((s) => s.slug));
    assert.equal(LEGACY_SERVICE_REDIRECTS.length, 5);
    for (const r of LEGACY_SERVICE_REDIRECTS) {
      assert.equal(canonicalSet.has(r.canonicalSlug), true);
      assert.equal(LEGACY_SERVICE_SLUGS.has(r.canonicalSlug), false);
    }
  });

  it("prevents IndexNow from submitting legacy redirected URLs", () => {
    const legacyUrls = LEGACY_SERVICE_REDIRECTS.map(
      (r) => `https://webspark360.com${r.source}`,
    );
    const { valid, rejected } = validateIndexNowUrls([
      ...legacyUrls,
      "https://webspark360.com/services/seo-growth",
    ]);
    assert.deepEqual(valid, ["https://webspark360.com/services/seo-growth"]);
    assert.equal(rejected.length, 5);
  });
});

describe("Phase 8.2 Structured Data (Schema.org) integrity", () => {
  it("enforces consistent entity @ids without LocalBusiness/SearchAction/Product fabrication", () => {
    const org = buildOrganizationSchema({
      name: "WebSpark360",
      address: "Noida, Uttar Pradesh, India",
      email: "hello@webspark360.com",
      supportEmail: "support@webspark360.com",
      telephone: "+91 96548 20152",
    });
    assert.equal(org["@type"], "Organization");
    assert.equal(org["@id"], ORG_ID);
    assert.equal(org.alternateName, "WebSpark 360");
    assert.equal(org.telephone, "+919654820152");
    assert.deepEqual(org.founder, { "@id": FOUNDER_ID });
    assert.equal("sameAs" in org, false);
    assert.equal("streetAddress" in org.address, false);
    assert.equal("aggregateRating" in org, false);

    const founder = buildFounderPersonSchema({
      address: "Noida, Uttar Pradesh, India",
      telephone: "+91 99367 06276",
    });
    assert.equal(founder["@type"], "Person");
    assert.equal(founder["@id"], FOUNDER_ID);
    assert.equal(founder.name, "Aditya Yadav");
    assert.equal(founder.telephone, "+919936706276");

    const website = buildWebSiteSchema();
    assert.equal(website["@type"], "WebSite");
    assert.equal(website["@id"], WEBSITE_ID);
    assert.deepEqual(website.publisher, { "@id": ORG_ID });
    assert.equal("potentialAction" in website, false);
  });

  it("builds valid /services ItemList without undefined origin & preserves INR Offer semantics", () => {
    const list = buildServicesListSchema(
      SERVICES.map((s) => ({
        slug: s.slug,
        name: s.title,
        description: s.description,
        imagePath: s.image,
        startingPrice: s.startingPrice,
      })),
    );
    assert.equal(list["@type"], "ItemList");
    assert.equal(list.numberOfItems, 9);
    for (const item of list.itemListElement) {
      assert.match(item.item.url, /^https:\/\/webspark360\.com\/services\/[a-z-]+$/);
      assert.equal(item.item.offers.priceCurrency, "INR");
      assert.equal(item.item.offers.priceSpecification["@type"], "PriceSpecification");
    }

    const serviceNode = buildServiceSchema({
      slug: "website-development",
      name: "Website Development",
      description: "Business websites built with Next.js",
      startingPrice: 7999,
      isStartingFrom: true,
    });
    assert.equal(serviceNode.provider["@id"], ORG_ID);
    assert.equal(serviceNode.url, "https://webspark360.com/services/website-development");
  });

  it("models pricing packages accurately in INR without Product schema", () => {
    const catalog = buildPricingOfferCatalogSchema({
      websitePlans: [
        { slug: "starter", name: "Starter", description: "1 page", price: 7999, isStartingFrom: false },
        { slug: "premium", name: "Premium", description: "10 pages", price: 22999, isStartingFrom: true },
      ],
      specializedServices: [
        { slug: "cloud-services", title: "Cloud Services", shortDescription: "DNS & SSL", startingPrice: 1500 },
      ],
    });
    const raw = JSON.stringify(catalog);
    assert.equal(raw.includes('"@type":"Product"'), false);
    const starterOffer = catalog.itemListElement[0].itemListElement[0];
    const premiumOffer = catalog.itemListElement[0].itemListElement[1];
    assert.equal(starterOffer.price, 7999);
    assert.equal(premiumOffer.priceSpecification.minPrice, 22999);
    assert.equal("price" in premiumOffer, false);
  });

  it("builds BreadcrumbList, FAQPage (non-empty only), WebPage, BlogPosting, and escapes </script>", () => {
    const crumbs = [
      { label: "Home", path: "/" },
      { label: "Services", path: "/services" },
      { label: "SEO & Growth", path: "/services/seo-growth" },
    ];
    const breadcrumbNode = buildBreadcrumbSchema(crumbs, "/services/seo-growth");
    assert.equal(breadcrumbNode.itemListElement.length, 3);
    assert.equal(breadcrumbNode.itemListElement[0].item, "https://webspark360.com");
    assert.equal(breadcrumbNode.itemListElement[2].item, "https://webspark360.com/services/seo-growth");

    assert.equal(buildFaqSchema([], "/services/ui-ux-design"), null);
    const faq = buildFaqSchema(
      [{ question: "How long?", answer: "5 to 7 working days." }],
      "/services/website-development",
    );
    assert.equal(faq?.["@type"], "FAQPage");
    assert.equal(faq?.mainEntity.length, 1);

    const post = buildBlogPostingSchema({
      slug: "nextjs-seo-checklist",
      headline: "Next.js SEO Checklist",
      description: "Production technical SEO checklist",
    });
    assert.equal(post["@type"], "BlogPosting");
    assert.equal(post.author["@type"], "Organization");
    assert.deepEqual(post.publisher, { "@id": ORG_ID });

    const page = buildWebPageSchema({
      path: "/about",
      name: "About WebSpark360",
      description: "About",
      type: "AboutPage",
    });
    assert.equal(page["@type"], "AboutPage");

    const serialized = serializeJsonLd({ evil: "</script><script>alert(1)</script>" });
    assert.equal(serialized.includes("</script>"), false);
    assert.equal(serialized.includes("\\u003c/script>"), true);
  });
});

describe("Source regression checks for Phase 8.2 fixes", () => {
  it("fixes /services page origin bug, /about H1, Hero clone semantics, Navbar FAQ & Footer /work links", () => {
    const root = process.cwd();
    const servicesSrc = fs.readFileSync(
      path.join(root, "src/app/(public)/services/page.tsx"),
      "utf8",
    );
    assert.equal(/\$\{origin\}/.test(servicesSrc), false);

    const aboutHeroSrc = fs.readFileSync(
      path.join(root, "src/components/sections/AboutScrollHero.tsx"),
      "utf8",
    );
    assert.equal(/<h1[\s>]/.test(aboutHeroSrc), true);

    const heroSrc = fs.readFileSync(
      path.join(root, "src/components/sections/Hero.tsx"),
      "utf8",
    );
    assert.equal(/ctaHref:\s*"\/work"/.test(heroSrc), true);
    assert.equal(/isClone/.test(heroSrc), true);

    const navbarSrc = fs.readFileSync(
      path.join(root, "src/components/layout/Navbar.tsx"),
      "utf8",
    );
    assert.equal(/href:\s*"\/#faq"/.test(navbarSrc), false);

    const footerSrc = fs.readFileSync(
      path.join(root, "src/components/layout/Footer.tsx"),
      "utf8",
    );
    assert.equal(/SERVICES\.slice\(0,\s*5\)/.test(footerSrc), false);
    assert.equal(/href="\/portfolio">Our Work/.test(footerSrc), false);
  });
});

describe("Phase 8.4 all-9 service pages editorial, FAQ, and linking checks", () => {
  it("provides unique buyer SEO titles, H1s, descriptions, FAQs, and process steps for all 9 services", () => {
    const titles = new Set();
    const descs = new Set();
    const h1s = new Set();
    const validWorkIds = new Set(WORK_PROJECTS.map((p) => p.id));
    const canonicalSlugs = new Set(SERVICES.map((s) => s.slug));

    for (const s of SERVICES) {
      const content = SERVICE_PAGE_CONTENT[s.slug];
      assert.ok(content, `Missing Phase 8.4 page content for ${s.slug}`);
      assert.equal(content.seoTitle.includes("WebSpark360"), false, `${s.slug} seoTitle should omit duplicate suffix`);
      titles.add(content.seoTitle);
      descs.add(content.seoDescription);
      h1s.add(content.h1);

      assert.ok(content.problems.length >= 3, `${s.slug} needs >= 3 problems`);
      assert.ok(content.projectTypes.length >= 4, `${s.slug} needs >= 4 project types`);
      assert.ok(content.processSteps.length >= 5, `${s.slug} needs >= 5 process steps`);
      assert.ok(
        content.faqs.length >= 3,
        `${s.slug} needs >= 3 tailored FAQs`,
      );
      if (s.slug !== "website-development") {
        assert.ok(content.faqs.length >= 5, `${s.slug} needs >= 5 FAQs`);
      }

      for (const projId of content.verifiedProjectIds) {
        assert.equal(validWorkIds.has(projId), true, `Unknown work project ID ${projId}`);
      }
      assert.equal(content.relatedServices.length, 3);
      for (const rel of content.relatedServices) {
        assert.equal(canonicalSlugs.has(rel.slug), true, `Invalid related slug ${rel.slug}`);
        assert.notEqual(rel.slug, s.slug, `${s.slug} cannot link to itself as related`);
      }
    }

    assert.equal(titles.size, 9);
    assert.equal(descs.size, 9);
    assert.equal(h1s.size, 9);
    assert.equal(
      SERVICE_PAGE_CONTENT["mobile-app-development"].verifiedProjectIds.length,
      0,
      "Mobile app page must not misrepresent web projects as native mobile apps",
    );
    assert.equal(
      SERVICE_PAGE_CONTENT["cloud-services"].verifiedProjectIds.length,
      0,
      "Cloud services page must not claim external client projects unless explicitly verified",
    );

    const allServiceText = Object.values(SERVICE_PAGE_CONTENT)
      .map((item) => JSON.stringify(item).toLowerCase())
      .join("\n");
    for (const forbidden of [
      "zero-downtime",
      "without downtime",
      "guarantee rankings",
      "guaranteed rankings",
      "guaranteed uptime",
      "guarantee traffic",
    ]) {
      assert.equal(
        allServiceText.includes(forbidden),
        false,
        `Service page copy must not contain unverified claim: "${forbidden}"`,
      );
    }
  });

  it("renders FAQ answers natively in SSR HTML without conditional answer omission", () => {
    const faqSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/sections/FAQ.tsx"),
      "utf8",
    );
    assert.equal(/<details/.test(faqSrc), true);
    assert.equal(/<summary/.test(faqSrc), true);
  });
});

describe("Phase 8.5 internal linking, SSR accessibility & architecture checks", () => {
  it("renders industry explorer descriptions/links and legal clauses without hover gating", () => {
    const root = process.cwd();
    const splitSrc = fs.readFileSync(
      path.join(root, "src/components/sections/SplitHoverExplorer.tsx"),
      "utf8",
    );
    assert.equal(/<details/.test(splitSrc), true);
    assert.equal(/<summary/.test(splitSrc), true);
    assert.equal(/\{isActive &&/.test(splitSrc), false);

    const policySrc = fs.readFileSync(
      path.join(root, "src/components/sections/PolicyHoverExplorer.tsx"),
      "utf8",
    );
    assert.equal(/<details\s+open/.test(policySrc), true);
    assert.equal(/onMouseLeave=\{\(\)\s*=>\s*setActiveIndex\(null\)\}/.test(policySrc), false);
    assert.equal(/\{current &&/.test(policySrc), false);
  });

  it("connects all /work projects to valid canonical services without misrepresenting technology", () => {
    const canonicalSlugs = new Set(SERVICES.map((s) => s.slug));
    for (const proj of WORK_PROJECTS) {
      assert.ok(proj.services.length >= 2, `${proj.id} must link to at least 2 relevant services`);
      for (const svc of proj.services) {
        assert.equal(canonicalSlugs.has(svc.slug), true, `${proj.id} invalid service slug ${svc.slug}`);
      }
    }

    const rrr = WORK_PROJECTS.find((p) => p.id === "rrr-engineering");
    assert.ok(rrr?.services.some((s) => s.slug === "website-development"));

    const moonlet = WORK_PROJECTS.find((p) => p.id === "moonlet-ecommerce");
    const moonletShopLink = moonlet?.services.find((s) => s.slug === "shopify-ecommerce");
    assert.ok(moonletShopLink);
    assert.equal(/custom/i.test(moonletShopLink.label), true);

    const montoya = WORK_PROJECTS.find((p) => p.id === "montoya-tennis");
    assert.ok(montoya?.services.some((s) => s.slug === "custom-software"));
  });

  it("ensures /pricing anchor coverage, homepage hub coverage, and semantic breadcrumbs", () => {
    const root = process.cwd();
    const homeSrc = fs.readFileSync(path.join(root, "src/app/(public)/page.tsx"), "utf8");
    assert.equal(/href="\/about"/.test(homeSrc), true);
    assert.equal(/href="\/work"/.test(homeSrc), true);

    const pricingSrc = fs.readFileSync(path.join(root, "src/app/(public)/pricing/page.tsx"), "utf8");
    assert.equal(/id="website-development"/.test(pricingSrc), true);
    assert.equal(/href="\/services\/website-development"/.test(pricingSrc), true);
    assert.equal(/id=\{service\.slug\}/.test(pricingSrc), true);

    const breadcrumbSrc = fs.readFileSync(path.join(root, "src/components/ui/Breadcrumbs.tsx"), "utf8");
    assert.equal(/aria-label="Breadcrumb"/.test(breadcrumbSrc), true);
    assert.equal(/aria-current="page"/.test(breadcrumbSrc), true);
  });
});

describe("Phase 8.7 E-E-A-T, homepage FAQs & transparent provenance checks", () => {
  it("renders homepage FAQ section paired 1:1 with FAQPage JSON-LD", () => {
    const homeSrc = fs.readFileSync(
      path.join(process.cwd(), "src/app/(public)/page.tsx"),
      "utf8",
    );
    assert.equal(/HOME_FAQS/.test(homeSrc), true);
    assert.equal(/buildFaqSchema\(HOME_FAQS,\s*"\/"\)/.test(homeSrc), true);
    assert.equal(/<FAQ items=\{HOME_FAQS\} \/>/.test(homeSrc), true);
  });

  it("distinguishes verified client engagements vs UI showcases on /work without domain-only heuristics", () => {
    assert.equal(WORK_PROJECTS.length, 6);
    for (const proj of WORK_PROJECTS) {
      assert.ok(
        proj.engagementType === "Live Client Website" ||
          proj.engagementType === "UI & Architecture Showcase",
        `${proj.id} missing valid engagementType`,
      );
      assert.ok(proj.provenanceNote.length > 20, `${proj.id} missing provenanceNote`);
    }
    const rrr = WORK_PROJECTS.find((p) => p.id === "rrr-engineering");
    assert.equal(rrr?.engagementType, "Live Client Website");
    const showcaseIds = ["moonlet-ecommerce", "montoya-tennis", "fitness-factory", "croshiya-store", "frontline-coins"];
    for (const id of showcaseIds) {
      assert.equal(
        WORK_PROJECTS.find((p) => p.id === id)?.engagementType,
        "UI & Architecture Showcase",
      );
    }
  });

  it("provides scope clarifiers for all 9 services and Founder Aditya Yadav details on /about", () => {
    const root = process.cwd();
    const pricingSrc = fs.readFileSync(path.join(root, "src/app/(public)/pricing/page.tsx"), "utf8");
    const aboutSrc = fs.readFileSync(path.join(root, "src/app/(public)/about/page.tsx"), "utf8");

    for (const svc of SERVICES) {
      assert.ok(svc.scopeClarifier && svc.scopeClarifier.length > 20, `${svc.slug} missing scopeClarifier`);
    }
    assert.equal(/scopeClarifier/.test(pricingSrc), true);
    assert.equal(/id="engineering-standards"/.test(aboutSrc), true);
    assert.equal(/Aditya Yadav/.test(aboutSrc), true);
  });
});

