export const MAX_TOPIC_RESPONSE_CHARS = 512_000;

export class RequestTimeoutError extends Error {
  constructor() {
    super("The request took too long.");
    this.name = "TimeoutError";
  }
}

function abortError() {
  const error = new Error("The request was cancelled.");
  error.name = "AbortError";
  return error;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isCompleteReview(review) {
  return Boolean(
    isRecord(review) &&
      review.status === "reviewed" &&
      typeof review.reviewed_by === "string" && review.reviewed_by.trim() &&
      typeof review.reviewer_qualification === "string" && review.reviewer_qualification.trim() &&
      typeof review.reviewed_on === "string" && /^\d{4}-\d{2}-\d{2}$/.test(review.reviewed_on) &&
      Array.isArray(review.sources) && review.sources.length > 0 &&
      review.sources.every((source) => {
        if (!isRecord(source) || typeof source.url !== "string") return false;
        try {
          return Boolean(
            typeof source.title === "string" && source.title.trim() &&
              new URL(source.url).protocol === "https:" &&
              typeof source.source_type === "string" && source.source_type.trim() &&
              typeof source.locator === "string" && source.locator.trim(),
          );
        } catch {
          return false;
        }
      }),
  );
}

export function isTopicContent(value) {
  if (!isRecord(value) || Object.keys(value).length === 0) return false;
  if (value.title !== undefined && typeof value.title !== "string") return false;
  if (value.overview !== undefined && typeof value.overview !== "string") return false;
  if (value.editorial_review !== undefined && !isRecord(value.editorial_review)) return false;
  if (value.misconceptions !== undefined && (
    !Array.isArray(value.misconceptions) ||
    !value.misconceptions.every((item) =>
      isRecord(item) && typeof item.myth === "string" && typeof item.reality === "string",
    )
  )) return false;
  return true;
}

export function parseStaticTopicResponse(value, topicId) {
  if (!isRecord(value) || value.success !== true || !isRecord(value.topic)) {
    throw new Error("The article response was not in the expected format.");
  }
  if (
    value.topic.id !== topicId ||
    typeof value.topic.title !== "string" || !value.topic.title.trim() ||
    typeof value.topic.domain !== "string" || !value.topic.domain.trim() ||
    !isTopicContent(value.content) ||
    (value.editorialStatus !== "draft" && value.editorialStatus !== "reviewed")
  ) {
    throw new Error("The article response was not in the expected format.");
  }
  return {
    content: value.content,
    title: value.topic.title.trim(),
    domain: value.topic.domain.trim(),
    editorialStatus: value.editorialStatus === "reviewed" && isCompleteReview(value.content.editorial_review)
      ? "reviewed"
      : "draft",
  };
}

export function parsePublishedContentResponse(value) {
  if (!isRecord(value) || value.publishedContent == null) return null;
  if (!isTopicContent(value.publishedContent)) {
    throw new Error("The published article response was not in the expected format.");
  }
  return {
    content: value.publishedContent,
    editorialStatus: isCompleteReview(value.publishedContent.editorial_review) ? "reviewed" : "draft",
  };
}

export function isTopicArticle(value, expectedId) {
  return Boolean(
    isRecord(value) &&
      value.id === expectedId &&
      typeof value.title === "string" && value.title.trim() &&
      typeof value.domain === "string" && value.domain.trim() &&
      isTopicContent(value.content) &&
      (value.editorialStatus === "draft" || value.editorialStatus === "reviewed") &&
      (value.editorialStatus !== "reviewed" || isCompleteReview(value.content.editorial_review)),
  );
}

export async function fetchJsonWithTimeout(url, {
  timeoutMs,
  signal,
  fetchImpl = globalThis.fetch,
  maxResponseChars = MAX_TOPIC_RESPONSE_CHARS,
} = {}) {
  if (typeof fetchImpl !== "function") throw new Error("Network requests are unavailable.");
  if (signal?.aborted) throw abortError();

  const controller = new AbortController();
  let timeoutId;
  let removeAbortListener = () => {};
  let rejectExternalAbort;
  const abortPromise = new Promise((_, reject) => { rejectExternalAbort = reject; });
  if (signal) {
    const onAbort = () => {
      controller.abort();
      rejectExternalAbort(abortError());
    };
    signal.addEventListener("abort", onAbort, { once: true });
    removeAbortListener = () => signal.removeEventListener("abort", onAbort);
  }

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new RequestTimeoutError());
    }, timeoutMs);
  });
  const requestPromise = (async () => {
    const response = await fetchImpl(url, { signal: controller.signal });
    if (!response.ok) throw new Error("The server could not load this article.");
    const contentLength = Number(response.headers?.get?.("content-length"));
    if (Number.isFinite(contentLength) && contentLength > maxResponseChars) {
      throw new Error("The article response is too large.");
    }
    const raw = await response.text();
    if (raw.length > maxResponseChars) throw new Error("The article response is too large.");
    try {
      return JSON.parse(raw);
    } catch {
      throw new Error("The server returned an unreadable article.");
    }
  })();

  try {
    return await Promise.race([requestPromise, timeoutPromise, abortPromise]);
  } finally {
    clearTimeout(timeoutId);
    removeAbortListener();
  }
}
