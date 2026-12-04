import ontology from "../../src/data/ontology.json" with { type: "json" };

const topicIds = ontology.domains.flatMap((domain) => domain.topics.map((topic) => topic.topic_id));
const topicIdSet = new Set(topicIds);

if (
  topicIds.length === 0 ||
  topicIdSet.size !== topicIds.length ||
  topicIds.some((topicId) => typeof topicId !== "string" || !/^D\d{2}\.T\d{3}$/.test(topicId))
) {
  throw new Error("The canonical topic catalog contains invalid or duplicate topic IDs.");
}

export const CATALOG_TOPIC_COUNT = topicIdSet.size;

export function isCatalogTopicId(value) {
  return typeof value === "string" && topicIdSet.has(value);
}
