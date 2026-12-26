import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_BLOG_CATEGORIES,
  MIN_INDEXABLE_CATEGORY_POSTS,
} from "../src/config/blog.ts";
import {
  evaluateEditorialSeoWarnings,
  parseMarkdownArticle,
  sanitizeSafeUrl,
} from "../src/lib/blog-markdown.ts";
import {
  blogAuthorSchema,
  blogPostPayloadSchema,
  buildDuplicateSlug,
  canTransitionStatus,
  computePostIndexNowPaths,
  isCategoryIndexable,
  resolveWorkflowState,
  slugifyText,
  validateAuthorFormClient,
} from "../src/lib/blog-workflow.ts";
import {
  MAX_CRON_BATCH_SIZE,
  processScheduledBatch,
  verifyCronAuthorization,
} from "../src/lib/blog-scheduler-core.ts";
import {
  PHASE_13_PLATFORMS,
  buildSocialUtmUrl,
} from "../src/lib/blog-social-bridge.ts";
import {
  FOUNDER_ID,
  ORG_ID,
  buildBlogCollectionItemListSchema,
  buildBlogPostingSchema,
} from "../src/lib/seo-schema.ts";
import { validateIndexNowUrls } from "../src/lib/indexnow-core.ts";

describe("Phase 9.1 XSS-safe Markdown AST parser & diagnostics", () => {
  it("strips raw HTML/script tags and blocks unsafe javascript:/data:// URLs", () => {
    const md = [
      "# Body Hero Heading",
      "",
      'Intro with <script>alert(1)</script><b>bold</b> and [bad](javascript:alert(1)) plus [ok](/services/website-development).',
      "",
      "![Bad pic](data:text/html,<script>1</script>)",
      "",
      '![Safe diagram](/images/services/website-development.webp "Architecture diagram")',
    ].join("\n");

    const parsed = parseMarkdownArticle(md);
    assert.equal(parsed.diagnostics.hasBodyH1, true);
    assert.equal(parsed.diagnostics.blockedUrlCount, 2);
    assert.equal(parsed.toc.length, 1);
    assert.equal(parsed.toc[0]?.level, 2);
    assert.equal(parsed.toc[0]?.text, "Body Hero Heading");
    assert.deepEqual(parsed.diagnostics.internalLinks, [
      "/services/website-development",
    ]);

    const serialized = JSON.stringify(parsed.blocks);
    assert.equal(/<script/i.test(serialized), false);
    assert.equal(/javascript:/i.test(serialized), false);
    assert.equal(/data:text\/html/i.test(serialized), false);
    assert.equal(sanitizeSafeUrl("//evil.example/foo"), null);
    assert.equal(sanitizeSafeUrl("https://webspark360.com/pricing"), "https://webspark360.com/pricing");
    assert.equal(sanitizeSafeUrl("/contact"), "/contact");
  });

  it("extracts hierarchical unique TOC anchors, tables, code fences, and reading time", () => {
    const md = [
      "## Overview",
      "",
      "First section with **strong guidance** and `inline-code`.",
      "",
      "### Step Details",
      "",
      "| Plan | Scope | Price |",
      "| --- | --- | --- |",
      "| Starter | 5 pages | ₹7,999 |",
      "",
      "## Overview",
      "",
      "```ts",
      "const status = 'ok';",
      "```",
    ].join("\n");

    const parsed = parseMarkdownArticle(md);
    assert.deepEqual(
      parsed.toc.map((t) => [t.level, t.id]),
      [
        [2, "overview"],
        [3, "step-details"],
        [2, "overview-2"],
      ],
    );
    assert.equal(parsed.blocks.some((b) => b.type === "table"), true);
    assert.equal(parsed.blocks.some((b) => b.type === "code"), true);
    assert.ok(parsed.wordCount >= 15);
    assert.ok(parsed.readingTimeMin >= 1);
  });

  it("produces accurate editorial SEO warnings", () => {
    const parsed = parseMarkdownArticle("# Extra H1\n\nJust a short note.");
    const warnings = evaluateEditorialSeoWarnings({
      title: "Business Website Guide",
      seoTitle: "",
      seoDescription: "",
      excerpt: "Short excerpt.",
      coverImage: "/images/services/website-development.webp",
      coverImageAlt: "",
      primaryKeyword: "ecommerce website cost",
      relatedServices: [],
      parsed,
    });
    const codes = new Set(warnings.map((w) => w.code));
    assert.equal(codes.has("MISSING_SEO_TITLE"), true);
    assert.equal(codes.has("MISSING_META_DESC"), true);
    assert.equal(codes.has("MISSING_FEATURED_ALT"), true);
    assert.equal(codes.has("BODY_H1_NORMALIZED"), true);
    assert.equal(codes.has("NO_INTERNAL_SERVICE_LINKS"), true);
    assert.equal(codes.has("KEYWORD_NOT_IN_TITLE"), true);
  });
});

