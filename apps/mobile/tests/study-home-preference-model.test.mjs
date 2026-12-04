import assert from "node:assert/strict";
import test from "node:test";
import {
  createEmptyStudyHomePreferences,
  normalizeStudyHomePreferences,
  parseStudyHomePreferences,
} from "../src/lib/study-home-preference-model.mjs";

test("the daily reflection card is off unless a person explicitly enables it", () => {
  assert.deepEqual(createEmptyStudyHomePreferences(), { showDailyReflection: false });
  assert.deepEqual(parseStudyHomePreferences(null), { showDailyReflection: false });
  assert.deepEqual(parseStudyHomePreferences("not-json"), { showDailyReflection: false });
  assert.deepEqual(parseStudyHomePreferences(JSON.stringify({ showDailyReflection: "true" })), { showDailyReflection: false });
  assert.deepEqual(parseStudyHomePreferences(JSON.stringify({ showDailyReflection: true })), { showDailyReflection: true });
});

test("preference normalization ignores unknown values and fields", () => {
  assert.deepEqual(normalizeStudyHomePreferences({ showDailyReflection: true, privateNote: "not a setting" }), {
    showDailyReflection: true,
  });
  assert.deepEqual(normalizeStudyHomePreferences([true]), { showDailyReflection: false });
});
