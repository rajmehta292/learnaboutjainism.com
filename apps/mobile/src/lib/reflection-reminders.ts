import Storage from "expo-sqlite/kv-store";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { reflectionThemes, type ReflectionThemeId } from "../data/reflections";

const STORAGE_KEY = "learn-about-jainism:reflection-reminder:v1";
export const REFLECTION_CHANNEL_ID = "reflection-reminders";

export type ReflectionReminderSettings = {
  enabled: boolean;
  hour: number;
  minute: number;
  weekdays: number[];
  themes: ReflectionThemeId[];
  samayikaReminder: boolean;
  practiceLabel: string;
  scheduledNotificationIds: string[];
  pendingCancellationIds: string[];
};

export const emptyReminderSettings: ReflectionReminderSettings = {
  enabled: false,
  hour: 8,
  minute: 0,
  weekdays: [],
  themes: [],
  samayikaReminder: false,
  practiceLabel: "",
  scheduledNotificationIds: [],
  pendingCancellationIds: [],
};

const themeIds = new Set(reflectionThemes.map((theme) => theme.id));

function uniqueStrings(value: unknown) {
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === "string" && item.length > 0))]
    : [];
}

function normalizeSettings(value: unknown): ReflectionReminderSettings {
  if (!value || typeof value !== "object") return emptyReminderSettings;
  const record = value as Partial<ReflectionReminderSettings>;
  const weekdays = Array.isArray(record.weekdays)
    ? [...new Set(record.weekdays.filter((day): day is number => Number.isInteger(day) && day >= 1 && day <= 7))]
    : [];
  const themes = Array.isArray(record.themes)
    ? [...new Set(record.themes.filter((theme): theme is ReflectionThemeId => typeof theme === "string" && themeIds.has(theme as ReflectionThemeId)))]
    : [];
  const samayikaReminder = record.samayikaReminder === true;
  return {
    enabled: record.enabled === true && weekdays.length > 0 && (themes.length > 0 || samayikaReminder),
    hour: Number.isInteger(record.hour) && record.hour! >= 0 && record.hour! <= 23 ? record.hour! : 8,
    minute: Number.isInteger(record.minute) && record.minute! >= 0 && record.minute! <= 59 ? record.minute! : 0,
    weekdays,
    themes,
    samayikaReminder,
    practiceLabel: typeof record.practiceLabel === "string"
      ? record.practiceLabel.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 60)
      : "",
    scheduledNotificationIds: uniqueStrings(record.scheduledNotificationIds),
    pendingCancellationIds: uniqueStrings(record.pendingCancellationIds),
  };
}

async function writeSettings(settings: ReflectionReminderSettings) {
  await Storage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

async function cancelIds(ids: string[]) {
  const pending: string[] = [];
  for (const id of ids) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      pending.push(id);
    }
  }
  return pending;
}

export async function loadReflectionReminderSettings(): Promise<ReflectionReminderSettings> {
  let settings = emptyReminderSettings;
  try {
    const raw = await Storage.getItem(STORAGE_KEY);
    settings = raw ? normalizeSettings(JSON.parse(raw) as unknown) : emptyReminderSettings;
  } catch {
    settings = emptyReminderSettings;
  }

  if (Platform.OS !== "web" && settings.pendingCancellationIds.length > 0) {
    const pendingCancellationIds = await cancelIds(settings.pendingCancellationIds);
    settings = { ...settings, pendingCancellationIds };
    await writeSettings(settings).catch(() => undefined);
  }
  return settings;
}

export async function requestReflectionNotificationPermission(): Promise<"granted" | "denied" | "unavailable"> {
  if (Platform.OS === "web") return "unavailable";

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(REFLECTION_CHANNEL_ID, {
      name: "Quiet reflections",
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: null,
      enableVibrate: false,
      showBadge: false,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  const alreadyAllowed = current.granted
    || (Platform.OS === "ios" && current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL);
  if (alreadyAllowed) return "granted";
  if (!current.canAskAgain) return "denied";

  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: false },
  });
  const allowed = requested.granted
    || (Platform.OS === "ios" && requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL);
  return allowed ? "granted" : "denied";
}

export async function applyReflectionReminderSettings(
  proposed: ReflectionReminderSettings,
  current: ReflectionReminderSettings,
): Promise<{ settings: ReflectionReminderSettings; cleanupPending: boolean }> {
  if (Platform.OS === "web") throw new Error("Device reminders are available in the iPhone, iPad, and Android apps.");

  const next = normalizeSettings(proposed);
  if (next.enabled && (!next.weekdays.length || (!next.themes.length && !next.samayikaReminder))) {
    throw new Error("Choose at least one day and one kind of reminder before saving.");
  }

  const oldIds = [...new Set([...current.scheduledNotificationIds, ...current.pendingCancellationIds])];
  if (!next.enabled) {
    let saved = { ...next, scheduledNotificationIds: [], pendingCancellationIds: oldIds };
    await writeSettings(saved);
    const pendingCancellationIds = await cancelIds(oldIds);
    saved = { ...saved, pendingCancellationIds };
    await writeSettings(saved);
    return { settings: saved, cleanupPending: pendingCancellationIds.length > 0 };
  }

  const newIds: string[] = [];
  const daysToSchedule: (number | undefined)[] = next.weekdays.length === 7 ? [undefined] : next.weekdays;
  try {
    for (const weekday of daysToSchedule) {
      const trigger: Notifications.DailyTriggerInput | Notifications.WeeklyTriggerInput = weekday === undefined
        ? {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: next.hour,
            minute: next.minute,
            channelId: REFLECTION_CHANNEL_ID,
          }
        : {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday,
            hour: next.hour,
            minute: next.minute,
            channelId: REFLECTION_CHANNEL_ID,
          };
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: "A moment to reflect",
          body: "A quiet moment for a practice you chose is here when you are ready.",
          data: { screen: "reflect" },
          sound: false,
        },
        trigger,
      });
      newIds.push(identifier);
    }
  } catch {
    await cancelIds(newIds);
    throw new Error("The reminder could not be scheduled. Your previous reminder is still in place.");
  }

  let saved: ReflectionReminderSettings = {
    ...next,
    scheduledNotificationIds: newIds,
    pendingCancellationIds: oldIds,
  };
  try {
    await writeSettings(saved);
  } catch {
    await cancelIds(newIds);
    throw new Error("Your reminder settings could not be saved. Your previous reminder is still in place.");
  }

  const pendingCancellationIds = await cancelIds(oldIds);
  saved = { ...saved, pendingCancellationIds };
  await writeSettings(saved).catch(() => undefined);
  return { settings: saved, cleanupPending: pendingCancellationIds.length > 0 };
}
