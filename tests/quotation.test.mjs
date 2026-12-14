import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculate,
  validity,
  itemSchema,
  splitSchema,
} from "../src/lib/quotation.ts";

test("the last payment absorbs the rounding difference", () => {
  const { total, milestones } = calculate(
    [{ description: "Professional", qty: 1, amount: 13999 }],
    [40, 30, 30],
  );
  assert.equal(total, 13999);
  assert.deepEqual(
    milestones.map((m) => m.amount),
    [5600, 4200, 4199],
  );
});

test("line quantities and custom splits reconcile in whole rupees", () => {
  const items = [
    { description: "Professional", qty: 1, amount: 13999 },
    { description: "Page", qty: 2, amount: 999 },
  ];
  for (const split of [
    [40, 30, 30],
    [25, 25, 50],
    [33, 33, 34],
  ]) {
    const { total, milestones } = calculate(items, split);
    assert.equal(total, 15997);
    assert.equal(
      milestones.reduce((sum, row) => sum + row.amount, 0),
      total,
    );
    assert.ok(milestones.every((row) => Number.isInteger(row.amount)));
  }
  assert.equal(splitSchema.safeParse([40, 30, 40]).success, false);
  assert.equal(itemSchema.safeParse({ ...items[0], qty: -1 }).success, false);
  assert.equal(
    itemSchema.safeParse({ ...items[0], amount: 1.25 }).success,
    false,
  );
});

test("validity includes the final day in India across a year boundary", () => {
  assert.equal(
    validity(new Date("2026-12-31T18:30:00Z"), 15).toISOString(),
    "2027-01-16T18:29:59.999Z",
  );
});
