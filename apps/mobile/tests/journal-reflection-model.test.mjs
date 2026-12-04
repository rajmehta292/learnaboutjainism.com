import assert from "node:assert/strict";
import test from "node:test";
import { appendReflectionPrompt, selectJournalReflection } from "../src/lib/journal-reflection-model.mjs";

const reflectionOne = { id: "care-for-living-beings", prompt: "Where could you reduce harm?" };
const reflectionTwo = { id: "speak-with-care", prompt: "What do you know clearly?" };

test("the journal resolves the reflection selected on the Reflect screen", () => {
  assert.equal(selectJournalReflection(reflectionOne.id, [reflectionOne, reflectionTwo], reflectionTwo), reflectionOne);
});

test("an unknown or non-string route value safely uses today's fallback", () => {
  assert.equal(selectJournalReflection("unknown", [reflectionOne], reflectionTwo), reflectionTwo);
  assert.equal(selectJournalReflection([reflectionOne.id], [reflectionOne], reflectionTwo), reflectionTwo);
  assert.equal(selectJournalReflection(undefined, [reflectionOne], reflectionTwo), reflectionTwo);
});

test("adding a prompt keeps the person's existing draft and adds a clear separator", () => {
  assert.deepEqual(appendReflectionPrompt("A quiet walk helped.", reflectionOne.prompt), {
    body: "A quiet walk helped.\n\nWhere could you reduce harm?\n",
    added: true,
  });
});

test("adding a prompt to an empty entry leaves space for writing", () => {
  assert.deepEqual(appendReflectionPrompt("  ", "  Where could you reduce harm?  "), {
    body: "Where could you reduce harm?\n\n",
    added: true,
  });
});

test("the same prompt is not added twice and an empty prompt changes nothing", () => {
  assert.deepEqual(appendReflectionPrompt("Where could you reduce harm?\n", reflectionOne.prompt), {
    body: "Where could you reduce harm?\n",
    added: false,
  });
  assert.deepEqual(appendReflectionPrompt("Keep this draft.", "   "), {
    body: "Keep this draft.",
    added: false,
  });
});
