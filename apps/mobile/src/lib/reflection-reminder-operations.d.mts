import type { ReminderSchedulePlan, ReminderSettingsModel } from "./reflection-reminder-model.mjs";

export type ReminderOperationAdapters = {
  cancelReminder: (identifier: string) => Promise<void>;
  writeSettings: (settings: ReminderSettingsModel) => Promise<void>;
};

export declare function applyReminderSettingsTransaction(options: ReminderOperationAdapters & {
  proposed: ReminderSettingsModel;
  current: ReminderSettingsModel;
  validThemeIds: readonly string[];
  scheduleReminder: (item: ReminderSchedulePlan) => Promise<string>;
}): Promise<{ settings: ReminderSettingsModel; cleanupPending: boolean }>;

export declare function reconcileReminderSchedules(
  settings: ReminderSettingsModel,
  adapters: ReminderOperationAdapters & {
    listScheduledReminders: () => Promise<readonly unknown[]>;
  },
): Promise<ReminderSettingsModel>;
