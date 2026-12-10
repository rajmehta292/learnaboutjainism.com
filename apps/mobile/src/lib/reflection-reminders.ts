import Storage from "expo-sqlite/kv-store";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { reflectionThemes, type ReflectionThemeId } from "../data/reflections";
import {
  createEmptyReminderSettings,
  parseReminderSettings,
  REFLECTION_REMINDER_MARKER,
  type ReminderSettingsModel,
} from "./reflection-reminder-model.mjs";
import {
  applyReminderSettingsTransaction,
  reconcileReminderSchedules,
} from "./reflection-reminder-operations.mjs";

const STORAGE_KEY = "learn-about-jainism:reflection-reminder:v1";
export const REFLECTION_CHANNEL_ID = "reflection-reminders";

export type ReflectionReminderSettings = ReminderSettingsModel;

export const emptyReminderSettings = createEmptyReminderSettings();

async function writeSettings(settings: ReflectionReminderSettings) {
  await Storage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export async function loadReflectionReminderSettings(): Promise<ReflectionReminderSettings> {
  const raw = await Storage.getItem(STORAGE_KEY);
  const settings = parseReminderSettings(raw, reflectionThemes.map((theme) => theme.id));

  if (Platform.OS !== "web") {
    return reconcileReminderSchedules(settings, {
      listScheduledReminders: () => Notifications.getAllScheduledNotificationsAsync(),
      cancelReminder: (id) => Notifications.cancelScheduledNotificationAsync(id),
      writeSettings,
    });
  }
  return settings;
}

export async function loadReflectionThemeChoices(): Promise<ReflectionThemeId[]> {
  const raw = await Storage.getItem(STORAGE_KEY);
  return parseReminderSettings(raw, reflectionThemes.map((theme) => theme.id)).themes;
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

  return applyReminderSettingsTransaction({
    proposed,
    current,
    validThemeIds: reflectionThemes.map((theme) => theme.id),
    cancelReminder: (id) => Notifications.cancelScheduledNotificationAsync(id),
    writeSettings,
    scheduleReminder: async (item) => {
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
      return Notifications.scheduleNotificationAsync({
        content: {
          title: "A moment to reflect",
          body: "A quiet moment for a practice you chose is here when you are ready.",
          data: { screen: "reflect", owner: REFLECTION_REMINDER_MARKER },
          sound: false,
        },
        trigger,
      });
    },
  });
}
