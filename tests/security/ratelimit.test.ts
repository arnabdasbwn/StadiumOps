import test from "node:test";
import assert from "node:assert/strict";
import { clearRateLimitStoreForTests, getClientIp, isRateLimited } from "../../src/lib/security/ratelimit.ts";

test("rate limiter blocks after configured limit", () => {
  clearRateLimitStoreForTests();
  const config = { limit: 2, windowMs: 60_000 };

  assert.equal(isRateLimited("192.0.2.1", "unit", config), false);
  assert.equal(isRateLimited("192.0.2.1", "unit", config), false);
  assert.equal(isRateLimited("192.0.2.1", "unit", config), true);
});

test("getClientIp normalizes forwarded headers", () => {
  const request = new Request("https://example.test", {
    headers: { "x-forwarded-for": "203.0.113.5, 198.51.100.7" }
  });

  assert.equal(getClientIp(request), "203.0.113.5");
});