export const MAX_TOPIC_SEARCH_LENGTH = 120;
export const MAX_VISIBLE_TOPIC_SEARCH_RESULTS = 80;

function normalizeSearchText(value) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function createTopicSearchIndex(topics) {
  if (!Array.isArray(topics)) return [];
  return topics.map((topic) => ({
    topic,
    searchableText: normalizeSearchText(`${topic.title} ${topic.domainTitle}`),
  }));
}

export function searchTopicIndex(index, query) {
  const normalizedQuery = normalizeSearchText(query.trim().slice(0, MAX_TOPIC_SEARCH_LENGTH));
  if (!normalizedQuery) return { matchCount: 0, visibleTopics: [] };

  const visibleTopics = [];
  let matchCount = 0;
  for (const entry of index) {
    if (!entry.searchableText.includes(normalizedQuery)) continue;
    matchCount += 1;
    if (visibleTopics.length < MAX_VISIBLE_TOPIC_SEARCH_RESULTS) visibleTopics.push(entry.topic);
  }

  return { matchCount, visibleTopics };
}

export function searchTopicCatalog(topics, query) {
  return searchTopicIndex(createTopicSearchIndex(topics), query);
}
