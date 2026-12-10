import type { TopicArticle, TopicContent } from "./content";

export const MAX_TOPIC_RESPONSE_CHARS: number;
export const STATIC_TOPIC_TIMEOUT_MS: number;
export const PUBLISHED_CONTENT_TIMEOUT_MS: number;
export class RequestTimeoutError extends Error {}
export function isTopicContent(value: unknown): value is TopicContent;
export function parseStaticTopicResponse(value: unknown, topicId: string): {
  content: TopicContent;
  title: string;
  domain: string;
  editorialStatus: TopicArticle["editorialStatus"];
};
export function parsePublishedContentResponse(value: unknown): {
  content: TopicContent;
  editorialStatus: TopicArticle["editorialStatus"];
} | null;
export function fetchTopicSources(
  topicId: string,
  options: {
    staticUrl: string;
    publishedUrl: string;
    signal?: AbortSignal;
    fetchJson?: (url: string, options: { timeoutMs: number; signal: AbortSignal }) => Promise<unknown>;
  },
): Promise<{
  staticArticle: {
    content: TopicContent;
    title: string;
    domain: string;
    editorialStatus: TopicArticle["editorialStatus"];
  };
  publishedArticle: {
    content: TopicContent;
    editorialStatus: TopicArticle["editorialStatus"];
  } | null;
}>;
export function resolveTopicArticle(
  topicId: string,
  metadata: { title: string; domainTitle: string },
  staticArticle: {
    content: TopicContent;
    title: string;
    domain: string;
    editorialStatus: TopicArticle["editorialStatus"];
  },
  publishedArticle: {
    content: TopicContent;
    editorialStatus: TopicArticle["editorialStatus"];
  } | null,
): TopicArticle;
export function isTopicArticle(value: unknown, expectedId: string): value is TopicArticle;
export function sanitizeCachedTopicArticle(value: unknown, expectedId: string): TopicArticle | null;
export function persistTopicCacheSafely(
  key: string,
  article: TopicArticle,
  persist: (key: string, value: string) => Promise<void>,
): Promise<boolean>;
export function fetchJsonWithTimeout(
  url: string,
  options: {
    timeoutMs: number;
    signal?: AbortSignal;
    fetchImpl?: typeof fetch;
    maxResponseChars?: number;
  },
): Promise<unknown>;
