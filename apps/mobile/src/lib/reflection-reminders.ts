import Storage from "expo-sqlite/kv-store";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { reflectionThemes, type ReflectionThemeId } from "../data/reflections";
import {
  buildReminderSchedulePlan,
  createEmptyReminderSettings,
  findUntrackedReminderIds,
  normalizeReminderSettings,
  REFLECTION_REMINDER_MARKER,
  type ReminderSettingsModel,
} from "./reflection-reminder-model.mjs";

const STORAGE_KEY = "learn-about-jainism:reflection-reminder:v1";
export const REFLECTION_CHANNEL_ID = "reflection-reminders";

export type ReflectionReminderSettings = ReminderSettingsModel;

export const emptyReminderSettings = createEmptyReminderSettings();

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
  let settings = createEmptyReminderSettings();
  try {
    const raw = await Storage.getItem(STORAGE_KEY);
    settings = raw
      ? normalizeReminderSettings(JSON.parse(raw) as unknown, reflectionThemes.map((theme) => theme.id))
      : createEmptyReminderSettings();
  } catch {
    settings = createEmptyReminderSettings();
  }

  if (Platform.OS !== "web") {
    const trackedIds = settings.enabled ? settings.scheduledNotificationIds : [];
    const idsToCancel = new Set(settings.pendingCancellationIds.filter((id) => !trackedIds.includes(id)));
    try {
      const requests = await Notifications.getAllScheduledNotificationsAsync();
      for (const id of findUntrackedReminderIds(requests, trackedIds)) idsToCancel.add(id);
    } catch {
      // Stored cleanup IDs are still retried if the platform cannot list schedules now.
    }
    const pendingCancellationIds = await cancelIds([...idsToCancel]);
    settings = { ...settings, pendingCancellationIds };
    await writeSettings(settings).catch(() => undefined);
  }
  return settings;
}

export async function loadReflectionThemeChoices(): Promise<ReflectionThemeId[]> {
  try {
    const raw = await Storage.getItem(STORAGE_KEY);
    return raw
      ? normalizeReminderSettings(JSON.parse(raw) as unknown, reflectionThemes.map((theme) => theme.id)).themes
      : [];
  } catch {
    return [];
  }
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

  const validThemeIds = reflectionThemes.map((theme) => theme.id);
  const next = normalizeReminderSettings(proposed, validThemeIds);
  const currentSettings = normalizeReminderSettings(current, validThemeIds);
  if (next.enabled && (!next.weekdays.length || (!next.themes.length && !next.samayikaReminder))) {
    throw new Error("Choose at least one day and one kind of reminder before saving.");
  }

  const oldIds = [...new Set([...currentSettings.scheduledNotificationIds, ...currentSettings.pendingCancellationIds])];
  if (!next.enabled) {
    let saved = { ...next, scheduledNotificationIds: [], pendingCancellationIds: oldIds };
    await writeSettings(saved);
    const pendingCancellationIds = await cancelIds(oldIds);
    saved = { ...saved, pendingCancellationIds };
    await writeSettings(saved);
    return { settings: saved, cleanupPending: pendingCancellationIds.length > 0 };
  }

  const newIds: string[] = [];
  const schedulePlan = buildReminderSchedulePlan(next.weekdays, next.hour, next.minute);
  try {
    for (const item of schedulePlan) {
      const trigger: Notifications.DailyTriggerInput | Notifications.WeeklyTriggerInput = item.type === "daily"
        ? {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: item.hour,
            minute: item.minute,
            channelId: REFLECTION_CHANNEL_ID,
          }
        : {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: item.weekday,
            hour: item.hour,
            minute: item.minute,
            channelId: REFLECTION_CHANNEL_ID,
          };
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: "A moment to reflect",
          body: "A quiet moment for a practice you chose is here when you are ready.",
          data: { screen: "reflect", owner: REFLECTION_REMINDER_MARKER },
          sound: false,
        },
        trigger,
      });
      newIds.push(identifier);
    }
  } catch {
    const pendingCancellationIds = await cancelIds(newIds);
    await rememberCancellationIds(currentSettings, pendingCancellationIds);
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
    const pendingCancellationIds = await cancelIds(newIds);
    await rememberCancellationIds(currentSettings, pendingCancellationIds);
    throw new Error("Your reminder settings could not be saved. Your previous reminder is still in place.");
  }

  const pendingCancellationIds = await cancelIds(oldIds);
  saved = { ...saved, pendingCancellationIds };
  await writeSettings(saved).catch(() => undefined);
  return { settings: saved, cleanupPending: pendingCancellationIds.length > 0 };
}

async function rememberCancellationIds(settings: ReflectionReminderSettings, identifiers: string[]) {
  if (!identifiers.length) return;
  const pendingCancellationIds = [...new Set([...settings.pendingCancellationIds, ...identifiers])];
  await writeSettings({ ...settings, pendingCancellationIds }).catch(() => undefined);
}
