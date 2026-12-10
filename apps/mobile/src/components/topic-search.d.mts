type SearchableTopic = { title: string; domainTitle: string };
type IndexedTopic<T extends SearchableTopic> = { topic: T; searchableText: string };

export const MAX_TOPIC_SEARCH_LENGTH: number;
export const MAX_VISIBLE_TOPIC_SEARCH_RESULTS: number;
export function createTopicSearchIndex<T extends SearchableTopic>(topics: readonly T[]): IndexedTopic<T>[];
export function searchTopicIndex<T extends SearchableTopic>(index: readonly IndexedTopic<T>[], query: string): { matchCount: number; visibleTopics: T[] };
export function searchTopicCatalog<T extends SearchableTopic>(topics: readonly T[], query: string): { matchCount: number; visibleTopics: T[] };
