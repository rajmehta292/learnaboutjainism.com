import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  createEmptyStudyHomePreferences,
  parseStudyHomePreferences,
  StudyHomePreferencesFormatError,
} from "../src/lib/study-home-preference-model.mjs";

test("an absent preference is the fresh-install choice", () => {
  assert.deepEqual(parseStudyHomePreferences(null), createEmptyStudyHomePreferences());
});

test("a valid saved display choice is preserved", () => {
  assert.deepEqual(parseStudyHomePreferences('{"showDailyReflection":true}'), { showDailyReflection: true });
  assert.deepEqual(parseStudyHomePreferences('{"showDailyReflection":false}'), { showDailyReflection: false });
});

test("malformed or unsupported saved choices fail closed instead of becoming an opt-out", () => {
  for (const raw of ["{", "null", "[]", "true", "{\"showDailyReflection\":\"yes\"}", undefined]) {
    assert.throws(() => parseStudyHomePreferences(raw), StudyHomePreferencesFormatError, String(raw));
  }
});

test("Study shows an actionable error if its local reflection choice cannot be read", () => {
  const source = readFileSync(new URL("../src/app/(tabs)/index.tsx", import.meta.url), "utf8");
  assert.match(source, /Today&apos;s reflection choice could not be read from this device/);
  assert.match(source, /Try loading the Study-screen reflection again/);
  assert.match(source, /Open Reflect to review the choices/);
});

test("Reflect does not let a reader change the Study display choice before it loads", () => {
  const source = readFileSync(new URL("../src/app/(tabs)/reflect.tsx", import.meta.url), "utf8");
  assert.match(source, /Your saved Study-screen choice could not be read/);
  assert.match(source, /Checking your saved display choice/);
  assert.match(source, /Reload the saved Study-screen choice/);
  assert.match(source, /disabled=\{!homePreferenceReady \|\| homePreferenceError \|\| savingHomePreference\}/);
});

test("missing topic and reading-path links offer a clear return route", () => {
  const topicSource = readFileSync(new URL("../src/app/topic/[topicId].tsx", import.meta.url), "utf8");
  const pathSource = readFileSync(new URL("../src/app/path/[pathId].tsx", import.meta.url), "utf8");
  const reflectSource = readFileSync(new URL("../src/app/(tabs)/reflect.tsx", import.meta.url), "utf8");
  assert.match(topicSource, /This link does not match a topic in the library/);
  assert.match(topicSource, /Browse topics/);
  assert.match(pathSource, /This link does not match a reading path in the library/);
  assert.match(pathSource, /Return to Study/);
  assert.match(reflectSource, /Could not open this source/);
  assert.match(reflectSource, /try the source link again later/);
});
