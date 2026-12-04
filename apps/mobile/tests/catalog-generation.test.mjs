import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  buildFromCanonicalSources,
  buildMobileCatalog,
  serializeMobileCatalog,
} from "../scripts/generate-catalog.mjs";

const outputUrl = new URL("../src/data/generated/catalog.json", import.meta.url);

function createFixture() {
  return {
    ontology: {
      version: "test-ontology-v1",
      domains: [{
        domain_id: "D01",
        domain: "Basics",
        purpose: "Internal editorial planning text; this is not a reader summary.",
        topics: [
          { topic_id: "D01.T001", title: "First topic", draft_notes: "Do not include me." },
          { topic_id: "D01.T002", title: "Second topic" },
        ],
      }],
    },
    learningPaths: {
      version: "test-paths-v1",
      editorial_status: "draft",
      paths: [{
        id: "first-steps",
        title: "First steps",
        description: "A short introduction.",
        guiding_questions: ["What is the first idea?"],
        topic_ids: ["D01.T001", "D01.T002"],
        editor_notes: "Do not include me.",
      }],
    },
  };
}

test("mobile catalog projection keeps only the app's reader-facing fields", () => {
  const fixture = createFixture();
  const result = buildMobileCatalog(fixture.ontology, fixture.learningPaths);

  assert.deepEqual(result.domains[0], {
    domain_id: "D01",
    domain: "Basics",
    topics: [
      { topic_id: "D01.T001", title: "First topic" },
      { topic_id: "D01.T002", title: "Second topic" },
    ],
  });
  assert.deepEqual(result.paths[0], {
    id: "first-steps",
    title: "First steps",
    description: "A short introduction.",
    guiding_questions: ["What is the first idea?"],
    topic_ids: ["D01.T001", "D01.T002"],
  });
  assert.equal(JSON.stringify(result).includes("Do not include me"), false);
  assert.equal(JSON.stringify(result).includes("editorial_status"), false);
});

test("catalog generation rejects duplicate or malformed topic and path IDs", () => {
  const duplicateTopic = createFixture();
  duplicateTopic.ontology.domains[0].topics[1].topic_id = "D01.T001";
  assert.throws(() => buildMobileCatalog(duplicateTopic.ontology, duplicateTopic.learningPaths), /Duplicate topic ID/);

  const malformedPath = createFixture();
  malformedPath.learningPaths.paths[0].id = "Not a path";
  assert.throws(() => buildMobileCatalog(malformedPath.ontology, malformedPath.learningPaths), /Invalid learning path ID/);
});

test("catalog generation rejects a path that refers to a missing topic", () => {
  const fixture = createFixture();
  fixture.learningPaths.paths[0].topic_ids.push("D99.T999");
  assert.throws(() => buildMobileCatalog(fixture.ontology, fixture.learningPaths), /references unknown topic/);
});

test("catalog projection excludes editorial-purpose metadata regardless of its content", () => {
  const fixture = createFixture();
  fixture.ontology.domains[0].purpose = `Internal review instruction: ${"editor-only ".repeat(60)}`;
  const result = buildMobileCatalog(fixture.ontology, fixture.learningPaths);

  assert.equal("purpose" in result.domains[0], false);
  assert.equal(JSON.stringify(result).includes("Internal review instruction"), false);
  assert.equal(JSON.stringify(result).includes("editor-only"), false);
});

test("checked-in mobile catalog exactly matches canonical website data", async () => {
  const expected = await buildFromCanonicalSources();
  const actualText = await readFile(outputUrl, "utf8");
  const actual = JSON.parse(actualText);

  assert.deepEqual(actual, expected);
  assert.equal(actualText, serializeMobileCatalog(expected));
  assert.equal(actual.domains.length, 50);
  assert.equal(actual.schema_version, 1);
  assert.equal("purpose" in actual.domains[0], false);
  assert.equal(actual.domains.reduce((sum, domain) => sum + domain.topics.length, 0), 1401);
  assert.equal(actual.paths.length, 6);
});

test("mobile catalog runtime imports only the local generated artifact", async () => {
  const source = await readFile(new URL("../src/data/catalog.ts", import.meta.url), "utf8");

  assert.match(source, /from\s+["']\.\/generated\/catalog\.json["']/);
  assert.doesNotMatch(source, /\.\.\/\.\.\/\.\.\/\.\.\/src\/data\//);
  assert.doesNotMatch(source, /content-id-schema\.mjs/);
});
