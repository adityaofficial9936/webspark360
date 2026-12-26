import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  CASE_STUDY_PROVENANCES,
  PROVENANCE_LABELS,
  caseStudyPayloadSchema,
  computeCaseStudyIndexNowPaths,
  createRrrEngineeringDraftTemplate,
  evaluateCaseStudySeoWarnings,
  resolveCaseStudyStatusFields,
  validateCaseStudyPublishReadiness,
} from "../src/lib/case-study-workflow.ts";
import { buildCaseStudyUtmUrl } from "../src/lib/blog-social-bridge.ts";
import { ORG_ID, buildCaseStudySchema } from "../src/lib/seo-schema.ts";
import { validateIndexNowUrls } from "../src/lib/indexnow-core.ts";

describe("Phase 9.2 Case Study Validation, Provenance & Confidentiality", () => {
  it("enforces all 4 distinct project provenance types cleanly", () => {
    assert.deepEqual(CASE_STUDY_PROVENANCES, [
      "CLIENT_PROJECT",
      "INTERNAL_PLATFORM",
      "UI_SHOWCASE",
      "EXPERIMENTAL",
    ]);
    for (const p of CASE_STUDY_PROVENANCES) {
      assert.ok(PROVENANCE_LABELS[p].length > 5);
    }
  });

  it("blocks publishing Genuine Client Projects without clientPermissionApproved", () => {
    const blocked = validateCaseStudyPublishReadiness({
      status: "PUBLISHED",
      provenance: "CLIENT_PROJECT",
      clientPermissionApproved: false,
      summary: "Corporate industrial power systems website delivered in Next.js.",
    });
    assert.equal(blocked.ok, false);

    const allowed = validateCaseStudyPublishReadiness({
      status: "PUBLISHED",
      provenance: "CLIENT_PROJECT",
      clientPermissionApproved: true,
      summary: "Corporate industrial power systems website delivered in Next.js.",
    });
    assert.equal(allowed.ok, true);

    const draftAllowed = validateCaseStudyPublishReadiness({
      status: "DRAFT",
      provenance: "CLIENT_PROJECT",
      clientPermissionApproved: false,
      summary: "Draft summary pending review.",
    });
    assert.equal(draftAllowed.ok, true);
  });

  it("validates slugs, HTTPS client websites, screenshot alt text, and blocks unsafe URLs", () => {
    const bad = caseStudyPayloadSchema.safeParse({
      title: "Test Project",
      slug: "Bad Slug!",
      client: "ACME",
      clientWebsite: "http://insecure.example.com",
      provenance: "CLIENT_PROJECT",
      summary: "Too short",
      screenshots: [{ url: "/images/work/rrr-engineering.webp", altText: "" }],
      status: "DRAFT",
    });
    assert.equal(bad.success, false);

    const good = caseStudyPayloadSchema.safeParse({
      title: "RRR Engineering Corporate Website",
      slug: "rrr-engineering-website",
      client: "RRR Engineering Private Limited",
      clientWebsite: "https://rrrengineeringpvtltd.com",
      industry: "Engineering & Industrial",
      provenance: "CLIENT_PROJECT",
      summary:
        "Corporate website built with responsive product catalog and WhatsApp quoting.",
      screenshots: [
        {
          url: "/images/work/rrr-engineering.webp",
          altText: "RRR Engineering desktop homepage preview",
          caption: "Homepage overview",
          sortOrder: 0,
          permissionConfirmed: false,
        },
      ],
      relatedServices: ["website-development"],
      status: "DRAFT",
    });
    assert.equal(good.success, true);
  });

  it("provides RRR Engineering draft outline strictly from verified facts without inventing metrics or permission", () => {
    const draft = createRrrEngineeringDraftTemplate();
    assert.equal(draft.client, "RRR Engineering Private Limited");
    assert.equal(draft.clientWebsite, "https://rrrengineeringpvtltd.com");
    assert.equal(draft.provenance, "CLIENT_PROJECT");
    assert.equal(draft.status, "DRAFT");
    assert.equal(draft.clientPermissionApproved, false);
    assert.equal(draft.projectDuration, "");
    assert.deepEqual(draft.verifiedOutcomes, []);
    assert.equal(draft.relatedServices.includes("website-development"), true);

    const warnings = evaluateCaseStudySeoWarnings(draft);
    assert.equal(
      warnings.some((w) => w.code === "CLIENT_PERMISSION_REQUIRED"),
      true,
    );
    assert.equal(
      warnings.some((w) => w.code === "UNRESOLVED_PLACEHOLDERS"),
      true,
    );
    assert.equal(
      warnings.some((w) => w.code === "UNCONFIRMED_SCREENSHOT_MEDIA"),
      true,
    );

    const blockedByPlaceholders = validateCaseStudyPublishReadiness({
      ...draft,
      status: "PUBLISHED",
      clientPermissionApproved: true,
      screenshots: draft.screenshots.map((s) => ({
        ...s,
        permissionConfirmed: true,
      })),
    });
    assert.equal(blockedByPlaceholders.ok, false);

    const blockedByScreenshotPermission = validateCaseStudyPublishReadiness({
      ...draft,
      status: "PUBLISHED",
      clientPermissionApproved: true,
      requirements: "Confirmed industrial catalog site requirements.",
      challenges: "Confirmed offline visibility challenge.",
    });
    assert.equal(blockedByScreenshotPermission.ok, false);

    const readyWithoutFabricatedMetrics = validateCaseStudyPublishReadiness({
      ...draft,
      status: "PUBLISHED",
      clientPermissionApproved: true,
      requirements: "Confirmed industrial catalog site requirements.",
      challenges: "Confirmed offline visibility challenge.",
      screenshots: draft.screenshots.map((s) => ({
        ...s,
        permissionConfirmed: true,
      })),
    });
    assert.equal(readyWithoutFabricatedMetrics.ok, true);
  });

  it("synchronizes status transitions with backward-compatible isActive flags cleanly", () => {
    const pub = resolveCaseStudyStatusFields({ nextStatus: "PUBLISHED" });
    assert.equal(pub.isActive, true);
    assert.equal(pub.status, "PUBLISHED");
    assert.ok(pub.publishedAt instanceof Date);

    const arch = resolveCaseStudyStatusFields({
      nextStatus: "ARCHIVED",
      existingPublishedAt: pub.publishedAt,
    });
    assert.equal(arch.isActive, false);
    assert.equal(arch.status, "ARCHIVED");
    assert.ok(arch.archivedAt instanceof Date);
  });
});

