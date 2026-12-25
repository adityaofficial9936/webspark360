import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getIndexNowConfig,
  isIndexNowProduction,
  normalizeCanonicalUrl,
  submitIndexNowBatch,
  validateIndexNowUrls,
  verifyKeySlug,
} from "../src/lib/indexnow-core.ts";

const VALID_KEY = "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6";
const VALID_ENV = {
  NODE_ENV: "production",
  VERCEL_ENV: "production",
  INDEXNOW_KEY: VALID_KEY,
  INDEXNOW_KEY_LOCATION: `https://webspark360.com/${VALID_KEY}.txt`,
  INDEXNOW_HOST: "webspark360.com",
};

describe("IndexNow configuration & key verification", () => {
  it("loads valid configuration", () => {
    const cfg = getIndexNowConfig(VALID_ENV);
    assert.deepEqual(cfg, {
      host: "webspark360.com",
      key: VALID_KEY,
      keyLocation: `https://webspark360.com/${VALID_KEY}.txt`,
    });
  });

  it("safely disables IndexNow when required variables are missing or invalid", () => {
    assert.equal(getIndexNowConfig({}), null);
    assert.equal(getIndexNowConfig({ ...VALID_ENV, INDEXNOW_KEY: "short" }), null);
    assert.equal(
      getIndexNowConfig({ ...VALID_ENV, INDEXNOW_KEY: "bad_key_with_$_char" }),
      null,
    );
    assert.equal(
      getIndexNowConfig({
        ...VALID_ENV,
        INDEXNOW_KEY_LOCATION: `https://www.webspark360.com/${VALID_KEY}.txt`,
      }),
      null,
    );
    assert.equal(
      getIndexNowConfig({ ...VALID_ENV, INDEXNOW_HOST: "www.webspark360.com" }),
      null,
    );
  });

  it("verifies key endpoint slug cleanly", () => {
    assert.deepEqual(verifyKeySlug(VALID_KEY, VALID_ENV), {
      status: 200,
      body: VALID_KEY,
    });
    assert.deepEqual(verifyKeySlug("wrong-key-12345678", VALID_ENV), {
      status: 404,
      body: "",
    });
    assert.deepEqual(verifyKeySlug(VALID_KEY, {}), {
      status: 404,
      body: "",
    });
  });
});

describe("Production environment guard", () => {
  it("blocks non-production and preview deployments", () => {
    assert.equal(isIndexNowProduction({ NODE_ENV: "development" }), false);
    assert.equal(isIndexNowProduction({ NODE_ENV: "test" }), false);
    assert.equal(isIndexNowProduction({ NODE_ENV: "production" }), false);
    assert.equal(
      isIndexNowProduction({ NODE_ENV: "production", VERCEL_ENV: "preview" }),
      false,
    );
    assert.equal(
      isIndexNowProduction({ NODE_ENV: "production", VERCEL_ENV: "production" }),
      true,
    );
  });
});

describe("Canonical URL normalization, filtering & deduplication", () => {
  it("normalizes trailing slashes, fragments, and tracking params", () => {
    assert.equal(
      normalizeCanonicalUrl("https://webspark360.com/"),
      "https://webspark360.com",
    );
    assert.equal(
      normalizeCanonicalUrl(
        "https://webspark360.com/services/website-development/?utm_source=qr&utm_medium=card#pricing",
      ),
      "https://webspark360.com/services/website-development",
    );
  });

  it("rejects HTTP, secondary domains, previews, external domains, and private routes", () => {
    const inputs = [
      "https://webspark360.com/services",
      "https://webspark360.com/services/",
      "https://webspark360.com/pricing?fbclid=123#top",
      "http://webspark360.com/services",
      "https://www.webspark360.com/services",
      "https://webspark360.in/services",
      "https://webspark360.vercel.app/services",
      "https://evil.example.com/services",
      "https://webspark360.com/admin/leads",
      "https://webspark360.com/sales/new-lead",
      "https://webspark360.com/portal/invoices",
      "https://webspark360.com/login",
      "https://webspark360.com/api/leads",
      "https://webspark360.com/dev/images",
      `https://webspark360.com/${VALID_KEY}.txt`,
    ];

    const { valid, rejected } = validateIndexNowUrls(inputs);
    assert.deepEqual(valid, [
      "https://webspark360.com/services",
      "https://webspark360.com/pricing",
    ]);
    assert.equal(rejected.length, 12);
  });
});

describe("IndexNow HTTP submission & response handling (mocked fetch)", () => {
  it("never calls external network outside Vercel production", async () => {
    let called = false;
    const mockFetch = async () => {
      called = true;
      return new Response("", { status: 200 });
    };

    const res = await submitIndexNowBatch(["https://webspark360.com/pricing"], {
      env: { ...VALID_ENV, NODE_ENV: "development" },
      fetchImpl: mockFetch,
    });

    assert.equal(called, false);
    assert.equal(res.submitted, false);
  });

  it("handles 200, 202, 400, 403, 422 responses and skips retries on permanent 4xx", async () => {
    for (const code of [200, 202, 400, 403, 422]) {
      let calls = 0;
      const res = await submitIndexNowBatch(["https://webspark360.com/about"], {
        env: VALID_ENV,
        retryDelayMs: 1,
        fetchImpl: async (_url, init) => {
          calls += 1;
          const payload = JSON.parse(String(init.body));
          assert.equal(payload.host, "webspark360.com");
          assert.equal(payload.key, VALID_KEY);
          assert.deepEqual(payload.urlList, ["https://webspark360.com/about"]);
          return new Response("", { status: code });
        },
      });

      assert.equal(calls, 1, `HTTP ${code} should not retry`);
      assert.equal(res.submitted, true);
      assert.equal(res.batches[0].status, code);
      assert.equal(res.batches[0].ok, code === 200 || code === 202);
    }
  });

  it("retries bounded attempts on transient 429 rate limits and chunks batches", async () => {
    let attempts = 0;
    const res = await submitIndexNowBatch(
      [
        "https://webspark360.com/about",
        "https://webspark360.com/pricing",
        "https://webspark360.com/contact",
      ],
      {
        env: VALID_ENV,
        batchSize: 2,
        maxRetries: 1,
        retryDelayMs: 1,
        fetchImpl: async () => {
          attempts += 1;
          if (attempts === 1) {
            return new Response("", {
              status: 429,
              headers: { "retry-after": "0" },
            });
          }
          return new Response("", { status: 202 });
        },
      },
    );

    assert.equal(res.submitted, true);
    assert.equal(res.urlCount, 3);
    assert.equal(res.batches.length, 2);
    assert.equal(res.batches[0].count, 2);
    assert.equal(res.batches[0].status, 202);
    assert.equal(res.batches[1].count, 1);
    assert.equal(attempts, 3);
  });
});
