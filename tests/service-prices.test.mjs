import assert from "node:assert/strict";
import test from "node:test";
import prices from "../src/config/service-prices.json" with { type: "json" };

test("WebSpark360 service starting prices in rupees", () => {
  assert.deepEqual(prices, {
    "Website Development": 7999,
    "Mobile App Development": 10000,
    "Custom Software": 15000,
    "UI/UX Design": 4000,
    "SEO & Growth": 4000,
    "Shopify & E-commerce": 15000,
    "AI & Automation": 8000,
    "CRM & Chatbots": 10000,
    "Cloud Services": 1500,
  });
});
