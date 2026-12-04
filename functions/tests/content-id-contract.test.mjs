import assert from "node:assert/strict";
import test from "node:test";
import gu from "../../messages/gu.json" with { type: "json" };
import hi from "../../messages/hi.json" with { type: "json" };
import en from "../../messages/en.json" with { type: "json" };
import learningPaths from "../../src/data/learningPaths.json" with { type: "json" };
import { topicIdFrom as adminTopicIdFrom } from "../_shared/admin.js";
import { topicIdFrom as accountTopicIdFrom } from "../_shared/reader-auth.js";
import {
  CATALOG_PATH_COUNT,
  CATALOG_TOPIC_COUNT,
  isCatalogPathId,
  isCatalogTopicId,
  normalizeReadingPathId,
} from "../../src/lib/catalog-id-contract.mjs";
import { hasPathIdShape, hasTopicIdShape } from "../../src/lib/content-id-schema.mjs";

test("the shared contract distinguishes identifier shape from catalog membership", () => {
  assert.ok(CATALOG_TOPIC_COUNT >= 1_000);
  assert.equal(CATALOG_PATH_COUNT, learningPaths.paths.length);
  assert.equal(isCatalogTopicId("D01.T001"), true);
  assert.equal(hasTopicIdShape("D99.T999"), true);
  assert.equal(isCatalogTopicId("D99.T999"), false);
  assert.equal(hasTopicIdShape("D1.T1"), false);
  assert.equal(hasTopicIdShape("D01.T001\n"), false);
  assert.equal(isCatalogTopicId({ topicId: "D01.T001" }), false);

  assert.equal(isCatalogPathId("first-questions"), true);
  assert.equal(hasPathIdShape("not-a-reading-path"), true);
  assert.equal(hasPathIdShape("first-questions\n"), false);
  assert.equal(isCatalogPathId("not-a-reading-path"), false);
  assert.equal(isCatalogPathId("texts-and-communities"), false);
});

test("account and editorial APIs use catalog membership for topic route parameters", () => {
  for (const topicIdFrom of [accountTopicIdFrom, adminTopicIdFrom]) {
    assert.equal(topicIdFrom({ params: { topic_id: "D01.T001" } }), "D01.T001");
    assert.equal(topicIdFrom({ params: { topic_id: "D99.T999" } }), "");
    assert.equal(topicIdFrom({ params: { topic_id: "D01.T001\n" } }), "");
  }
});

test("every locale's account path options point to an actual reading-path anchor", () => {
  const canonicalIds = learningPaths.paths.map((path) => path.id);
  for (const messages of [en, hi, gu]) {
    assert.deepEqual(messages.Start.paths.map((path) => path.id), canonicalIds);
  }
});

test("the previous mismatched account path ID is upgraded without losing the saved choice", () => {
  assert.equal(normalizeReadingPathId("texts-and-communities"), "texts-teachers-and-community");
  assert.equal(normalizeReadingPathId("texts-teachers-and-community"), "texts-teachers-and-community");
  assert.equal(normalizeReadingPathId("unknown-path"), null);
});
