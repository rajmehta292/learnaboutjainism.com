import assert from "node:assert/strict";
import test from "node:test";
import { formatSourceDetails } from "../src/components/source-display.mjs";

test("source details use reader-friendly labels in a stable order", () => {
  assert.equal(formatSourceDetails({
    source_type: "Primary text",
    tradition: "Śvetāmbara",
    edition: "2024 edition",
    translator: "Translator name",
    locator: "Chapter 2, verse 3",
  }), "Source type: Primary text · Tradition: Śvetāmbara · Edition: 2024 edition · Translator: Translator name · Reference: Chapter 2, verse 3");
});

test("empty and whitespace-only source details do not create a blank row", () => {
  assert.equal(formatSourceDetails({ source_type: "  ", tradition: "Digambara" }), "Tradition: Digambara");
  assert.equal(formatSourceDetails({}), "");
});
