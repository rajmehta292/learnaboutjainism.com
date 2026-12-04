import {
  buildReminderSchedulePlan,
  findUntrackedReminderIds,
  normalizeReminderSettings,
} from "./reflection-reminder-model.mjs";

async function cancelIds(ids, cancelReminder) {
  const pending = [];
  for (const id of ids) {
    try {
      await cancelReminder(id);
    } catch {
      pending.push(id);
    }
  }
  return pending;
}

async function rememberCancellationIds(settings, identifiers, writeSettings) {
  if (!identifiers.length) return;
  const pendingCancellationIds = [...new Set([...settings.pendingCancellationIds, ...identifiers])];
  await writeSettings({ ...settings, pendingCancellationIds }).catch(() => undefined);
}

/**
 * Replace local reminder schedules with injected storage and platform adapters.
 * New schedules are made durable before any old schedule is cancelled.
 */
export async function applyReminderSettingsTransaction({
  proposed,
  current,
  validThemeIds,
  scheduleReminder,
  cancelReminder,
  writeSettings,
}) {
  const next = normalizeReminderSettings(proposed, validThemeIds);
  const currentSettings = normalizeReminderSettings(current, validThemeIds);
  if (proposed?.enabled === true && (!next.weekdays.length || (!next.reflectionReminder && !next.samayikaReminder))) {
    throw new Error("Choose at least one day and one kind of reminder before saving.");
  }

  const oldIds = [...new Set([...currentSettings.scheduledNotificationIds, ...currentSettings.pendingCancellationIds])];
  if (!next.enabled) {
    let saved = { ...next, scheduledNotificationIds: [], pendingCancellationIds: oldIds };
    await writeSettings(saved);
    const pendingCancellationIds = await cancelIds(oldIds, cancelReminder);
    saved = { ...saved, pendingCancellationIds };
    let cleanupStatePending = false;
    try {
      await writeSettings(saved);
    } catch {
      // The first durable write already records the disabled choice and IDs to retry.
      cleanupStatePending = true;
    }
    return { settings: saved, cleanupPending: cleanupStatePending || pendingCancellationIds.length > 0 };
  }

  const newIds = [];
  const schedulePlan = buildReminderSchedulePlan(next.weekdays, next.hour, next.minute);
  try {
    for (const item of schedulePlan) newIds.push(await scheduleReminder(item));
  } catch {
    const pendingCancellationIds = await cancelIds(newIds, cancelReminder);
    await rememberCancellationIds(currentSettings, pendingCancellationIds, writeSettings);
    throw new Error("The reminder could not be scheduled. Your previous reminder is still in place.");
  }

  let saved = {
    ...next,
    scheduledNotificationIds: newIds,
    pendingCancellationIds: oldIds,
  };
  try {
    await writeSettings(saved);
  } catch {
    const pendingCancellationIds = await cancelIds(newIds, cancelReminder);
    await rememberCancellationIds(currentSettings, pendingCancellationIds, writeSettings);
    throw new Error("Your reminder settings could not be saved. Your previous reminder is still in place.");
  }

  const pendingCancellationIds = await cancelIds(oldIds, cancelReminder);
  saved = { ...saved, pendingCancellationIds };
  await writeSettings(saved).catch(() => undefined);
  return { settings: saved, cleanupPending: pendingCancellationIds.length > 0 };
}

/**
 * Retry persisted cleanup and discover schedules made by app versions that
 * predate the explicit owner marker. Other app notifications are left alone.
 */
export async function reconcileReminderSchedules(settings, {
  listScheduledReminders,
  cancelReminder,
  writeSettings,
}) {
  const trackedIds = settings.enabled ? settings.scheduledNotificationIds : [];
  const idsToCancel = new Set(settings.pendingCancellationIds.filter((id) => !trackedIds.includes(id)));
  try {
    for (const id of findUntrackedReminderIds(await listScheduledReminders(), trackedIds)) idsToCancel.add(id);
  } catch {
    // Stored cleanup IDs are still retried when the platform cannot list schedules.
  }

  const pendingCancellationIds = await cancelIds([...idsToCancel], cancelReminder);
  const reconciled = { ...settings, pendingCancellationIds };
  await writeSettings(reconciled).catch(() => undefined);
  return reconciled;
}
