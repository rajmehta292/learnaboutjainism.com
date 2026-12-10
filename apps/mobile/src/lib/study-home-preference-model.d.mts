export type StudyHomePreferences = {
  showDailyReflection: boolean;
};

export function createEmptyStudyHomePreferences(): StudyHomePreferences;
export function normalizeStudyHomePreferences(value: unknown): StudyHomePreferences;
export function parseStudyHomePreferences(raw: unknown): StudyHomePreferences;
