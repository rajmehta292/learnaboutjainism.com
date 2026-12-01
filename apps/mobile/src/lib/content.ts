import Storage from "expo-sqlite/kv-store";
import { topicById } from "../data/catalog";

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

type StaticTopicResponse = {
  success: boolean;
  topic: { id: string; title: string; domain: string };
  content: TopicContent;
  editorialStatus: string;
};

function cacheKey(topicId: string) {
  return `learn-about-jainism:topic:${topicId}`;
}

export async function getCachedTopic(topicId: string): Promise<TopicArticle | null> {
  try {
    const raw = await Storage.getItem(cacheKey(topicId));
    return raw ? JSON.parse(raw) as TopicArticle : null;
  } catch {
    return null;
  }
}

function isCompleteReview(review?: TopicContent["editorial_review"]) {
  return Boolean(
    review?.status === "reviewed" &&
      review.reviewed_by?.trim() &&
      review.reviewer_qualification?.trim() &&
      /^\d{4}-\d{2}-\d{2}$/.test(review.reviewed_on ?? "") &&
      Array.isArray(review.sources) &&
      review.sources.length > 0 &&
      review.sources.every((source) => {
        try {
          return Boolean(
            source.title?.trim() &&
              new URL(source.url ?? "").protocol === "https:" &&
              source.source_type?.trim() &&
              source.locator?.trim(),
          );
        } catch {
          return false;
        }
      }),
  );
}

export async function fetchTopic(topicId: string): Promise<TopicArticle> {
  const metadata = topicById.get(topicId);
  if (!metadata) throw new Error("This topic is not in the library index.");

  const response = await fetch(`${API_ROOT}/topics/${encodeURIComponent(topicId)}`);
  if (!response.ok) throw new Error("The article could not be loaded.");
  const result = await response.json() as StaticTopicResponse;
  if (!result.success || !result.content) throw new Error("The article could not be loaded.");

  let content = result.content;
  let title = result.topic?.title || metadata.title;
  let editorialStatus: TopicArticle["editorialStatus"] = result.editorialStatus === "reviewed" ? "reviewed" : "draft";

  try {
    const publishedResponse = await fetch(`${API_ROOT}/content/${encodeURIComponent(topicId)}`);
    if (publishedResponse.ok) {
      const published = await publishedResponse.json() as { publishedContent?: TopicContent };
      if (published.publishedContent && typeof published.publishedContent === "object") {
        content = published.publishedContent;
        title = content.title?.trim() || title;
        editorialStatus = isCompleteReview(content.editorial_review) ? "reviewed" : "draft";
      }
    }
  } catch {
    // Keep the static article if the optional published-content service is unavailable.
  }

  const article: TopicArticle = {
    id: topicId,
    title,
    domain: result.topic?.domain || metadata.domainTitle,
    content,
    editorialStatus,
  };

  await Storage.setItem(cacheKey(topicId), JSON.stringify(article));
  return article;
}
