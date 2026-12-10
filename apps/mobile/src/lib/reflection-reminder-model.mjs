export const REFLECTION_REMINDER_MARKER = "learn-about-jainism:reflection-reminder:v1";

export function createEmptyReminderSettings() {
  return {
    enabled: false,
    hour: 8,
    minute: 0,
    weekdays: [],
    themes: [],
    reflectionReminder: false,
    samayikaReminder: false,
    practiceLabel: "",
    scheduledNotificationIds: [],
    pendingCancellationIds: [],
  };
}

/**
 * Read persisted reminder settings without treating unreadable data as a new install.
 * Callers must not reconcile or cancel scheduled reminders after this throws.
 */
export function parseReminderSettings(raw, validThemeIds) {
  if (raw === null || raw === undefined) return createEmptyReminderSettings();

  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Saved reminder settings are not valid JSON.");
  }

  if (
    !value
    || typeof value !== "object"
    || Array.isArray(value)
    || typeof value.enabled !== "boolean"
    || !Array.isArray(value.weekdays)
    || !Array.isArray(value.themes)
    || (value.reflectionReminder !== undefined && typeof value.reflectionReminder !== "boolean")
    || typeof value.samayikaReminder !== "boolean"
    || !Array.isArray(value.scheduledNotificationIds)
    || !Array.isArray(value.pendingCancellationIds)
    || (value.practiceLabel !== undefined && typeof value.practiceLabel !== "string")
  ) {
    throw new Error("Saved reminder settings have an unsupported format.");
  }

  const settings = normalizeReminderSettings(value, validThemeIds);
  if (value.enabled && !settings.enabled) {
    throw new Error("Saved reminder choices are incomplete.");
  }
  return settings;
}

function uniqueStrings(value) {
  return Array.isArray(value)
    ? [...new Set(value.filter((item) => typeof item === "string" && item.length > 0))]
    : [];
}

export function normalizeReminderSettings(value, validThemeIds) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return createEmptyReminderSettings();
  }

  const record = value;
  const weekdays = Array.isArray(record.weekdays)
    ? [...new Set(record.weekdays.filter((day) => Number.isInteger(day) && day >= 1 && day <= 7))]
    : [];
  const allowedThemes = new Set(validThemeIds);
  const themes = Array.isArray(record.themes)
    ? [...new Set(record.themes.filter((theme) => typeof theme === "string" && allowedThemes.has(theme)))]
    : [];
  // Older settings used a selected theme as an implicit prompt-reminder choice.
  const reflectionReminder = typeof record.reflectionReminder === "boolean"
    ? record.reflectionReminder
    : themes.length > 0;
  const samayikaReminder = record.samayikaReminder === true;
  const enabled = record.enabled === true
    && weekdays.length > 0
    && (reflectionReminder || samayikaReminder);
  const scheduledNotificationIds = uniqueStrings(record.scheduledNotificationIds);
  const pendingCancellationIds = uniqueStrings(record.pendingCancellationIds);

  return {
    enabled,
    hour: Number.isInteger(record.hour) && record.hour >= 0 && record.hour <= 23 ? record.hour : 8,
    minute: Number.isInteger(record.minute) && record.minute >= 0 && record.minute <= 59 ? record.minute : 0,
    weekdays,
    themes,
    reflectionReminder,
    samayikaReminder,
    practiceLabel: typeof record.practiceLabel === "string"
      ? record.practiceLabel.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 60)
      : "",
    scheduledNotificationIds: enabled ? scheduledNotificationIds : [],
    pendingCancellationIds: enabled
      ? pendingCancellationIds
      : [...new Set([...pendingCancellationIds, ...scheduledNotificationIds])],
  };
}

export function buildReminderSchedulePlan(weekdays, hour, minute) {
  const days = [...new Set(weekdays.filter((day) => Number.isInteger(day) && day >= 1 && day <= 7))].sort((a, b) => a - b);
  if (!days.length || !Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) {
    return [];
  }

  if (days.length === 7) return [{ type: "daily", hour, minute }];
  return days.map((weekday) => ({ type: "weekly", weekday, hour, minute }));
}

function isReflectionReminderRequest(request) {
  const content = request?.content;
  const data = content?.data;
  return data?.owner === REFLECTION_REMINDER_MARKER
    || (content?.title === "A moment to reflect" && data?.screen === "reflect");
}

export function findUntrackedReminderIds(requests, trackedIds) {
  const tracked = new Set(uniqueStrings(trackedIds));
  if (!Array.isArray(requests)) return [];

  return [...new Set(requests
    .filter((request) => isReflectionReminderRequest(request))
    .map((request) => request?.identifier)
    .filter((identifier) => typeof identifier === "string" && identifier.length > 0 && !tracked.has(identifier)))];
}
