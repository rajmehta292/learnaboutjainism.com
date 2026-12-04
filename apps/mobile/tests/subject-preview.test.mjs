import assert from "node:assert/strict";
import test from "node:test";
import { subjectPreviewAccessibilityLabel, subjectPreviewLabel, subjectPreviewMeta } from "../src/components/subject-preview.mjs";

test("subject preview identifies the first navigable topic without inventing a summary", () => {
  assert.equal(subjectPreviewLabel("What Jainism is"), "First topic: What Jainism is");
});

test("subject preview trims topic titles and handles missing titles safely", () => {
  assert.equal(subjectPreviewLabel("  Ahimsa  "), "First topic: Ahimsa");
  assert.equal(subjectPreviewLabel("  "), "Explore this subject area");
  assert.equal(subjectPreviewLabel(undefined), "Explore this subject area");
});

test("subject preview accessibility label announces count and first navigable topic", () => {
  assert.equal(
    subjectPreviewAccessibilityLabel("Basics", 1, "What Jainism is"),
    "Basics, 1 topic. First topic: What Jainism is.",
  );
  assert.equal(subjectPreviewAccessibilityLabel("", -1, undefined), "Subject area, 0 topics. Explore this subject area." );
});

test("subject preview combines count and orientation into one natural-wrapping text value", () => {
  assert.equal(subjectPreviewMeta(12, "What Jainism is"), "12 topics · First topic: What Jainism is");
  assert.equal(subjectPreviewMeta(1, "Ahimsa"), "1 topic · First topic: Ahimsa");
  assert.equal(subjectPreviewMeta(0, undefined), "0 topics · Explore this subject area");
});
