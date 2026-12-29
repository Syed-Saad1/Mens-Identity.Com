import assert from "node:assert/strict";
import test from "node:test";
import { getDevelopmentOrigins } from "../src/config/development-origins.mjs";
import { generateIdempotencyKey } from "../src/utils/idempotency-key.js";

test("LAN origins are exact, explicit and development-only", () => {
  const origin = "http://192.168.100.9:3000";
  assert.deepEqual(getDevelopmentOrigins(`${origin}, ${origin}`, "development"), [origin]);
  assert.deepEqual(getDevelopmentOrigins(origin, "production"), []);
  assert.deepEqual(getDevelopmentOrigins(origin, "test"), []);
  assert.throws(() => getDevelopmentOrigins(`${origin}/path`, "development"));
  assert.throws(() => getDevelopmentOrigins("http://user:pass@example.com", "development"));
});

test("idempotency keys use UUID v4 when randomUUID is unavailable", () => {
  const key = generateIdempotencyKey({
    getRandomValues(bytes) {
      bytes.fill(0xff);
      return bytes;
    },
  });
  assert.equal(key, "ffffffff-ffff-4fff-bfff-ffffffffffff");
  assert.match(generateIdempotencyKey(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.throws(() => generateIdempotencyKey({}), /Secure random/);
});
