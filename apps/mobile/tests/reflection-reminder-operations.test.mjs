import assert from "node:assert/strict";
import test from "node:test";
import {
  applyReminderSettingsTransaction,
  reconcileReminderSchedules,
} from "../src/lib/reflection-reminder-operations.mjs";
import {
  normalizeReminderSettings,
  REFLECTION_REMINDER_MARKER,
} from "../src/lib/reflection-reminder-model.mjs";

const themeIds = ["ahimsa", "anekantavada"];

function settings(overrides = {}) {
  return normalizeReminderSettings({
    enabled: true,
    hour: 8,
    minute: 15,
    weekdays: [1],
    themes: ["ahimsa"],
    samayikaReminder: false,
    practiceLabel: "",
    scheduledNotificationIds: ["old-1"],
    pendingCancellationIds: [],
    ...overrides,
  }, themeIds);
}

function reminder(identifier) {
  return {
    identifier,
    content: { data: { owner: REFLECTION_REMINDER_MARKER } },
  };
}

function harness({ initialSettings = settings(), initialReminders = [reminder("old-1")] } = {}) {
  const reminders = new Map(initialReminders.map((item) => [item.identifier, item]));
  const events = [];
  let savedSettings = initialSettings;
  let scheduleCount = 0;
  let writeCount = 0;
  let failScheduleAt = 0;
  let failWriteAt = 0;
  const failCancelIds = new Set();
  let failNextWrite = false;

  return {
    events,
    reminders,
    failCancelIds,
    get savedSettings() { return savedSettings; },
    set failScheduleAt(value) { failScheduleAt = value; },
    set failWriteAt(value) { failWriteAt = value; },
    set failNextWrite(value) { failNextWrite = value; },
    async scheduleReminder(item) {
      scheduleCount += 1;
      events.push(`schedule:${scheduleCount}:${item.type}`);
      if (scheduleCount === failScheduleAt) throw new Error("simulated native scheduling failure");
      const identifier = `new-${scheduleCount}`;
      reminders.set(identifier, reminder(identifier));
      return identifier;
    },
    async cancelReminder(identifier) {
      events.push(`cancel:${identifier}`);
      if (failCancelIds.has(identifier)) throw new Error("simulated native cancellation failure");
      reminders.delete(identifier);
    },
    async writeSettings(value) {
      writeCount += 1;
      events.push(`write:${value.scheduledNotificationIds.join(",")}:${value.pendingCancellationIds.join(",")}`);
      if (failNextWrite || writeCount === failWriteAt) {
        failNextWrite = false;
        throw new Error("simulated local storage failure");
      }
      savedSettings = structuredClone(value);
    },
    async listScheduledReminders() {
      events.push("list");
      return [...reminders.values()];
    },
  };
}

function nextSettings(weekdays) {
  return settings({ weekdays, scheduledNotificationIds: ["old-1"] });
}

test("selected themes alone cannot activate a reminder after the reminder kind is cleared", async () => {
  const fake = harness();
  await assert.rejects(
    applyReminderSettingsTransaction({
      proposed: { ...settings(), enabled: true, reflectionReminder: false, samayikaReminder: false },
      current: fake.savedSettings,
      validThemeIds: themeIds,
      ...fake,
    }),
    /one kind of reminder/,
  );

  assert.deepEqual([...fake.reminders.keys()], ["old-1"]);
  assert.deepEqual(fake.savedSettings.scheduledNotificationIds, ["old-1"]);
  assert.deepEqual(fake.events, []);
});

test("repeated replacement keeps one active schedule and persists the new IDs before cancelling old ones", async () => {
  const fake = harness();
  const first = await applyReminderSettingsTransaction({
    proposed: nextSettings([2, 4]),
    current: fake.savedSettings,
    validThemeIds: themeIds,
    ...fake,
  });

  assert.deepEqual(first.settings.scheduledNotificationIds, ["new-1", "new-2"]);
  assert.deepEqual([...fake.reminders.keys()], ["new-1", "new-2"]);
  assert.ok(fake.events.indexOf("write:new-1,new-2:old-1") < fake.events.indexOf("cancel:old-1"));

  const second = await applyReminderSettingsTransaction({
    proposed: { ...first.settings, weekdays: [6], hour: 19 },
    current: first.settings,
    validThemeIds: themeIds,
    ...fake,
  });
  assert.deepEqual(second.settings.scheduledNotificationIds, ["new-3"]);
  assert.deepEqual([...fake.reminders.keys()], ["new-3"]);
  assert.deepEqual(fake.savedSettings.scheduledNotificationIds, ["new-3"]);
});

