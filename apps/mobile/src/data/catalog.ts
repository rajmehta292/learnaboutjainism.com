import mobileCatalogData from "./generated/catalog.json";

type SourceTopic = { topic_id: string; title: string };
type SourceDomain = { domain_id: string; domain: string; purpose: string; topics: SourceTopic[] };

export type TopicSummary = {
  id: string;
  title: string;
  domainId: string;
  domainTitle: string;
};

export type StudyDomain = {
  id: string;
  title: string;
  purpose: string;
  topics: TopicSummary[];
};

export type ReadingPath = {
  id: string;
  title: string;
  description: string;
  guiding_questions: string[];
  topic_ids: string[];
};

if (mobileCatalogData.schema_version !== 2) {
  throw new Error("The generated mobile catalog has an unsupported schema version.");
}

const sourceDomains: SourceDomain[] = mobileCatalogData.domains;

export const studyDomains: StudyDomain[] = sourceDomains.map((domain) => ({
  id: domain.domain_id,
  title: domain.domain,
  purpose: domain.purpose,
  topics: domain.topics.map((topic) => ({
    id: topic.topic_id,
    title: topic.title,
    domainId: domain.domain_id,
    domainTitle: domain.domain,
  })),
}));

export const topicList = studyDomains.flatMap((domain) => domain.topics);
export const topicById = new Map(topicList.map((topic) => [topic.id, topic]));
export const readingPaths: ReadingPath[] = mobileCatalogData.paths;
const readingPathIds = new Set(readingPaths.map((path) => path.id));

export function isCatalogTopicId(value: unknown): value is string {
  return typeof value === "string" && topicById.has(value);
}

export function isCatalogPathId(value: unknown): value is string {
  return typeof value === "string" && readingPathIds.has(value);
}

export function topicsForPath(path: ReadingPath) {
  return path.topic_ids
    .map((id) => topicById.get(id))
    .filter((topic): topic is TopicSummary => Boolean(topic));
}
