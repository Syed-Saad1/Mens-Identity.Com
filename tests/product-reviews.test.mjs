import test from "node:test";
import assert from "node:assert/strict";
import { summarizeProductReviews } from "../src/utils/product-review-summary.js";
import {
  reviewInputSchema,
  reviewModerationSchema,
  reviewPageSchema,
  reviewSlugSchema,
} from "../src/validators/product-review.validator.js";
import { getSafeReturnUrl } from "../src/utils/auth/return-url.js";

test("review summary uses approved rating groups and handles no reviews", () => {
  assert.deepEqual(summarizeProductReviews([]), {
    count: 0, average: null, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const summary = summarizeProductReviews([
    { rating: 5, _count: { _all: 2 } }, { rating: 2, _count: { _all: 1 } },
  ]);
  assert.equal(summary.count, 3);
  assert.equal(summary.average, 4);
  assert.equal(summary.distribution[5], 2);
});

test("review submissions require a valid rating and bounded comment", () => {
  assert.equal(reviewInputSchema.parse({ rating: 4, comment: "  A useful review.  " }).comment, "A useful review.");
  for (const input of [
    { rating: 0, comment: "A useful review." },
    { rating: 6, comment: "A useful review." },
    { rating: 2.5, comment: "A useful review." },
    { rating: 3, comment: "short" },
    { rating: 3, comment: "x".repeat(2001) },
    { rating: 3, comment: "A useful review.", userId: "other" },
  ]) assert.equal(reviewInputSchema.safeParse(input).success, false);
});

test("moderation requires a status and revision, and pagination is bounded", () => {
  assert.equal(reviewModerationSchema.safeParse({ status: "APPROVED" }).success, false);
  assert.equal(reviewModerationSchema.safeParse({
    status: "APPROVED", currentStatus: "PENDING", updatedAt: "2026-01-01T00:00:00.000Z",
  }).success, true);
  assert.equal(reviewPageSchema.parse(undefined), 1);
  assert.equal(reviewPageSchema.safeParse("0").success, false);
  assert.equal(reviewSlugSchema.safeParse("../admin").success, false);
});

test("review sign-in returns only to a local product review", () => {
  assert.equal(getSafeReturnUrl("/products/black-tee#product-reviews"), "/products/black-tee#product-reviews");
  for (const url of ["//example.com", "/products/../admin#product-reviews", "/products/tee?next=evil#product-reviews"]) {
    assert.equal(getSafeReturnUrl(url), null);
  }
});
