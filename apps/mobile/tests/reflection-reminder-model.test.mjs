import assert from "node:assert/strict";
import test from "node:test";
import {
  buildReminderSchedulePlan,
  findUntrackedReminderIds,
  parseReminderSettings,
  normalizeReminderSettings,
  REFLECTION_REMINDER_MARKER,
} from "../src/lib/reflection-reminder-model.mjs";

const themes = ["ahimsa", "anekantavada", "aparigraha"];

test("a missing reminder record is a fresh disabled choice", () => {
  const settings = parseReminderSettings(null, themes);
  assert.equal(settings.enabled, false);
  assert.equal(settings.reflectionReminder, false);
});

test("unreadable reminder records fail closed instead of becoming empty choices", () => {
  assert.throws(() => parseReminderSettings("{broken", themes), /valid JSON/);
  assert.throws(() => parseReminderSettings("null", themes), /unsupported format/);
  assert.throws(() => parseReminderSettings(JSON.stringify({ enabled: true }), themes), /unsupported format/);
});

test("an enabled but incomplete reminder record is not normalized into an off schedule", () => {
  assert.throws(() => parseReminderSettings(JSON.stringify({
    enabled: true,
    hour: 8,
    minute: 0,
    weekdays: [],
    themes: [],
    samayikaReminder: false,
    practiceLabel: "",
    scheduledNotificationIds: ["existing-reminder"],
    pendingCancellationIds: [],
  }), themes), /incomplete/);
});

test("a complete persisted reminder record retains its choices", () => {
  const settings = parseReminderSettings(JSON.stringify({
    enabled: true,
    hour: 7,
    minute: 30,
    weekdays: [1, 3],
    themes: ["ahimsa"],
    samayikaReminder: false,
    practiceLabel: "",
    scheduledNotificationIds: ["reminder-1"],
    pendingCancellationIds: [],
  }), themes);

  assert.equal(settings.enabled, true);
  assert.deepEqual(settings.weekdays, [1, 3]);
  assert.deepEqual(settings.themes, ["ahimsa"]);
  assert.equal(settings.reflectionReminder, true);
  assert.deepEqual(settings.scheduledNotificationIds, ["reminder-1"]);
});

test("old practice-only settings migrate without enabling a prompt reminder", () => {
  const settings = parseReminderSettings(JSON.stringify({
    enabled: true,
    hour: 8,
    minute: 0,
    weekdays: [1],
    themes: [],
    samayikaReminder: true,
    practiceLabel: "My practice",
    scheduledNotificationIds: ["practice-reminder"],
    pendingCancellationIds: [],
  }), themes);

  assert.equal(settings.enabled, true);
  assert.equal(settings.reflectionReminder, false);
  assert.equal(settings.samayikaReminder, true);
  assert.equal(settings.practiceLabel, "My practice");
});

test("an explicit prompt-reminder choice is independent of selected themes", () => {
  const enabled = parseReminderSettings(JSON.stringify({
    enabled: true,
    hour: 8,
    minute: 0,
    weekdays: [1],
    themes: [],
    reflectionReminder: true,
    samayikaReminder: false,
    practiceLabel: "",
    scheduledNotificationIds: ["prompt-reminder"],
    pendingCancellationIds: [],
  }), themes);
  const disabled = normalizeReminderSettings({
    enabled: false,
    weekdays: [],
    themes: ["ahimsa"],
    reflectionReminder: false,
    samayikaReminder: false,
  }, themes);

  assert.equal(enabled.reflectionReminder, true);
  assert.deepEqual(enabled.themes, []);
  assert.equal(disabled.reflectionReminder, false);
  assert.equal(disabled.enabled, false);
});

test("a malformed prompt-reminder value is rejected instead of guessed", () => {
  assert.throws(() => parseReminderSettings(JSON.stringify({
    enabled: false,
    weekdays: [],
    themes: [],
    reflectionReminder: "yes",
    samayikaReminder: false,
    scheduledNotificationIds: [],
    pendingCancellationIds: [],
  }), themes), /unsupported format/);
});

test("normalization validates choices and removes duplicate or malformed values", () => {
  const settings = normalizeReminderSettings({
    enabled: true,
    hour: 27,
    minute: 31,
    weekdays: [1, 1, 8, 3, "5"],
    themes: ["ahimsa", "unknown", "ahimsa"],
    samayikaReminder: false,
    practiceLabel: "  Samayik\u0000 note  ",
    scheduledNotificationIds: ["old-id", "old-id", null],
    pendingCancellationIds: ["cleanup-id", "cleanup-id"],
  }, themes);

  assert.deepEqual(settings, {
    enabled: true,
    hour: 8,
    minute: 31,
    weekdays: [1, 3],
    themes: ["ahimsa"],
    reflectionReminder: true,
    samayikaReminder: false,
    practiceLabel: "Samayik  note",
    scheduledNotificationIds: ["old-id"],
    pendingCancellationIds: ["cleanup-id"],
  });
});

test("an invalid or disabled schedule moves its old IDs into cleanup", () => {
  const settings = normalizeReminderSettings({
    enabled: true,
    weekdays: [],
    themes: ["ahimsa"],
    scheduledNotificationIds: ["active-id"],
    pendingCancellationIds: ["old-id"],
  }, themes);

  assert.equal(settings.enabled, false);
  assert.deepEqual(settings.scheduledNotificationIds, []);
  assert.deepEqual(settings.pendingCancellationIds, ["old-id", "active-id"]);
});

test("seven selected days become one daily schedule", () => {
  assert.deepEqual(buildReminderSchedulePlan([7, 6, 5, 4, 3, 2, 1, 1], 6, 45), [
    { type: "daily", hour: 6, minute: 45 },
  ]);
});

test("a partial week becomes one sorted weekly schedule per selected day", () => {
  assert.deepEqual(buildReminderSchedulePlan([5, 1, 5, 9, 3], 8, 0), [
    { type: "weekly", weekday: 1, hour: 8, minute: 0 },
    { type: "weekly", weekday: 3, hour: 8, minute: 0 },
    { type: "weekly", weekday: 5, hour: 8, minute: 0 },
  ]);
});

test("invalid times and empty day sets never create schedules", () => {
  assert.deepEqual(buildReminderSchedulePlan([], 8, 0), []);
  assert.deepEqual(buildReminderSchedulePlan([1], 24, 0), []);
  assert.deepEqual(buildReminderSchedulePlan([1], 8, 60), []);
});

test("reconciliation selects only untracked app-owned and legacy reflection reminders", () => {
  const requests = [
    { identifier: "known", content: { data: { owner: REFLECTION_REMINDER_MARKER } } },
    { identifier: "orphan", content: { data: { owner: REFLECTION_REMINDER_MARKER } } },
    { identifier: "legacy", content: { title: "A moment to reflect", data: { screen: "reflect" } } },
    { identifier: "other", content: { title: "A moment to reflect", data: { screen: "journal" } } },
    { identifier: "foreign", content: { title: "Another app" } },
    { identifier: "orphan", content: { data: { owner: REFLECTION_REMINDER_MARKER } } },
  ];

  assert.deepEqual(findUntrackedReminderIds(requests, ["known"]), ["orphan", "legacy"]);
});
