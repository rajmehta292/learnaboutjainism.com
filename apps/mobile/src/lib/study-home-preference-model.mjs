export function createEmptyStudyHomePreferences() {
  return { showDailyReflection: false };
}

export class StudyHomePreferencesFormatError extends Error {
  constructor(message) {
    super(message);
    this.name = "StudyHomePreferencesFormatError";
  }
}

export function normalizeStudyHomePreferences(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return createEmptyStudyHomePreferences();
  }

  return { showDailyReflection: value.showDailyReflection === true };
}

export function parseStudyHomePreferences(raw) {
  if (raw === null) return createEmptyStudyHomePreferences();
  if (typeof raw !== "string") {
    throw new StudyHomePreferencesFormatError("Saved Study-screen choices are not readable text.");
  }
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new StudyHomePreferencesFormatError("Saved Study-screen choices are not valid JSON.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new StudyHomePreferencesFormatError("Saved Study-screen choices have an unsupported format.");
  }
  if (Object.hasOwn(value, "showDailyReflection") && typeof value.showDailyReflection !== "boolean") {
    throw new StudyHomePreferencesFormatError("The saved reflection display choice is not valid.");
  }
  return normalizeStudyHomePreferences(value);
}