describe("Phase 9.1 Workflow, Validation, Taxonomy & IndexNow Gating", () => {
  it("enforces valid status transitions and future scheduled timestamps", () => {
    assert.equal(canTransitionStatus("PUBLISHED", "SCHEDULED"), false);
    assert.equal(canTransitionStatus("DRAFT", "SCHEDULED"), true);

    const pastFail = resolveWorkflowState({
      nextStatus: "SCHEDULED",
      scheduledAt: "2020-01-01T00:00:00.000Z",
      now: new Date("2026-12-26T00:00:00.000Z"),
    });
    assert.equal(pastFail.ok, false);

    const futureOk = resolveWorkflowState({
      nextStatus: "SCHEDULED",
      scheduledAt: "2027-01-05T10:00:00.000Z",
      now: new Date("2026-12-26T00:00:00.000Z"),
    });
    assert.equal(futureOk.ok, true);
    if (futureOk.ok) {
      assert.equal(futureOk.status, "SCHEDULED");
      assert.equal(futureOk.isPublished, false);
      assert.ok(futureOk.scheduledAt instanceof Date);
    }

    const published = resolveWorkflowState({
      nextStatus: "PUBLISHED",
      now: new Date("2026-12-26T05:00:00.000Z"),
    });
    assert.equal(published.ok, true);
    if (published.ok) {
      assert.equal(published.isPublished, true);
      assert.equal(published.scheduledAt, null);
    }
  });

  it("gates IndexNow paths solely to public non-noindex articles and blocks /blog/preview/*", () => {
    assert.deepEqual(
      computePostIndexNowPaths({
        before: null,
        after: { slug: "draft-post", status: "DRAFT", noindex: false },
      }),
      [],
    );
    assert.deepEqual(
      computePostIndexNowPaths({
        before: null,
        after: { slug: "hidden-post", status: "PUBLISHED", noindex: true },
      }),
      [],
    );
    assert.deepEqual(
      computePostIndexNowPaths({
        before: { slug: "old-slug", status: "PUBLISHED", noindex: false },
        after: { slug: "new-slug", status: "PUBLISHED", noindex: false },
      }),
      ["/blog", "/blog/old-slug", "/blog/new-slug"],
    );

    const idxRes = validateIndexNowUrls([
      "https://webspark360.com/blog/preview/abc123",
      "https://webspark360.com/blog/valid-guide",
    ]);
    assert.deepEqual(idxRes.valid, ["https://webspark360.com/blog/valid-guide"]);
    assert.equal(idxRes.rejected.length, 1);
  });

  it("defines 10 approved categories and enforces >= 3 published posts for indexability", () => {
    assert.equal(DEFAULT_BLOG_CATEGORIES.length, 10);
    assert.equal(MIN_INDEXABLE_CATEGORY_POSTS, 3);
    assert.equal(isCategoryIndexable(0), false);
    assert.equal(isCategoryIndexable(2), false);
    assert.equal(isCategoryIndexable(3), true);
  });

  it("validates payloads, duplicate slugs, and author schema constraints", () => {
    assert.equal(
      buildDuplicateSlug("site-cost", ["site-cost-copy", "site-cost-copy-2"]),
      "site-cost-copy-3",
    );
    assert.equal(slugifyText("Hello World: Next.js 2027!"), "hello-world-nextjs-2027");

    const badPayload = blogPostPayloadSchema.safeParse({
      title: "Valid Headline",
      slug: "BAD SLUG!",
      excerpt: "Enough excerpt words here.",
      content: "Long enough markdown article body content goes right here.",
      coverImage: "javascript:alert(1)",
      coverImageAlt: "",
      coverImageCaption: "",
      ogImage: "",
      seoTitle: "",
      seoDescription: "",
      canonicalOverride: "https://evil.com/steal",
      noindex: false,
      primaryKeyword: "",
      status: "DRAFT",
      isFeatured: false,
      sortOrder: 0,
      authorId: "",
      categoryId: "",
    });
    assert.equal(badPayload.success, false);

    const validAuthor = blogAuthorSchema.safeParse({
      name: "Aditya Yadav",
      slug: "aditya-yadav",
      designation: "Founder & CEO",
      bio: "Founder leading WebSpark360 engineering and SEO architecture from Noida.",
      avatarImage: "",
      expertise: ["Next.js"],
      schemaPersonId: "https://webspark360.com/#founder",
      linkedin: "https://www.linkedin.com/in/webspark-tech-a13086456/",
      x: "",
      instagram: "",
      youtube: "",
      isActive: true,
    });
    assert.equal(validAuthor.success, true);
  });
});

