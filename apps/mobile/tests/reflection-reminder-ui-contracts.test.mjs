import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(new URL("../src/app/(tabs)/reflect.tsx", import.meta.url), "utf8");
const adapter = await readFile(new URL("../src/lib/reflection-reminders.ts", import.meta.url), "utf8");

test("reflection themes and reminder types have separate user choices", () => {
  assert.match(source, /Themes do not turn on a reminder or choose a religious practice\./);
  assert.match(source, /accessibilityLabel="Remind me about a daily reflection prompt"/);
  assert.match(source, /accessibilityLabel="Remind me about a practice I choose"/);
  assert.match(source, /They share the days and time selected here\./);
  assert.match(source, /!draft\.reflectionReminder && !draft\.samayikaReminder/);
  assert.match(source, /const canEditReminder = canEdit && Platform\.OS !== "web"/);
  assert.match(source, /disabled=\{!canEditReminder\}/);
  assert.match(source, /editable=\{canEditReminder\}/);
  assert.match(source, /minHeight: MIN_TOUCH_TARGET_SIZE/);
});

test("the prompt-reminder choice does not copy a personal practice label into notifications", () => {
  assert.match(source, /Your reminder choices, themes, practice label, and schedule stay on this device/);
  assert.match(source, /Its optional name stays private\./);
  assert.match(adapter, /title:\s*"A moment to reflect"/);
  assert.match(adapter, /body:\s*"A quiet moment for a practice you chose is here when you are ready\."/);
  assert.doesNotMatch(adapter, /practiceLabel/);
});
