import assert from "node:assert/strict";
import test from "node:test";
import {
  fetchJsonWithTimeout,
  isTopicArticle,
  parsePublishedContentResponse,
  parseStaticTopicResponse,
  RequestTimeoutError,
} from "../src/lib/content-model.mjs";

const topicId = "D01.T001";
const content = { overview: "A short introduction." };

test("static topic responses must match the requested catalog ID and shape", () => {
  const parsed = parseStaticTopicResponse({
    success: true,
    topic: { id: topicId, title: "A topic", domain: "Foundations" },
    content,
    editorialStatus: "reviewed",
  }, topicId);
  assert.equal(parsed.title, "A topic");
  assert.equal(parsed.editorialStatus, "draft", "a review label without review evidence stays a draft");
  assert.throws(() => parseStaticTopicResponse({
    success: true,
    topic: { id: "D99.T999", title: "A topic", domain: "Foundations" },
    content,
    editorialStatus: "draft",
  }, topicId), /expected format/);
  assert.throws(() => parseStaticTopicResponse({
    success: true,
    topic: { id: topicId, title: "A topic", domain: "Foundations" },
    content: [],
    editorialStatus: "draft",
  }, topicId), /expected format/);
});

test("optional published content accepts an empty response and rejects malformed content", () => {
  assert.equal(parsePublishedContentResponse({ publishedContent: null }), null);
  assert.equal(parsePublishedContentResponse({ error: "not published" }), null);
  assert.throws(() => parsePublishedContentResponse({ publishedContent: [] }), /expected format/);
  assert.throws(() => parsePublishedContentResponse({ publishedContent: { overview: 42 } }), /expected format/);
});

test("cached article validation binds the article to its topic and review evidence", () => {
  assert.equal(isTopicArticle({ id: topicId, title: "A topic", domain: "Foundations", content, editorialStatus: "draft" }, topicId), true);
  assert.equal(isTopicArticle({ id: "D01.T002", title: "A topic", domain: "Foundations", content, editorialStatus: "draft" }, topicId), false);
  assert.equal(isTopicArticle({ id: topicId, title: "A topic", domain: "Foundations", content, editorialStatus: "reviewed" }, topicId), false);
});

test("request timeout aborts a stalled native fetch and rejects with a typed error", async () => {
  let nativeSignal;
  await assert.rejects(fetchJsonWithTimeout("https://example.test/topic", {
    timeoutMs: 5,
    fetchImpl: (_url, options) => {
      nativeSignal = options.signal;
      return new Promise(() => {});
    },
  }), RequestTimeoutError);
  assert.equal(nativeSignal.aborted, true);
});

test("caller cancellation aborts the request and finishes without waiting for fetch", async () => {
  const caller = new AbortController();
  let nativeSignal;
  const request = fetchJsonWithTimeout("https://example.test/topic", {
    timeoutMs: 1000,
    signal: caller.signal,
    fetchImpl: (_url, options) => {
      nativeSignal = options.signal;
      return new Promise(() => {});
    },
  });
  caller.abort();
  await assert.rejects(request, { name: "AbortError" });
  assert.equal(nativeSignal.aborted, true);
});

test("HTTP failures, oversized bodies, and invalid JSON do not pass as articles", async () => {
  const response = (body, { ok = true, length } = {}) => ({
    ok,
    headers: { get: (name) => name === "content-length" ? length ?? null : null },
    text: async () => body,
  });
  await assert.rejects(fetchJsonWithTimeout("https://example.test", {
    timeoutMs: 100,
    fetchImpl: async () => response("{}", { ok: false }),
  }), /could not load/);
  await assert.rejects(fetchJsonWithTimeout("https://example.test", {
    timeoutMs: 100,
    maxResponseChars: 3,
    fetchImpl: async () => response("{}", { length: "4" }),
  }), /too large/);
  await assert.rejects(fetchJsonWithTimeout("https://example.test", {
    timeoutMs: 100,
    fetchImpl: async () => response("{"),
  }), /unreadable/);
});
