import assert from "node:assert/strict";
import test from "node:test";
import {
  fetchJsonWithTimeout,
  fetchTopicSources,
  isTopicArticle,
  persistTopicCacheSafely,
  parsePublishedContentResponse,
  parseStaticTopicResponse,
  resolveTopicArticle,
  RequestTimeoutError,
  sanitizeCachedTopicArticle,
} from "../src/lib/content-model.mjs";

const topicId = "D01.T001";
const content = { overview: "A short introduction." };

test("static topic responses must match the requested catalog ID and shape", () => {
  const parsed = parseStaticTopicResponse({
    success: true,
    topic: { id: topicId, title: "A topic", domain: "Foundations" },
    content: { ...content, primary_sources: [{ title: "Unverified lead", notes: "Keep this out of reader content." }] },
    editorialStatus: "reviewed",
  }, topicId);
  assert.equal(parsed.title, "A topic");
  assert.equal(parsed.editorialStatus, "draft", "a review label without review evidence stays a draft");
  assert.deepEqual(parsed.content, content, "unverified legacy sources are removed from reader content");
  assert.throws(() => parseStaticTopicResponse({
    success: true,
    topic: { id: "D99.T999", title: "A topic", domain: "Foundations" },
    content,
    editorialStatus: "draft",
  }, topicId), /expected format/);
  assert.throws(() => parseStaticTopicResponse({
    success: true,
    topic: { id: topicId, title: "A topic", domain: "Foundations" },
    content: { primary_sources: [{ title: "Unverified lead" }] },
    editorialStatus: "draft",
  }, topicId), /reader-facing content/);
  assert.throws(() => parseStaticTopicResponse({
    success: true,
    topic: { id: topicId, title: "A topic", domain: "Foundations" },
    content: [],
    editorialStatus: "draft",
  }, topicId), /expected format/);
});

test("review status requires a real calendar date as well as complete source details", () => {
  const review = {
    status: "reviewed",
    reviewed_by: "Jain studies reviewer",
    reviewer_qualification: "Textual studies",
    reviewed_on: "2026-12-03",
    sources: [{ title: "A text", url: "https://example.test/text", source_type: "Primary text", locator: "Chapter 1, verse 2" }],
  };
  const topic = { id: topicId, title: "A topic", domain: "Foundations" };
  assert.equal(parseStaticTopicResponse({ success: true, topic, content: { ...content, editorial_review: review }, editorialStatus: "reviewed" }, topicId).editorialStatus, "reviewed");
  assert.equal(parseStaticTopicResponse({ success: true, topic, content: { ...content, editorial_review: { ...review, reviewed_on: "2026-99-03" } }, editorialStatus: "reviewed" }, topicId).editorialStatus, "draft");
});

test("optional published content accepts an empty response and rejects malformed content", () => {
  assert.equal(parsePublishedContentResponse({ publishedContent: null }), null);
  assert.equal(parsePublishedContentResponse({ error: "not published" }), null);
  assert.throws(() => parsePublishedContentResponse({ publishedContent: [] }), /expected format/);
  assert.throws(() => parsePublishedContentResponse({ publishedContent: { overview: 42 } }), /expected format/);
  assert.throws(() => parsePublishedContentResponse({ publishedContent: { primary_sources: [{ title: "Unverified lead" }] } }), /reader-facing content/);
});

test("static and optional published sources start concurrently with their existing timeouts", async () => {
  const starts = [];
  const pending = new Map();
  const fetchJson = (url, options) => {
    starts.push({ url, timeoutMs: options.timeoutMs });
    return new Promise((resolve) => pending.set(url, resolve));
  };
  const resultPromise = fetchTopicSources(topicId, {
    staticUrl: "https://example.test/topics/D01.T001",
    publishedUrl: "https://example.test/content/D01.T001",
    fetchJson,
  });

  assert.deepEqual(starts, [
    { url: "https://example.test/topics/D01.T001", timeoutMs: 10_000 },
    { url: "https://example.test/content/D01.T001", timeoutMs: 4_000 },
  ]);
  pending.get("https://example.test/topics/D01.T001")({
    success: true,
    topic: { id: topicId, title: "A topic", domain: "Foundations" },
    content,
    editorialStatus: "draft",
  });
  pending.get("https://example.test/content/D01.T001")({ publishedContent: null });

  const result = await resultPromise;
  assert.equal(result.staticArticle.title, "A topic");
  assert.equal(result.publishedArticle, null);
});

