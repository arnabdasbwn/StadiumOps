import test from "node:test";
import assert from "node:assert/strict";
import { unavailableAIResponse, templateTranslation } from "../../src/lib/ai/fallback.ts";

test("unavailableAIResponse returns correct structure", () => {
  const result = unavailableAIResponse("crowd-query");
  assert.equal(result.situation, "AI assistance is unavailable for crowd-query.");
  assert.equal(result.escalationStatus, "recommended");
  assert.equal(result.confidence, "needs-review");
});

test("templateTranslation returns correct prefixed string", () => {
  assert.equal(templateTranslation("Hello", "Spanish"), "[ES] Hello");
  assert.equal(templateTranslation("Hello", "French"), "[FR] Hello");
  assert.equal(templateTranslation("Hello", "English"), "[EN] Hello");
});