describe("Phase 9.2 SEO, Schema, IndexNow, RBAC & Privacy Security", () => {
  it("gates IndexNow to published non-noindex case studies and blocks /portfolio/preview/*", () => {
    assert.deepEqual(
      computeCaseStudyIndexNowPaths({
        before: null,
        after: { slug: "draft-cs", status: "DRAFT", noindex: false },
      }),
      [],
    );
    assert.deepEqual(
      computeCaseStudyIndexNowPaths({
        before: null,
        after: { slug: "hidden-cs", status: "PUBLISHED", noindex: true },
      }),
      [],
    );
    assert.deepEqual(
      computeCaseStudyIndexNowPaths({
        before: { slug: "old-cs", status: "PUBLISHED", noindex: false },
        after: { slug: "new-cs", status: "PUBLISHED", noindex: false },
      }),
      ["/work", "/portfolio/old-cs", "/portfolio/new-cs"],
    );

    const idx = validateIndexNowUrls([
      "https://webspark360.com/portfolio/preview/abc123",
      "https://webspark360.com/portfolio/rrr-engineering-website",
    ]);
    assert.deepEqual(idx.valid, [
      "https://webspark360.com/portfolio/rrr-engineering-website",
    ]);
    assert.equal(idx.rejected.length, 1);
  });

  it("builds CreativeWork schema without fabricating Review or AggregateRating nodes", () => {
    const schema = buildCaseStudySchema({
      slug: "rrr-engineering-corporate-website",
      name: "RRR Engineering Private Limited — Website Development",
      description: "Responsive industrial corporate website.",
      imagePath: "/images/work/rrr-engineering.webp",
      industry: "Engineering & Industrial",
      keywords: ["Next.js", "Tailwind CSS"],
      clientWebsite: "https://rrrengineeringpvtltd.com",
    });
    assert.equal(schema["@type"], "CreativeWork");
    assert.equal(
      schema["@id"],
      "https://webspark360.com/portfolio/rrr-engineering-corporate-website#case-study",
    );
    assert.deepEqual(schema.creator, { "@id": ORG_ID });
    assert.equal("aggregateRating" in schema, false);
    assert.equal("review" in schema, false);
  });

  it("supports Phase 13 social UTM compatibility for case studies cleanly", () => {
    assert.equal(
      buildCaseStudyUtmUrl(
        "https://webspark360.com/portfolio/rrr-engineering-website",
        "linkedin",
        "rrr-engineering-website",
      ),
      "https://webspark360.com/portfolio/rrr-engineering-website?utm_source=linkedin&utm_medium=social&utm_campaign=case_study_rrr-engineering-website",
    );
  });

  it("enforces RBAC, protected preview, /work canonical consolidation, approved-only testimonials & PII-free analytics", () => {
    const root = process.cwd();

    const actionsSrc = fs.readFileSync(
      path.join(root, "src/actions/case-studies.ts"),
      "utf8",
    );
    assert.equal(/SALES/.test(actionsSrc), false);
    assert.equal(
      /transitionCaseStudyStatusAction[\s\S]{0,120}requireRole\(\["ADMIN"\]\)/.test(actionsSrc),
      true,
    );
    assert.equal(
      /deleteCaseStudyAction[\s\S]{0,120}requireRole\(\["ADMIN"\]\)/.test(actionsSrc),
      true,
    );
    assert.equal(/clientPermissionApproved:\s*false/.test(actionsSrc), true);
    assert.equal(/validateCaseStudyPublishReadiness/.test(actionsSrc), true);
    assert.equal(/parseScreenshotsJson/.test(actionsSrc), true);
    assert.equal(/isActive:\s*true/.test(actionsSrc), true);

    const catalogLibSrc = fs.readFileSync(
      path.join(root, "src/lib/admin-catalog.ts"),
      "utf8",
    );
    assert.equal(/"portfolioItem"/.test(catalogLibSrc), true);
    assert.equal(
      /\["post",\s*"portfolioItem",\s*"termsSection",\s*"infrastructureTerm"\]\.includes\(kind\)\)\s*return\s*\["ADMIN"\]/.test(
        catalogLibSrc,
      ),
      true,
    );

    const previewSrc = fs.readFileSync(
      path.join(root, "src/app/(public)/portfolio/preview/[id]/page.tsx"),
      "utf8",
    );
    assert.equal(/requireRole\(\[Role\.ADMIN, Role\.DEVELOPER\]\)/.test(previewSrc), true);
    assert.equal(/index:\s*false,\s*follow:\s*false/.test(previewSrc), true);

    const portfolioIdxSrc = fs.readFileSync(
      path.join(root, "src/app/(public)/portfolio/page.tsx"),
      "utf8",
    );
    assert.equal(/index:\s*false/.test(portfolioIdxSrc), true);
    assert.equal(/canonicalUrl\("\/work"\)/.test(portfolioIdxSrc), true);

    const sitemapSrc = fs.readFileSync(
      path.join(root, "src/app/sitemap.ts"),
      "utf8",
    );
    assert.equal(/loadIndexableCaseStudyEntries/.test(sitemapSrc), true);
    assert.equal(/\/portfolio"\s*}/.test(sitemapSrc), false);

    const robotsSrc = fs.readFileSync(path.join(root, "src/app/robots.ts"), "utf8");
    assert.equal(/\/portfolio\/preview/.test(robotsSrc), true);

    const articleViewSrc = fs.readFileSync(
      path.join(root, "src/components/portfolio/CaseStudyArticleView.tsx"),
      "utf8",
    );
    assert.equal(/item\.testimonial && item\.testimonial\.isActive/.test(articleViewSrc), true);
    assert.equal(/rating|★/i.test(articleViewSrc), false);

    const analyticsSrc = fs.readFileSync(
      path.join(root, "src/lib/analytics.ts"),
      "utf8",
    );
    assert.equal(/view_case_study/.test(analyticsSrc), true);
    assert.equal(/case_study_cta_click/.test(analyticsSrc), true);
    assert.equal(/case_study_live_site_click/.test(analyticsSrc), true);
  });
});
