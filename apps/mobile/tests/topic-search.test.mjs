import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_TOPIC_SEARCH_LENGTH,
  MAX_VISIBLE_TOPIC_SEARCH_RESULTS,
  searchTopicCatalog,
} from "../src/components/topic-search.mjs";

function createTopics(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: `topic-${index + 1}`,
    title: `Topic ${index + 1}`,
    domainTitle: "Jain basics",
  }));
}

test("search reports exact counts when the result set is at or above the render limit", () => {
  const exactlyAtLimit = searchTopicCatalog(createTopics(MAX_VISIBLE_TOPIC_SEARCH_RESULTS), "topic");
  assert.equal(exactlyAtLimit.matchCount, MAX_VISIBLE_TOPIC_SEARCH_RESULTS);
  assert.equal(exactlyAtLimit.visibleTopics.length, MAX_VISIBLE_TOPIC_SEARCH_RESULTS);

  const aboveLimit = searchTopicCatalog(createTopics(MAX_VISIBLE_TOPIC_SEARCH_RESULTS + 1), "topic");
  assert.equal(aboveLimit.matchCount, MAX_VISIBLE_TOPIC_SEARCH_RESULTS + 1);
  assert.equal(aboveLimit.visibleTopics.length, MAX_VISIBLE_TOPIC_SEARCH_RESULTS);
  assert.equal(aboveLimit.visibleTopics.at(-1).id, `topic-${MAX_VISIBLE_TOPIC_SEARCH_RESULTS}`);
});

test("search preserves catalog order and matches topic titles or subject areas", () => {
  const topics = [
    { id: "first", title: "Ahimsa", domainTitle: "Ethics" },
    { id: "second", title: "Karma", domainTitle: "Ethics" },
    { id: "third", title: "Texts", domainTitle: "Jain literature" },
  ];
  assert.deepEqual(searchTopicCatalog(topics, " ETHICS ").visibleTopics.map(({ id }) => id), ["first", "second"]);
  assert.deepEqual(searchTopicCatalog(topics, "jain literature").visibleTopics.map(({ id }) => id), ["third"]);
});

test("search ignores accents in a case-insensitive query", () => {
  const topics = [{ id: "one", title: "Café and conduct", domainTitle: "Ethics" }];
  assert.equal(searchTopicCatalog(topics, "CAFE").matchCount, 1);
  assert.equal(searchTopicCatalog(topics, "café").matchCount, 1);
});

test("blank and unmatched queries return zero results", () => {
  const topics = createTopics(3);
  assert.deepEqual(searchTopicCatalog(topics, "  "), { matchCount: 0, visibleTopics: [] });
  assert.deepEqual(searchTopicCatalog(topics, "not present"), { matchCount: 0, visibleTopics: [] });
});

test("search query length is bounded even when called outside the text field", () => {
  const query = `${"a".repeat(MAX_TOPIC_SEARCH_LENGTH)}ignored`;
  const topics = [{ id: "one", title: "a".repeat(MAX_TOPIC_SEARCH_LENGTH), domainTitle: "Basics" }];
  assert.equal(searchTopicCatalog(topics, query).matchCount, 1);
});
