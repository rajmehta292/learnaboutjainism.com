import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const source = await readFile(path.resolve(import.meta.dirname, "../src/app/topic/[topicId].tsx"), "utf8");

test("cached topic copy is explicitly described as possibly out of date while refreshing or offline", () => {
  assert.match(source, /Checking for an update\. This saved copy may be out of date/);
  assert.match(source, /We couldn’t refresh the article\. The saved copy may be out of date/);
});