test("static content remains usable when the optional published request fails", async () => {
  const result = await fetchTopicSources(topicId, {
    staticUrl: "https://example.test/topics/D01.T001",
    publishedUrl: "https://example.test/content/D01.T001",
    fetchJson: async (url) => {
      if (url.endsWith("/content/D01.T001")) throw new Error("optional service unavailable");
      return {
        success: true,
        topic: { id: topicId, title: "A topic", domain: "Foundations" },
        content,
        editorialStatus: "draft",
      };
    },
  });
  assert.equal(result.staticArticle.title, "A topic");
  assert.equal(result.publishedArticle, null);
});

test("the cache candidate is the validated published override or the validated static fallback", () => {
  const staticArticle = parseStaticTopicResponse({
    success: true,
    topic: { id: topicId, title: "Static title", domain: "Foundations" },
    content: { overview: "Static text" },
    editorialStatus: "draft",
  }, topicId);
  const publishedArticle = parsePublishedContentResponse({
    publishedContent: { title: "  Published title  ", overview: "Reviewed copy" },
  });
  const metadata = { title: "Catalog title", domainTitle: "Catalog domain" };

  assert.deepEqual(resolveTopicArticle(topicId, metadata, staticArticle, publishedArticle), {
    id: topicId,
    title: "Published title",
    domain: "Foundations",
    content: { title: "  Published title  ", overview: "Reviewed copy" },
    editorialStatus: "draft",
  });
  assert.deepEqual(resolveTopicArticle(topicId, metadata, staticArticle, null), {
    id: topicId,
    title: "Static title",
    domain: "Foundations",
    content: { overview: "Static text" },
    editorialStatus: "draft",
  });
});

test("a required static failure cancels its in-flight optional request", async () => {
  let optionalSignal;
  const fetchJson = (url, options) => {
    if (url.endsWith("/topics/D01.T001")) return Promise.reject(new Error("static source failed"));
    optionalSignal = options.signal;
    return new Promise((_, reject) => {
      options.signal.addEventListener("abort", () => {
        const error = new Error("aborted");
        error.name = "AbortError";
        reject(error);
      }, { once: true });
    });
  };
  await assert.rejects(fetchTopicSources(topicId, {
    staticUrl: "https://example.test/topics/D01.T001",
    publishedUrl: "https://example.test/content/D01.T001",
    fetchJson,
  }), /static source failed/);
  assert.equal(optionalSignal.aborted, true);
});

test("caller cancellation reaches both concurrent article sources", async () => {
  const caller = new AbortController();
  const signals = [];
  const fetchJson = (_url, options) => {
    signals.push(options.signal);
    return new Promise((_, reject) => {
      options.signal.addEventListener("abort", () => {
        const error = new Error("cancelled");
        error.name = "AbortError";
        reject(error);
      }, { once: true });
    });
  };
  const request = fetchTopicSources(topicId, {
    staticUrl: "https://example.test/topics/D01.T001",
    publishedUrl: "https://example.test/content/D01.T001",
    signal: caller.signal,
    fetchJson,
  });
  caller.abort();
  await assert.rejects(request, { name: "AbortError" });
  assert.equal(signals.length, 2);
  assert.ok(signals.every((signal) => signal.aborted));
});

test("cached article validation binds the article to its topic and review evidence", () => {
  assert.equal(isTopicArticle({ id: topicId, title: "A topic", domain: "Foundations", content, editorialStatus: "draft" }, topicId), true);
  assert.equal(isTopicArticle({ id: "D01.T002", title: "A topic", domain: "Foundations", content, editorialStatus: "draft" }, topicId), false);
  assert.equal(isTopicArticle({ id: topicId, title: "A topic", domain: "Foundations", content, editorialStatus: "reviewed" }, topicId), false);
});

test("older cached article records are reduced to reader-facing fields", () => {
  const cached = sanitizeCachedTopicArticle({
    id: topicId,
    title: "A topic",
    domain: "Foundations",
    content: { ...content, primary_sources: [{ title: "Unverified lead" }], private_note: "internal" },
    editorialStatus: "draft",
    unrecognizedField: "discarded",
  }, topicId);
  assert.deepEqual(cached, {
    id: topicId,
    title: "A topic",
    domain: "Foundations",
    content,
    editorialStatus: "draft",
  });
});

test("a cache write failure does not discard an article that loaded successfully", async () => {
  const article = { id: topicId, title: "A topic", domain: "Foundations", content, editorialStatus: "draft" };
  let written;
  const key = `learn-about-jainism:topic:${topicId}`;
  const saved = await persistTopicCacheSafely(key, article, async (writtenKey, value) => { written = { key: writtenKey, value }; });
  assert.equal(saved, true);
  assert.deepEqual(written, {
    key,
    value: JSON.stringify(article),
  });

  const unavailable = await persistTopicCacheSafely(key, article, async () => { throw new Error("Device storage unavailable"); });
  assert.equal(unavailable, false, "online article content can still be shown when offline caching fails");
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
