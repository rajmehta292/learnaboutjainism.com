import Storage from "expo-sqlite/kv-store";
import {
  createEmptyStudyHomePreferences,
  normalizeStudyHomePreferences,
  parseStudyHomePreferences,
  type StudyHomePreferences,
} from "./study-home-preference-model.mjs";

const STORAGE_KEY = "learn-about-jainism:study-home:v1";

export async function loadStudyHomePreferences(): Promise<StudyHomePreferences> {
  try {
    return parseStudyHomePreferences(await Storage.getItem(STORAGE_KEY));
  } catch {
    return createEmptyStudyHomePreferences();
  }
}

export async function saveStudyHomePreferences(value: unknown): Promise<StudyHomePreferences> {
  const preferences = normalizeStudyHomePreferences(value);
  await Storage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  return preferences;
}
