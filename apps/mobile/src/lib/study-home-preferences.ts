import Storage from "expo-sqlite/kv-store";
import {
  normalizeStudyHomePreferences,
  parseStudyHomePreferences,
  type StudyHomePreferences,
} from "./study-home-preference-model.mjs";

const STORAGE_KEY = "learn-about-jainism:study-home:v1";

export async function loadStudyHomePreferences(): Promise<StudyHomePreferences> {
  return parseStudyHomePreferences(await Storage.getItem(STORAGE_KEY));
}

export async function saveStudyHomePreferences(value: unknown): Promise<StudyHomePreferences> {
  const preferences = normalizeStudyHomePreferences(value);
  await Storage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  return preferences;
}
