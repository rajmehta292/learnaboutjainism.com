import assert from "node:assert/strict";
import test from "node:test";
import { onRequestGet } from "../api/content/[topic_id].js";

function contextFor(publishedContent) {
  return {
    params: { topic_id: "D01.T001" },
    env: {
      LIBRARY_DB: {
        prepare() {
          return {
            bind() {
              return { first: async () => ({ published_content: JSON.stringify(publishedContent) }) };
            },
          };
        },
      },
    },
  };
}

const completeReview = {
  status: "reviewed",
  reviewed_by: "A named reviewer",
  reviewer_qualification: "Jain textual studies",
  reviewed_on: "2026-12-03",
  private_editor_note: "Never send this field to readers.",
  sources: [{
    title: "A checked text",
    url: "https://example.test/text",
    source_type: "Primary text",
    edition: "Second edition",
    locator: "Chapter 1, verse 2",
    confidential_marker: "Never expose unknown source fields.",
  }],
};

test("live content sends only the reader overview and completed review fields", async () => {
  const response = await onRequestGet(contextFor({
    title: "A topic",
    overview: "A short introduction.",
    primary_sources: [{ title: "Legacy source note", notes: "Unverified source text." }],
    internal_note: "Do not expose this.",
    editorial_review: completeReview,
    misconceptions: [{ myth: "A question", reality: "A careful answer" }],
  }));
  const { publishedContent } = await response.json();
  assert.deepEqual(publishedContent, {
    title: "A topic",
    overview: "A short introduction.",
    editorial_review: {
      status: "reviewed",
      reviewed_by: "A named reviewer",
      reviewer_qualification: "Jain textual studies",
      reviewed_on: "2026-12-03",
      sources: [{
        title: "A checked text",
        url: "https://example.test/text",
        source_type: "Primary text",
        edition: "Second edition",
        locator: "Chapter 1, verse 2",
      }],
    },
    misconceptions: [{ myth: "A question", reality: "A careful answer" }],
  });
});

test("live content hides incomplete review material and treats invalid review dates as draft", async () => {
  const response = await onRequestGet(contextFor({
    title: "A topic",
    overview: "A short introduction.",
    primary_sources: [{ title: "Legacy source note" }],
    editorial_review: { ...completeReview, reviewed_on: "2026-99-03" },
    misconceptions: [{ myth: "A question", reality: "Do not show before review." }],
  }));
  const { publishedContent } = await response.json();
  assert.deepEqual(publishedContent, { title: "A topic", overview: "A short introduction." });
});
