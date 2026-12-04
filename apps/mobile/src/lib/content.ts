import Storage from "expo-sqlite/kv-store";
import { isCatalogTopicId, topicById } from "../data/catalog";
import {
  fetchTopicSources,
  persistTopicCacheSafely,
  resolveTopicArticle,
  sanitizeCachedTopicArticle,
} from "./content-model.mjs";

const API_ROOT = process.env.EXPO_PUBLIC_API_ROOT || "https://learnaboutjainism.com/api";

type EditorialSource = {
  title?: string;
  url?: string;
  source_type?: string;
  tradition?: string;
  edition?: string;
  translator?: string;
  locator?: string;
  author?: string;
  transliteration?: string;
  translation?: string;
  notes?: string;
};

export type TopicContent = {
  title?: string;
  overview?: string;
  editorial_review?: {
    status?: string;
    reviewed_by?: string;
    reviewer_qualification?: string;
    reviewed_on?: string;
    sources?: EditorialSource[];
  };
  misconceptions?: { myth: string; reality: string }[];
};

export type TopicArticle = {
  id: string;
  title: string;
  domain: string;
  content: TopicContent;
  editorialStatus: "draft" | "reviewed";
};

export type TopicFetchResult = {
  article: TopicArticle;
  savedOffline: boolean;
};

export type TopicFetchOptions = { signal?: AbortSignal };

function cacheKey(topicId: string) {
  return `learn-about-jainism:topic:${topicId}`;
}

export async function getCachedTopic(topicId: string): Promise<TopicArticle | null> {
  try {
    const raw = await Storage.getItem(cacheKey(topicId));
    if (!raw) return null;
    const cached: unknown = JSON.parse(raw);
    return sanitizeCachedTopicArticle(cached, topicId);
  } catch {
    return null;
  }
}

export async function fetchTopic(topicId: string, options: TopicFetchOptions = {}): Promise<TopicFetchResult> {
  if (!isCatalogTopicId(topicId)) throw new Error("This topic is not in the library index.");
  const metadata = topicById.get(topicId);
  if (!metadata) throw new Error("This topic is not in the library index.");

  const { staticArticle, publishedArticle } = await fetchTopicSources(topicId, {
    staticUrl: `${API_ROOT}/topics/${encodeURIComponent(topicId)}`,
    publishedUrl: `${API_ROOT}/content/${encodeURIComponent(topicId)}`,
    signal: options.signal,
  });
  const article: TopicArticle = resolveTopicArticle(topicId, metadata, staticArticle, publishedArticle);

  const savedOffline = await persistTopicCacheSafely(
    cacheKey(topicId),
    article,
    (key: string, value: string) => Storage.setItem(key, value),
  );
  return { article, savedOffline };
}
