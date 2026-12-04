import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(new URL("../src/app/(tabs)/reflect.tsx", import.meta.url), "utf8");
const adapter = await readFile(new URL("../src/lib/reflection-reminders.ts", import.meta.url), "utf8");

test("reflection themes and reminder types have separate user choices", () => {
  assert.match(source, /Reflect has three separate choices: which questions you see, whether one appears on Study, and whether your phone reminds you\./);
  assert.match(source, /1\. Choose prompt themes/);
  assert.match(source, /2\. Show a prompt on Study/);
  assert.match(source, /3\. Phone reminders \(optional\)/);
  assert.ok(source.indexOf("1. Choose prompt themes") < source.indexOf("2. Show a prompt on Study"));
  assert.ok(source.indexOf("2. Show a prompt on Study") < source.indexOf("3. Phone reminders (optional)"));
  assert.match(source, /Themes never choose a religious practice or schedule a reminder\./);
  assert.match(source, /This choice never schedules a phone reminder or tracks whether you read it\./);
  assert.match(source, /opening this screen does not ask\./);
  assert.match(source, /accessibilityLabel="Remind me about a daily reflection prompt"/);
  assert.match(source, /accessibilityLabel="Remind me about a practice I choose"/);
  assert.match(source, /Both types share the days and time selected here\./);
  assert.match(source, /!draft\.reflectionReminder && !draft\.samayikaReminder/);
  assert.match(source, /const canEditReminder = canEdit && Platform\.OS !== "web"/);
  assert.match(source, /disabled=\{!canEditReminder\}/);
  assert.match(source, /editable=\{canEditReminder\}/);
  assert.match(source, /minHeight: MIN_TOUCH_TARGET_SIZE/);
});

test("notification permission is checked only inside the enabled explicit save action", () => {
  const saveStart = source.indexOf("async function save()");
  const homePreferenceSave = source.indexOf("async function updateStudyHomePreference");
  assert.ok(saveStart >= 0 && homePreferenceSave > saveStart);
  const beforeSave = source.slice(0, saveStart);
  const saveFlow = source.slice(saveStart, homePreferenceSave);
  assert.doesNotMatch(beforeSave, /requestReflectionNotificationPermission\(\)/);
  assert.match(saveFlow, /if \(Platform\.OS !== "web" && draft\.enabled\)[\s\S]*?requestReflectionNotificationPermission\(\)/);
  assert.match(source, /accessibilityLabel="Turn phone reminders on or off"/);
});

test("the prompt-reminder choice does not copy a personal practice label into notifications", () => {
  assert.match(source, /Your reminder choices, themes, practice label, and schedule stay on this device/);
  assert.match(source, /Its optional name stays private\./);
  assert.match(adapter, /title:\s*"A moment to reflect"/);
  assert.match(adapter, /body:\s*"A quiet moment for a practice you chose is here when you are ready\."/);
  assert.doesNotMatch(adapter, /practiceLabel/);
});