test("each partial schedule failure leaves the old reminder active and cleans the new partial schedule", async () => {
  for (const failAt of [1, 2, 3]) {
    const fake = harness();
    fake.failScheduleAt = failAt;
    await assert.rejects(
      applyReminderSettingsTransaction({
        proposed: nextSettings([1, 3, 5]),
        current: fake.savedSettings,
        validThemeIds: themeIds,
        ...fake,
      }),
      /previous reminder is still in place/,
    );
    assert.deepEqual([...fake.reminders.keys()], ["old-1"]);
    assert.deepEqual(fake.savedSettings.scheduledNotificationIds, ["old-1"]);
  }
});

test("failed replacement persistence cancels only new IDs and retains old settings", async () => {
  const fake = harness();
  fake.failNextWrite = true;
  await assert.rejects(
    applyReminderSettingsTransaction({
      proposed: nextSettings([2, 3]),
      current: fake.savedSettings,
      validThemeIds: themeIds,
      ...fake,
    }),
    /could not be saved.*previous reminder is still in place/,
  );
  assert.deepEqual([...fake.reminders.keys()], ["old-1"]);
  assert.deepEqual(fake.savedSettings.scheduledNotificationIds, ["old-1"]);
});

test("failed cleanup of a partial replacement is saved and retried without touching the old reminder", async () => {
  const fake = harness();
  fake.failScheduleAt = 2;
  fake.failCancelIds.add("new-1");
  await assert.rejects(
    applyReminderSettingsTransaction({
      proposed: nextSettings([1, 3]),
      current: fake.savedSettings,
      validThemeIds: themeIds,
      ...fake,
    }),
    /previous reminder is still in place/,
  );
  assert.deepEqual(fake.savedSettings.scheduledNotificationIds, ["old-1"]);
  assert.deepEqual(fake.savedSettings.pendingCancellationIds, ["new-1"]);
  assert.deepEqual([...fake.reminders.keys()].sort(), ["new-1", "old-1"]);

  fake.failCancelIds.clear();
  const repaired = await reconcileReminderSchedules(fake.savedSettings, {
    listScheduledReminders: fake.listScheduledReminders,
    cancelReminder: fake.cancelReminder,
    writeSettings: fake.writeSettings,
  });
  assert.deepEqual(repaired.pendingCancellationIds, []);
  assert.deepEqual([...fake.reminders.keys()], ["old-1"]);
});

test("failed cancellation of an old schedule is retried after the replacement is saved", async () => {
  const fake = harness();
  fake.failCancelIds.add("old-1");
  const result = await applyReminderSettingsTransaction({
    proposed: nextSettings([2]),
    current: fake.savedSettings,
    validThemeIds: themeIds,
    ...fake,
  });
  assert.equal(result.cleanupPending, true);
  assert.deepEqual(result.settings.scheduledNotificationIds, ["new-1"]);
  assert.deepEqual(result.settings.pendingCancellationIds, ["old-1"]);
  assert.deepEqual([...fake.reminders.keys()].sort(), ["new-1", "old-1"]);

  fake.failCancelIds.clear();
  const repaired = await reconcileReminderSchedules(result.settings, {
    listScheduledReminders: fake.listScheduledReminders,
    cancelReminder: fake.cancelReminder,
    writeSettings: fake.writeSettings,
  });
  assert.deepEqual(repaired.pendingCancellationIds, []);
  assert.deepEqual([...fake.reminders.keys()], ["new-1"]);
});

