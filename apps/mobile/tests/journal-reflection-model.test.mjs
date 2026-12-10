import assert from "node:assert/strict";
import test from "node:test";
import { findJournalReflection } from "../src/lib/journal-reflection-model.mjs";

const reflectionOne = { id: "care-for-living-beings", prompt: "Where could you reduce harm?" };
const reflectionTwo = { id: "speak-with-care", prompt: "What do you know clearly?" };

test("the journal resolves the exact reflection selected on the Reflect screen", () => {
  assert.equal(findJournalReflection(reflectionOne.id, [reflectionOne, reflectionTwo]), reflectionOne);
});

test("an unknown or non-string route does not silently attach a different question", () => {
  assert.equal(findJournalReflection("unknown", [reflectionOne, reflectionTwo]), null);
  assert.equal(findJournalReflection([reflectionOne.id], [reflectionOne, reflectionTwo]), null);
  assert.equal(findJournalReflection(undefined, [reflectionOne, reflectionTwo]), null);
});
