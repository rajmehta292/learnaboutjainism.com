export function createEmptyStudyHomePreferences() {
  return { showDailyReflection: false };
}

export function normalizeStudyHomePreferences(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return createEmptyStudyHomePreferences();
  }

  return { showDailyReflection: value.showDailyReflection === true };
}

export function parseStudyHomePreferences(raw) {
  if (typeof raw !== "string") return createEmptyStudyHomePreferences();
  try {
    return normalizeStudyHomePreferences(JSON.parse(raw));
  } catch {
    return createEmptyStudyHomePreferences();
  }
}