test("upgrade recovery clears the shipped legacy reminder but leaves unrelated schedules alone", async () => {
  const legacy = {
    identifier: "legacy-reflect",
    content: { title: "A moment to reflect", data: { screen: "reflect" } },
  };
  const other = {
    identifier: "journal-notification",
    content: { title: "A moment to reflect", data: { screen: "journal" } },
  };
  const fake = harness({
    initialSettings: settings({ enabled: false, weekdays: [], scheduledNotificationIds: [], pendingCancellationIds: [] }),
    initialReminders: [legacy, other],
  });

  const migrated = await reconcileReminderSchedules(fake.savedSettings, {
    listScheduledReminders: fake.listScheduledReminders,
    cancelReminder: fake.cancelReminder,
    writeSettings: fake.writeSettings,
  });
  assert.deepEqual([...fake.reminders.keys()], ["journal-notification"]);
  assert.deepEqual(migrated.pendingCancellationIds, []);
});

test("stored cancellation IDs are retried even if the platform cannot list schedules", async () => {
  const fake = harness({
    initialSettings: settings({ pendingCancellationIds: ["cleanup-id"] }),
    initialReminders: [reminder("old-1"), reminder("cleanup-id")],
  });
  const migrated = await reconcileReminderSchedules(fake.savedSettings, {
    listScheduledReminders: async () => { throw new Error("simulated platform list failure"); },
    cancelReminder: fake.cancelReminder,
    writeSettings: fake.writeSettings,
  });

  assert.deepEqual(migrated.pendingCancellationIds, []);
  assert.deepEqual([...fake.reminders.keys()], ["old-1"]);
});

test("turning reminders off persists intent before cancellation and retries failed cleanup", async () => {
  const fake = harness();
  fake.failCancelIds.add("old-1");
  const disabled = await applyReminderSettingsTransaction({
    proposed: settings({
      enabled: false,
      weekdays: [],
      themes: [],
      samayikaReminder: false,
      scheduledNotificationIds: [],
      pendingCancellationIds: [],
    }),
    current: fake.savedSettings,
    validThemeIds: themeIds,
    ...fake,
  });

  assert.equal(disabled.cleanupPending, true);
  assert.equal(disabled.settings.enabled, false);
  assert.deepEqual(disabled.settings.pendingCancellationIds, ["old-1"]);
  assert.deepEqual([...fake.reminders.keys()], ["old-1"]);
  assert.ok(fake.events.indexOf("write::old-1") < fake.events.indexOf("cancel:old-1"));

  fake.failCancelIds.clear();
  const repaired = await reconcileReminderSchedules(fake.savedSettings, {
    listScheduledReminders: fake.listScheduledReminders,
    cancelReminder: fake.cancelReminder,
    writeSettings: fake.writeSettings,
  });
  assert.deepEqual(repaired.pendingCancellationIds, []);
  assert.deepEqual([...fake.reminders.keys()], []);
});

test("if the disable intent cannot be written, no existing reminder is cancelled", async () => {
  const fake = harness();
  fake.failWriteAt = 1;
  await assert.rejects(
    applyReminderSettingsTransaction({
      proposed: settings({ enabled: false, weekdays: [], themes: [], samayikaReminder: false }),
      current: fake.savedSettings,
      validThemeIds: themeIds,
      ...fake,
    }),
    /simulated local storage failure/,
  );
  assert.deepEqual([...fake.reminders.keys()], ["old-1"]);
  assert.deepEqual(fake.savedSettings.scheduledNotificationIds, ["old-1"]);
  assert.equal(fake.events.some((event) => event.startsWith("cancel:")), false);
});

test("a failed final write after disabling is reported as saved with cleanup still pending", async () => {
  const fake = harness();
  fake.failWriteAt = 2;
  const result = await applyReminderSettingsTransaction({
    proposed: settings({ enabled: false, weekdays: [], themes: [], samayikaReminder: false }),
    current: fake.savedSettings,
    validThemeIds: themeIds,
    ...fake,
  });

  assert.equal(result.cleanupPending, true);
  assert.equal(result.settings.enabled, false);
  assert.deepEqual(result.settings.pendingCancellationIds, []);
  assert.deepEqual([...fake.reminders.keys()], []);
  assert.deepEqual(fake.savedSettings.pendingCancellationIds, ["old-1"]);

  const repaired = await reconcileReminderSchedules(fake.savedSettings, {
    listScheduledReminders: fake.listScheduledReminders,
    cancelReminder: fake.cancelReminder,
    writeSettings: fake.writeSettings,
  });
  assert.deepEqual(repaired.pendingCancellationIds, []);
});
