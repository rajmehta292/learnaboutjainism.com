import ontology from "../data/ontology.json" with { type: "json" };
import learningPaths from "../data/learningPaths.json" with { type: "json" };
import { hasPathIdShape, hasTopicIdShape } from "./content-id-schema.mjs";

if (!Array.isArray(ontology.domains) || !Array.isArray(learningPaths.paths)) {
  throw new Error("The canonical content catalog is empty or malformed.");
}

const rawTopicIds = ontology.domains.flatMap((domain) => {
  if (!domain || typeof domain !== "object" || !Array.isArray(domain.topics)) {
    throw new Error("The canonical topic catalog is malformed.");
  }
  return domain.topics.map((topic) => topic && typeof topic === "object" ? topic.topic_id : null);
});
const rawPaths = learningPaths.paths;

if (
  rawTopicIds.length === 0 ||
  rawPaths.some((path) => !path || typeof path !== "object" || Array.isArray(path))
) {
  throw new Error("The canonical content catalog is empty or malformed.");
}

const topicIds = new Set(rawTopicIds);
const pathIds = new Set(rawPaths.map((path) => path.id));

if (
  topicIds.size !== rawTopicIds.length ||
  rawTopicIds.some((topicId) => !hasTopicIdShape(topicId)) ||
  pathIds.size !== rawPaths.length ||
  rawPaths.some((path) =>
    !hasPathIdShape(path.id) ||
    !Array.isArray(path.topic_ids) ||
    path.topic_ids.some((topicId) => !topicIds.has(topicId)),
  )
) {
  throw new Error("The canonical content catalog contains invalid or duplicate IDs or references.");
}

const legacyPathAliases = new Map([
  ["texts-and-communities", "texts-teachers-and-community"],
]);

if ([...legacyPathAliases].some(([alias, canonical]) =>
  !hasPathIdShape(alias) || pathIds.has(alias) || !pathIds.has(canonical),
)) {
  throw new Error("The canonical content catalog contains an invalid legacy path alias.");
}

export const CATALOG_TOPIC_COUNT = topicIds.size;
export const CATALOG_PATH_COUNT = pathIds.size;
export const CATALOG_TOPIC_IDS = Object.freeze([...topicIds]);

export function isCatalogTopicId(value) {
  return hasTopicIdShape(value) && topicIds.has(value);
}

export function isCatalogPathId(value) {
  return hasPathIdShape(value) && pathIds.has(value);
}

export function normalizeReadingPathId(value) {
  if (isCatalogPathId(value)) return value;
  if (!hasPathIdShape(value)) return null;
  const canonical = legacyPathAliases.get(value);
  return canonical && isCatalogPathId(canonical) ? canonical : null;
}