describe("Phase 9.1 Structured Data, Phase 13 Contracts, Security & Route Architecture", () => {
  it("builds BlogPosting and Collection ItemList JSON-LD cleanly", () => {
    const postSchema = buildBlogPostingSchema({
      slug: "website-cost-india",
      headline: "How Much Does a Business Website Cost in India?",
      description: "Transparent website cost breakdown.",
      imagePath: "/images/services/website-development.webp",
      datePublished: "2026-12-26T06:00:00.000Z",
      authorName: "Aditya Yadav",
      authorPersonId: FOUNDER_ID,
      articleSection: "Website Development",
      wordCount: 950,
      readingTimeMin: 5,
    });
    assert.equal(postSchema["@type"], "BlogPosting");
    assert.equal(postSchema["@id"], "https://webspark360.com/blog/website-cost-india#article");
    assert.deepEqual(postSchema.publisher, { "@id": ORG_ID });
    assert.equal(postSchema.author["@id"], FOUNDER_ID);
    assert.equal(postSchema.wordCount, 950);
    assert.equal(postSchema.timeRequired, "PT5M");

    const listSchema = buildBlogCollectionItemListSchema([
      {
        slug: "website-cost-india",
        title: "Website Cost India",
        description: "Breakdown",
      },
    ]);
    assert.equal(listSchema["@type"], "ItemList");
    assert.equal(listSchema.numberOfItems, 1);
  });

  it("generates Phase 13 social UTM URLs cleanly without coupling to CMS tables", () => {
    assert.equal(PHASE_13_PLATFORMS.length, 6);
    assert.equal(
      buildSocialUtmUrl(
        "https://webspark360.com/blog/website-cost-india",
        "linkedin",
        "website-cost-india",
      ),
      "https://webspark360.com/blog/website-cost-india?utm_source=linkedin&utm_medium=social&utm_campaign=blog_website-cost-india",
    );
  });

  it("verifies RBAC guards, public non-editor bundle split, robots disallow, and sitemap resilience", () => {
    const root = process.cwd();
    const previewSrc = fs.readFileSync(
      path.join(root, "src/app/(public)/blog/preview/[id]/page.tsx"),
      "utf8",
    );
    assert.equal(/requireRole\(\[Role\.ADMIN, Role\.DEVELOPER\]\)/.test(previewSrc), true);
    assert.equal(/Role\.SALES/.test(previewSrc), false);
    assert.equal(/index:\s*false,\s*follow:\s*false/.test(previewSrc), true);

    const actionsSrc = fs.readFileSync(
      path.join(root, "src/actions/blog.ts"),
      "utf8",
    );
    assert.equal(/SALES/.test(actionsSrc), false);
    assert.equal(
      /transitionBlogPostStatusAction[\s\S]{0,200}requireRole\(\["ADMIN"\]\)/.test(actionsSrc),
      true,
    );
    assert.equal(
      /saveBlogCategoryAction[\s\S]{0,120}requireRole\(\["ADMIN"\]\)/.test(actionsSrc),
      true,
    );
    assert.equal(
      /seedDefaultBlogCategoriesAction[\s\S]{0,160}requireRole\(\["ADMIN"\]\)/.test(actionsSrc),
      true,
    );
    assert.equal(
      /deleteBlogPostAction[\s\S]{0,120}requireRole\(\["ADMIN"\]\)/.test(actionsSrc),
      true,
    );
    assert.equal(
      /saveBlogAuthorAction[\s\S]{0,120}requireRole\(\["ADMIN"\]\)/.test(actionsSrc),
      true,
    );

    const adminCatalogSrc = fs.readFileSync(
      path.join(root, "src/lib/admin-catalog.ts"),
      "utf8",
    );
    assert.equal(/\["post",\s*"portfolioItem",\s*"termsSection",\s*"infrastructureTerm"\]\.includes\(kind\)\)\s*return\s*\["ADMIN"\]/.test(adminCatalogSrc), true);

    const sidebarSrc = fs.readFileSync(
      path.join(root, "src/components/layout/AdminSidebar.tsx"),
      "utf8",
    );
    assert.equal(/\["Blog",\s*"blog",\s*BookOpen,\s*"editor"\]/.test(sidebarSrc), true);
    assert.equal(/permission === "editor" && role === "SALES"/.test(sidebarSrc), true);

    const publicBlogSlugSrc = fs.readFileSync(
      path.join(root, "src/app/(public)/blog/[slug]/page.tsx"),
      "utf8",
    );
    assert.equal(/BlogPostEditor/.test(publicBlogSlugSrc), false);
    assert.equal(/getPublishedPostBySlug/.test(publicBlogSlugSrc), true);

    const publicBlogIndexSrc = fs.readFileSync(
      path.join(root, "src/app/(public)/blog/page.tsx"),
      "utf8",
    );
    assert.equal(/BlogPostEditor/.test(publicBlogIndexSrc), false);
    assert.equal(/count > 0 && !hasFiltersOrPagination/.test(publicBlogIndexSrc), true);

    const categoryPageSrc = fs.readFileSync(
      path.join(root, "src/app/(public)/blog/category/[slug]/page.tsx"),
      "utf8",
    );
    assert.equal(/isCategoryIndexable\(data\.total, MIN_INDEXABLE_CATEGORY_POSTS\)/.test(categoryPageSrc), true);

    const robotsSrc = fs.readFileSync(path.join(root, "src/app/robots.ts"), "utf8");
    assert.equal(/\/blog\/preview/.test(robotsSrc), true);

    const sitemapSrc = fs.readFileSync(path.join(root, "src/app/sitemap.ts"), "utf8");
    assert.equal(/noindex:\s*false/.test(sitemapSrc), true);
    assert.equal(/isCategoryIndexable/.test(sitemapSrc), true);

    const mediaApiSrc = fs.readFileSync(
      path.join(root, "src/app/api/admin/media/route.ts"),
      "utf8",
    );
    assert.equal(/status:\s*401/.test(mediaApiSrc), true);
    assert.equal(/status:\s*403/.test(mediaApiSrc), true);
    assert.equal(/detectImageType/.test(mediaApiSrc), true);

    const analyticsSrc = fs.readFileSync(path.join(root, "src/lib/analytics.ts"), "utf8");
    assert.equal(/trackBlogView/.test(analyticsSrc), true);
    assert.equal(/trackBlogCtaClick/.test(analyticsSrc), true);
    assert.equal(/trackBlogShareClick/.test(analyticsSrc), true);
    assert.equal(/sanitizeSlugOrToken/.test(analyticsSrc), true);
  });

  it("blocks SVG/IMG onerror HTML tags, vbscript:, plain http:, and handles malformed Markdown safely", () => {
    const adversarial = [
      '<img src=x onerror=alert(1)><svg onload="alert(2)">',
      "",
      "[bad1](vbscript:msgbox(1)) [bad2](http://plain.example/file) [[unclosed(((",
      "",
      "![bad-img](http://insecure.example/x.png)",
      "",
      "```js",
      "console.log('unterminated fence')",
    ].join("\n");

    const parsed = parseMarkdownArticle(adversarial);
    const json = JSON.stringify(parsed.blocks);
    assert.equal(/onerror=/i.test(json), false);
    assert.equal(/onload=/i.test(json), false);
    assert.equal(/<svg/i.test(json), false);
    assert.equal(/vbscript:/i.test(json), false);
    assert.equal(/insecure\.example/.test(json), false);
    assert.equal(sanitizeSafeUrl("http://insecure.example/x.png"), null);
    assert.equal(sanitizeSafeUrl("vbscript:msgbox(1)"), null);
    assert.equal(parsed.blocks.some((b) => b.type === "code"), true);
  });
});

