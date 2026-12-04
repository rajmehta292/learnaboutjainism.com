import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { hasScrolledPastNextSubject, preserveVisibleContentOffset } from "../src/components/library-collapse-model.mjs";

test("a subject closes only after the next subject reaches the top of the viewport", () => {
  assert.equal(hasScrolledPastNextSubject(999, 1000), false);
  assert.equal(hasScrolledPastNextSubject(1000, 1000), true);
  assert.equal(hasScrolledPastNextSubject(1200, 1000), true);
});

test("collapse measurement rejects missing or invalid scroll coordinates", () => {
  assert.equal(hasScrolledPastNextSubject(Number.NaN, 1000), false);
  assert.equal(hasScrolledPastNextSubject(10, Number.POSITIVE_INFINITY), false);
  assert.equal(hasScrolledPastNextSubject(-1, 0), false);
});

test("scroll offset compensates for removed expanded rows and never becomes negative", () => {
  assert.equal(preserveVisibleContentOffset(1500, 900), 600);
  assert.equal(preserveVisibleContentOffset(400, 900), 0);
  assert.equal(preserveVisibleContentOffset(400, Number.NaN), 400);
});

test("the Library has no close button and wires the automatic collapse behavior", async () => {
  const source = await readFile(fileURLToPath(new URL("../src/app/(tabs)/library.tsx", import.meta.url)), "utf8");
  assert.doesNotMatch(source, /Close this subject/i);
  assert.match(source, /hasScrolledPastNextSubject\(offset, nextSubjectTopY\)/);
  assert.match(source, /preserveVisibleContentOffset\(offset, expandedContentHeight\)/);
  assert.match(source, /scrollViewRef\.current\?\.scrollTo/);
  assert.match(source, /accessibilityState=\{\{ expanded \}\}/);
});
