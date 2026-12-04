import type { ReflectionThemeId } from "../data/reflections";

export type ReminderSettingsModel = {
  enabled: boolean;
  hour: number;
  minute: number;
  weekdays: number[];
  themes: ReflectionThemeId[];
  reflectionReminder: boolean;
  samayikaReminder: boolean;
  practiceLabel: string;
  scheduledNotificationIds: string[];
  pendingCancellationIds: string[];
};

export type ReminderSchedulePlan =
  | { type: "daily"; hour: number; minute: number }
  | { type: "weekly"; weekday: number; hour: number; minute: number };

export declare const REFLECTION_REMINDER_MARKER: string;
export declare function createEmptyReminderSettings(): ReminderSettingsModel;
export declare function parseReminderSettings(raw: string | null | undefined, validThemeIds: readonly string[]): ReminderSettingsModel;
export declare function normalizeReminderSettings(value: unknown, validThemeIds: readonly string[]): ReminderSettingsModel;
export declare function buildReminderSchedulePlan(weekdays: readonly number[], hour: number, minute: number): ReminderSchedulePlan[];
export declare function findUntrackedReminderIds(requests: readonly unknown[], trackedIds: readonly string[]): string[];
