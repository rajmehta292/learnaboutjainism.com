import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { auditReflectionSourceConsistency } from "../scripts/check-reflection-sources.mjs";

const appRoot = path.resolve(import.meta.dirname, "..");
const reflectionSourceText = await readFile(path.join(appRoot, "src/data/reflections.ts"), "utf8");
const reviewMarkdown = await readFile(path.resolve(appRoot, "../../docs/mobile/REFLECTION_CONTENT_REVIEW.md"), "utf8");
const catalog = JSON.parse(await readFile(path.join(appRoot, "src/data/generated/catalog.json"), "utf8"));

function fixture({ promptOverrides = [], docRows, themeSource = "{ id: \"ahimsa\", label: \"Ahimsa\", description: \"Care\" }" } = {}) {
  const prompts = [
    { id: "care-for-living-beings", theme: "ahimsa", topicId: "D13.T002", sourceTitle: "Ācārāṅga Sutra", sourceUrl: "https://example.org/text.pdf#page=12" },
    { id: "care-for-birds", theme: "ahimsa", topicId: "D13.T003", sourceTitle: "Ācārāṅga Sutra", sourceUrl: "https://example.org/text.pdf#page=12" },
    ...promptOverrides,
  ];
  const source = `export const reflectionThemes = [${themeSource}];\nexport const dailyReflections = [${prompts.map((prompt) => JSON.stringify(prompt)).join(",")}];`;
  const rows = docRows ?? prompts.map((prompt) => `| \`ahimsa\` | \`${prompt.id}\` | \`${prompt.topicId}\` | ${prompt.sourceTitle} | [Open](${prompt.sourceUrl}) |`);
  const markdown = [
    "| Theme ID | Prompt ID | Topic ID | Source label shown in app | Reading linked in the app |",
    "| --- | --- | --- | --- | --- |",
    ...rows,
  ].join("\n");
  return { reflectionSourceText: source, reviewMarkdown: markdown, catalog: { domains: [{ topics: [{ topic_id: "D13.T002" }, { topic_id: "D13.T003" }] }] } };
}

test("the repository prompts match their documented themes, topics, source labels, and HTTPS links", () => {
  const result = auditReflectionSourceConsistency({ reflectionSourceText, reviewMarkdown, catalog });
  assert.deepEqual(result.errors, []);
  assert.equal(result.promptCount, 5);
  assert.equal(result.topicCount, 1401);
});

test("distinct prompt IDs may share a legitimate source URL", () => {
  const result = auditReflectionSourceConsistency(fixture());
  assert.deepEqual(result.errors, []);
});

test("duplicate IDs, unknown themes or topics, insecure URLs, and embedded URL credentials are rejected", () => {
  const input = fixture({
    promptOverrides: [
      { id: "care-for-living-beings", theme: "unknown-theme", topicId: "D99.T999", sourceTitle: "Bad URL", sourceUrl: "http://example.org/text" },
      { id: "another", theme: "ahimsa", topicId: "D13.T002", sourceTitle: "Private URL", sourceUrl: "https://person:secret@example.org/text" },
      { id: "bad-url", theme: "ahimsa", topicId: "D13.T002", sourceTitle: "Malformed URL", sourceUrl: "not-a-url" },
    ],
    docRows: [
      "| `ahimsa` | `care-for-living-beings` | `D13.T002` | Ācārāṅga Sutra | [Open](https://example.org/text.pdf#page=12) |",
      "| `ahimsa` | `care-for-birds` | `D13.T003` | Ācārāṅga Sutra | [Open](https://example.org/text.pdf#page=12) |",
      "| `unknown-theme` | `care-for-living-beings` | `D99.T999` | Bad URL | [Open](http://example.org/text) |",
      "| `ahimsa` | `another` | `D13.T002` | Private URL | [Open](https://person:secret@example.org/text) |",
      "| `ahimsa` | `bad-url` | `D13.T002` | Malformed URL | [Open](not-a-url) |",
    ],
  });
  const result = auditReflectionSourceConsistency(input);
  assert.ok(result.errors.some((error) => error.includes("Duplicate prompt ID")));
  assert.ok(result.errors.some((error) => error.includes("unknown theme")));
  assert.ok(result.errors.some((error) => error.includes("unknown catalog topic")));
  assert.ok(result.errors.some((error) => error.includes("only HTTPS links are accepted")));
  assert.ok(result.errors.some((error) => error.includes("embedded credentials")));
  assert.ok(result.errors.some((error) => error.includes("has an invalid source URL")));
});

test("missing, duplicate, or mismatched documentation rows are rejected", () => {
  const input = fixture({
    docRows: [
      "| `ahimsa` | `care-for-living-beings` | `D13.T003` | Wrong source label | [Open](https://example.org/other.pdf) |",
      "| `ahimsa` | `care-for-living-beings` | `D13.T002` | Ācārāṅga Sutra | [Open](https://example.org/text.pdf#page=12) |",
    ],
  });
  const result = auditReflectionSourceConsistency(input);
  assert.ok(result.errors.some((error) => error.includes("Duplicate source review row")));
  assert.ok(result.errors.some((error) => error.includes("source label differs")));
  assert.ok(result.errors.some((error) => error.includes("source URL differs")));
  assert.ok(result.errors.some((error) => error.includes("no row for care-for-birds")));
});
