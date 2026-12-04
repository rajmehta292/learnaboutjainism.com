import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { hasPathIdShape, hasTopicIdShape } from "../../../src/lib/content-id-schema.mjs";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const mobileRoot = path.resolve(scriptDirectory, "..");
const repositoryRoot = path.resolve(mobileRoot, "..", "..");
const outputPath = path.join(mobileRoot, "src", "data", "generated", "catalog.json");
const ontologyPath = path.join(repositoryRoot, "src", "data", "ontology.json");
const readingPathsPath = path.join(repositoryRoot, "src", "data", "learningPaths.json");

export const MOBILE_CATALOG_SCHEMA_VERSION = 2;
export const MOBILE_DOMAIN_PURPOSE_MAX_LENGTH = 240;

function requireRecord(value, label) {
  assert.ok(value && typeof value === "object" && !Array.isArray(value), `${label} must be an object`);
}

function requireText(value, label) {
  assert.equal(typeof value, "string", `${label} must be text`);
  assert.ok(value.trim().length > 0, `${label} must not be blank`);
  return value;
}

export function buildMobileCatalog(ontology, learningPathData) {
  requireRecord(ontology, "Ontology");
  requireRecord(learningPathData, "Learning paths");
  assert.ok(Array.isArray(ontology.domains) && ontology.domains.length > 0, "Ontology domains must not be empty");
  assert.ok(Array.isArray(learningPathData.paths) && learningPathData.paths.length > 0, "Learning paths must not be empty");

  const domainIds = new Set();
  const topicIds = new Set();
  const domains = ontology.domains.map((domain, domainIndex) => {
    requireRecord(domain, `Domain ${domainIndex + 1}`);
    const domainId = requireText(domain.domain_id, `Domain ${domainIndex + 1} ID`);
    assert.match(domainId, /^D\d{2}$/, `Invalid domain ID: ${domainId}`);
    assert.equal(domainIds.has(domainId), false, `Duplicate domain ID: ${domainId}`);
    domainIds.add(domainId);
    const title = requireText(domain.domain, `Domain ${domainId} title`);
    const purpose = requireText(domain.purpose, `Domain ${domainId} purpose`);
    assert.ok(purpose.length <= MOBILE_DOMAIN_PURPOSE_MAX_LENGTH, `Domain ${domainId} purpose exceeds ${MOBILE_DOMAIN_PURPOSE_MAX_LENGTH} characters`);
    assert.ok(Array.isArray(domain.topics) && domain.topics.length > 0, `Domain ${domainId} must contain topics`);

    const topics = domain.topics.map((topic, topicIndex) => {
      requireRecord(topic, `Topic ${domainId} #${topicIndex + 1}`);
      const topicId = requireText(topic.topic_id, `Topic ${domainId} #${topicIndex + 1} ID`);
      assert.ok(hasTopicIdShape(topicId), `Invalid topic ID: ${topicId}`);
      assert.ok(topicId.startsWith(`${domainId}.`), `Topic ${topicId} does not belong to domain ${domainId}`);
      assert.equal(topicIds.has(topicId), false, `Duplicate topic ID: ${topicId}`);
      topicIds.add(topicId);
      return { topic_id: topicId, title: requireText(topic.title, `Topic ${topicId} title`) };
    });

    return { domain_id: domainId, domain: title, purpose, topics };
  });

  const pathIds = new Set();
  const paths = learningPathData.paths.map((readingPath, index) => {
    requireRecord(readingPath, `Learning path ${index + 1}`);
    const id = requireText(readingPath.id, `Learning path ${index + 1} ID`);
    assert.ok(hasPathIdShape(id), `Invalid learning path ID: ${id}`);
    assert.equal(pathIds.has(id), false, `Duplicate learning path ID: ${id}`);
    pathIds.add(id);
    assert.ok(Array.isArray(readingPath.guiding_questions) && readingPath.guiding_questions.length > 0, `Learning path ${id} needs guiding questions`);
    assert.ok(readingPath.guiding_questions.every((question) => typeof question === "string" && question.trim()), `Learning path ${id} has an invalid guiding question`);
    assert.ok(Array.isArray(readingPath.topic_ids) && readingPath.topic_ids.length > 0, `Learning path ${id} must contain topics`);
    const pathTopicIds = new Set(readingPath.topic_ids);
    assert.equal(pathTopicIds.size, readingPath.topic_ids.length, `Learning path ${id} repeats a topic`);
    for (const topicId of pathTopicIds) {
      assert.ok(hasTopicIdShape(topicId) && topicIds.has(topicId), `Learning path ${id} references unknown topic ${String(topicId)}`);
    }

    return {
      id,
      title: requireText(readingPath.title, `Learning path ${id} title`),
      description: requireText(readingPath.description, `Learning path ${id} description`),
      guiding_questions: [...readingPath.guiding_questions],
      topic_ids: [...readingPath.topic_ids],
    };
  });

  return {
    schema_version: MOBILE_CATALOG_SCHEMA_VERSION,
    source_versions: {
      ontology: requireText(ontology.version, "Ontology version"),
      reading_paths: requireText(learningPathData.version, "Learning-path version"),
    },
    domains,
    paths,
  };
}

export function serializeMobileCatalog(catalog) {
  return `${JSON.stringify(catalog, null, 2)}\n`;
}

export async function buildFromCanonicalSources() {
  const [ontologyText, readingPathsText] = await Promise.all([
    readFile(ontologyPath, "utf8"),
    readFile(readingPathsPath, "utf8"),
  ]);
  return buildMobileCatalog(JSON.parse(ontologyText), JSON.parse(readingPathsText));
}

export async function checkGeneratedCatalog() {
  const catalog = await buildFromCanonicalSources();
  const expected = serializeMobileCatalog(catalog);
  const actual = await readFile(outputPath, "utf8").catch(() => null);
  assert.equal(
    actual,
    expected,
    "The checked-in mobile catalog is stale. Run npm run mobile:catalog:generate and commit the generated file.",
  );
  return catalog;
}

async function main() {
  const args = process.argv.slice(2);
  assert.ok(args.length <= 1 && (args.length === 0 || args[0] === "--check"), "Use --check or omit the option to generate the mobile catalog.");

  if (args[0] === "--check") {
    const catalog = await checkGeneratedCatalog();
    console.log(`Mobile catalog is current: ${catalog.domains.length} domains, ${catalog.domains.reduce((sum, domain) => sum + domain.topics.length, 0)} topics, ${catalog.paths.length} reading paths.`);
    return;
  }

  const catalog = await buildFromCanonicalSources();
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, serializeMobileCatalog(catalog), "utf8");
  console.log(`Generated ${catalog.domains.length} domains, ${catalog.domains.reduce((sum, domain) => sum + domain.topics.length, 0)} topics, and ${catalog.paths.length} reading paths at ${path.relative(repositoryRoot, outputPath)}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main();
}
