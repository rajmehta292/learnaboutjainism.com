export const MAX_TOPIC_SEARCH_LENGTH = 120;
export const MAX_VISIBLE_TOPIC_SEARCH_RESULTS = 80;

function normalizeSearchText(value) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function searchTopicCatalog(topics, query) {
  const normalizedQuery = normalizeSearchText(query.trim().slice(0, MAX_TOPIC_SEARCH_LENGTH));
  if (!normalizedQuery) return { matchCount: 0, visibleTopics: [] };

  const visibleTopics = [];
  let matchCount = 0;
  for (const topic of topics) {
    const searchableText = normalizeSearchText(`${topic.title} ${topic.domainTitle}`);
    if (!searchableText.includes(normalizedQuery)) continue;
    matchCount += 1;
    if (visibleTopics.length < MAX_VISIBLE_TOPIC_SEARCH_RESULTS) visibleTopics.push(topic);
  }

  return { matchCount, visibleTopics };
}