describe("Phase 9.1.2 Author Validation, Cron Auth & Scheduled Publishing", () => {
  it("gives clear inline author field errors on empty/short names without weakening server min(2) rules or requiring avatar", () => {
    const emptyRes = validateAuthorFormClient({
      name: "",
      slug: "",
      designation: "",
      bio: "",
      avatarImage: "",
      expertise: [],
      schemaPersonId: "",
      linkedin: "",
      x: "",
      instagram: "",
      youtube: "",
      isActive: true,
    });
    assert.equal(emptyRes.ok, false);
    if (!emptyRes.ok) {
      assert.match(emptyRes.fieldErrors.name || "", /at least 2 characters/i);
      assert.match(emptyRes.fieldErrors.designation || "", /at least 2 characters/i);
      assert.match(emptyRes.fieldErrors.bio || "", /at least 10 characters/i);
    }

    const oneChar = blogAuthorSchema.safeParse({
      name: "A",
      slug: "a",
      designation: "CEO",
      bio: "Enough bio characters right here.",
      avatarImage: "",
      expertise: [],
      schemaPersonId: "",
      linkedin: "",
      x: "",
      instagram: "",
      youtube: "",
      isActive: true,
    });
    assert.equal(oneChar.success, false);

    const validWithoutAvatar = blogAuthorSchema.safeParse({
      name: "Aditya Yadav",
      slug: "aditya-yadav",
      designation: "Founder & CEO",
      bio: "Founder & CEO of WebSpark360 in Noida leading Next.js & SEO systems.",
      avatarImage: "",
      expertise: ["Next.js", "SEO"],
      schemaPersonId: "https://webspark360.com/#founder",
      linkedin: "https://www.linkedin.com/in/webspark-tech-a13086456/",
      x: "",
      instagram: "https://www.instagram.com/webspark360/",
      youtube: "https://www.youtube.com/@adityayadav-d6m4z",
      isActive: true,
    });
    assert.equal(validWithoutAvatar.success, true);
    if (validWithoutAvatar.success) {
      assert.equal(validWithoutAvatar.data.avatarImage, null);
      assert.equal(
        validWithoutAvatar.data.instagram,
        "https://www.instagram.com/webspark360/",
      );
    }
  });

  it("fails closed when CRON_SECRET is missing/short and validates Bearer tokens in constant time", () => {
    const missingEnv = verifyCronAuthorization("Bearer some-token", undefined);
    assert.equal(missingEnv.ok, false);
    if (!missingEnv.ok) assert.equal(missingEnv.status, 503);

    const shortEnv = verifyCronAuthorization("Bearer short", "short");
    assert.equal(shortEnv.ok, false);
    if (!shortEnv.ok) assert.equal(shortEnv.status, 503);

    const validSecret = "ws360_prod_cron_token_9876543210";
    const missingHeader = verifyCronAuthorization(null, validSecret);
    assert.equal(missingHeader.ok, false);
    if (!missingHeader.ok) assert.equal(missingHeader.status, 401);

    const wrongHeader = verifyCronAuthorization("Bearer wrong_token_0000", validSecret);
    assert.equal(wrongHeader.ok, false);
    if (!wrongHeader.ok) assert.equal(wrongHeader.status, 401);

    const validHeader = verifyCronAuthorization(`Bearer ${validSecret}`, validSecret);
    assert.equal(validHeader.ok, true);
  });

  it("promotes only due posts atomically, skips concurrent conflicts & future timestamps, and honors noindex", async () => {
    const now = new Date("2026-12-26T12:00:00.000Z");
    let receivedLimit = 0;

    const result = await processScheduledBatch({
      now,
      batchSize: 99,
      store: {
        async findDuePosts(limit) {
          receivedLimit = limit;
          return [
            {
              id: "due-public",
              slug: "website-cost-india",
              noindex: false,
              scheduledAt: new Date("2026-12-26T11:55:00.000Z"),
              categorySlug: "website-development",
            },
            {
              id: "concurrent-taken",
              slug: "already-claimed",
              noindex: false,
              scheduledAt: new Date("2026-12-26T11:50:00.000Z"),
              categorySlug: "seo-growth",
            },
            {
              id: "due-noindex",
              slug: "internal-release-note",
              noindex: true,
              scheduledAt: new Date("2026-12-26T11:45:00.000Z"),
              categorySlug: null,
            },
            {
              id: "future-post-guard",
              slug: "not-yet-due",
              noindex: false,
              scheduledAt: new Date("2026-12-26T12:30:00.000Z"),
              categorySlug: null,
            },
          ];
        },
        async promotePostAtomically(candidate) {
          return candidate.id !== "concurrent-taken";
        },
      },
    });

    assert.equal(receivedLimit, MAX_CRON_BATCH_SIZE);
    assert.equal(result.checked, 4);
    assert.equal(result.promotedCount, 2);
    assert.equal(result.skippedConcurrentCount, 2);
    assert.deepEqual(result.promotedSlugs, [
      "website-cost-india",
      "internal-release-note",
    ]);
    assert.deepEqual(result.promotedCategorySlugs, ["website-development"]);
    assert.deepEqual(result.indexNowPaths, [
      "/blog",
      "/blog/website-cost-india",
    ]);
  });

  it("verifies Phase 9.1.2 cron route, GitHub Actions workflow secrets, Author UX guards, and Calendar controls", () => {
    const root = process.cwd();
    const cronRouteSrc = fs.readFileSync(
      path.join(root, "src/app/api/cron/publish-blog/route.ts"),
      "utf8",
    );
    assert.equal(/verifyCronAuthorization/.test(cronRouteSrc), true);
    assert.equal(/Cache-Control":\s*"no-store/.test(cronRouteSrc), true);

    const ghWorkflowSrc = fs.readFileSync(
      path.join(root, ".github/workflows/scheduled-blog-publish.yml"),
      "utf8",
    );
    assert.equal(/secrets\.CRON_SECRET/.test(ghWorkflowSrc), true);
    assert.equal(/\/api\/cron\/publish-blog/.test(ghWorkflowSrc), true);
    assert.equal(/\*\/30 \* \* \* \*/.test(ghWorkflowSrc), true);
    assert.equal(/Configuration pending:.*exit 0/s.test(ghWorkflowSrc), true);
    assert.equal(/contents:\s*read/.test(ghWorkflowSrc), true);

    const authorClientSrc = fs.readFileSync(
      path.join(root, "src/components/admin/blog/AuthorsManagerClient.tsx"),
      "utf8",
    );
    assert.equal(/validateAuthorFormClient/.test(authorClientSrc), true);
    assert.equal(/e\.stopPropagation\(\)/.test(authorClientSrc), true);
    assert.equal(/Edit Aditya Yadav Profile/.test(authorClientSrc), true);
    assert.equal(/Instagram URL/.test(authorClientSrc), true);

    const calendarClientSrc = fs.readFileSync(
      path.join(root, "src/components/admin/blog/BlogCalendarClient.tsx"),
      "utf8",
    );
    assert.equal(/Reschedule/.test(calendarClientSrc), true);
    assert.equal(/Cancel Schedule/.test(calendarClientSrc), true);
    assert.equal(/Publish Now/.test(calendarClientSrc), true);
    assert.equal(/Overdue/.test(calendarClientSrc), true);
  });
});
