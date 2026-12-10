import * as SQLite from "expo-sqlite";
import { File, FileMode, Paths } from "expo-file-system";
import { Platform } from "react-native";
import {
  formatJournalExportEntry,
  formatJournalExportIntro,
  streamJournalExport,
} from "./journal-export-model.mjs";
import { JOURNAL_PAGE_SIZE } from "./journal-page-model.mjs";
import { buildJournalArchiveQuery } from "./journal-archive-model.mjs";

export type JournalCategory = "reflection" | "samayika" | "study" | "other";

export type JournalEntry = {
  id: number;
  title: string;
  body: string;
  category: JournalCategory;
  createdAt: number;
  createdLocalDate: string;
  updatedAt: number;
  reflectionId: string | null;
  reflectionTitle: string | null;
  reflectionPrompt: string | null;
};

export type JournalEntrySummary = Omit<JournalEntry, "body" | "reflectionId" | "reflectionTitle" | "reflectionPrompt"> & {
  excerpt: string;
};
export type JournalMonthSummary = { year: number; month: number; count: number };
export type JournalReflectionContext = { id: string; title: string; prompt: string };
export type JournalEntryDraft = Pick<JournalEntry, "title" | "body" | "category"> & {
  reflection: JournalReflectionContext | null;
};

export { JOURNAL_PAGE_SIZE };
export const JOURNAL_BODY_LIMIT = 20_000;
export const JOURNAL_TITLE_LIMIT = 100;

const DATABASE_NAME = "learn-about-jainism-journal.db";
const SCHEMA_VERSION = 2;
const JOURNAL_EXPORT_SELECT =
  "SELECT id, title, body, category, created_at, created_local_date, updated_at, reflection_id, reflection_title, reflection_prompt FROM journal_entries ORDER BY created_at ASC, id ASC";
const textEncoder = new TextEncoder();

type JournalDatabaseRow = {
  id: number;
  title: string;
  body: string;
  category: string;
  created_at: number;
  created_local_date: string;
  updated_at: number;
  reflection_id: string | null;
  reflection_title: string | null;
  reflection_prompt: string | null;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function openJournalDatabase() {
  if (Platform.OS === "web") {
    throw new Error("The journal is available in the iPhone, iPad, and Android apps.");
  }

  if (!databasePromise) {
    databasePromise = (async () => {
      const database = await SQLite.openDatabaseAsync(DATABASE_NAME);
      const version = await database.getFirstAsync<{ user_version: number }>("PRAGMA user_version");

      if (!version || version.user_version > SCHEMA_VERSION) {
        throw new Error("The journal database version could not be read or is newer than this app supports.");
      }

      await database.withTransactionAsync(async () => {
        if (version.user_version < 1) {
          await database.execAsync(`
            CREATE TABLE IF NOT EXISTS journal_entries (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              title TEXT NOT NULL DEFAULT '',
              body TEXT NOT NULL,
              category TEXT NOT NULL,
              created_at INTEGER NOT NULL,
              updated_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS journal_entries_updated_at
              ON journal_entries(updated_at DESC, id DESC);
            PRAGMA user_version = 1;
          `);
        }

        if (version.user_version < 2) {
          await database.execAsync(`
            ALTER TABLE journal_entries ADD COLUMN reflection_id TEXT;
            ALTER TABLE journal_entries ADD COLUMN reflection_title TEXT;
            ALTER TABLE journal_entries ADD COLUMN reflection_prompt TEXT;
            ALTER TABLE journal_entries ADD COLUMN created_local_date TEXT NOT NULL DEFAULT '';
            UPDATE journal_entries
              SET created_local_date = strftime('%Y-%m-%d', created_at / 1000, 'unixepoch', 'localtime')
              WHERE created_local_date = '';
            CREATE INDEX IF NOT EXISTS journal_entries_created_at
              ON journal_entries(created_at DESC, id DESC);
            CREATE INDEX IF NOT EXISTS journal_entries_local_date
              ON journal_entries(created_local_date, created_at DESC, id DESC);
            PRAGMA user_version = 2;
          `);
        }
      });

      return database;
    })().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

function isJournalCategory(value: string): value is JournalCategory {
  return value === "reflection" || value === "samayika" || value === "study" || value === "other";
}

function mapEntry(row: {
  id: number;
  title: string;
  body: string;
  category: string;
  created_at: number;
  created_local_date?: string;
  updated_at: number;
  reflection_id?: string | null;
  reflection_title?: string | null;
  reflection_prompt?: string | null;
}): JournalEntry {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    category: isJournalCategory(row.category) ? row.category : "other",
    createdAt: row.created_at,
    createdLocalDate: row.created_local_date ?? "",
    updatedAt: row.updated_at,
    reflectionId: row.reflection_id ?? null,
    reflectionTitle: row.reflection_title ?? null,
    reflectionPrompt: row.reflection_prompt ?? null,
  };
}

function mapSummary(row: {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  created_at: number;
  created_local_date: string;
  updated_at: number;
}): JournalEntrySummary {
  return {
    id: row.id,
    title: row.title,
    excerpt: row.excerpt,
    category: isJournalCategory(row.category) ? row.category : "other",
    createdAt: row.created_at,
    createdLocalDate: row.created_local_date,
    updatedAt: row.updated_at,
  };
}

export async function listJournalMonthSummaries(): Promise<JournalMonthSummary[]> {
  const database = await openJournalDatabase();
  const rows = await database.getAllAsync<{
    year: string;
    month: string;
    count: number;
  }>(`
    SELECT
      substr(created_local_date, 1, 4) AS year,
      substr(created_local_date, 6, 2) AS month,
      COUNT(*) AS count
    FROM journal_entries
    GROUP BY year, month
    ORDER BY year DESC, month DESC
  `);
  return rows.map((row) => ({ year: Number(row.year), month: Number(row.month), count: row.count }));
}

export async function listJournalEntrySummaries(options: {
  month?: { year: number; month: number } | null;
  category?: JournalCategory | null;
  search?: string;
  cursor?: { createdAt: number; id: number } | null;
} = {}): Promise<JournalEntrySummary[]> {
  const database = await openJournalDatabase();
  const query = buildJournalArchiveQuery(options);
  const rows = await database.getAllAsync<{
    id: number;
    title: string;
    excerpt: string;
    category: string;
    created_at: number;
    created_local_date: string;
    updated_at: number;
  }>(query.sql, ...query.params);
  return rows.map(mapSummary);
}

export async function getJournalEntry(id: number): Promise<JournalEntry | null> {
  const database = await openJournalDatabase();
  const row = await database.getFirstAsync<JournalDatabaseRow>(
    "SELECT id, title, body, category, created_at, created_local_date, updated_at, reflection_id, reflection_title, reflection_prompt FROM journal_entries WHERE id = ?",
    id,
  );
  return row ? mapEntry(row) : null;
}

export async function createJournalEntry(draft: JournalEntryDraft): Promise<number> {
  const database = await openJournalDatabase();
  const now = Date.now();
  const createdLocalDate = localDateForTimestamp(now);
  const reflection = normalizeReflection(draft.reflection);
  const result = await database.runAsync(
    "INSERT INTO journal_entries (title, body, category, created_at, created_local_date, updated_at, reflection_id, reflection_title, reflection_prompt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    draft.title.trim().slice(0, JOURNAL_TITLE_LIMIT),
    draft.body.slice(0, JOURNAL_BODY_LIMIT),
    draft.category,
    now,
    createdLocalDate,
    now,
    reflection?.id ?? null,
    reflection?.title ?? null,
    reflection?.prompt ?? null,
  );
  return result.lastInsertRowId;
}

export async function updateJournalEntry(id: number, draft: JournalEntryDraft): Promise<boolean> {
  const database = await openJournalDatabase();
  const reflection = normalizeReflection(draft.reflection);
  const result = await database.runAsync(
    "UPDATE journal_entries SET title = ?, body = ?, category = ?, updated_at = ?, reflection_id = ?, reflection_title = ?, reflection_prompt = ? WHERE id = ?",
    draft.title.trim().slice(0, JOURNAL_TITLE_LIMIT),
    draft.body.slice(0, JOURNAL_BODY_LIMIT),
    draft.category,
    Date.now(),
    reflection?.id ?? null,
    reflection?.title ?? null,
    reflection?.prompt ?? null,
    id,
  );
  return result.changes > 0;
}

function normalizeReflection(reflection: JournalReflectionContext | null) {
  if (!reflection) return null;
  const id = typeof reflection.id === "string" ? reflection.id.trim().slice(0, 160) : "";
  const title = typeof reflection.title === "string" ? reflection.title.trim().slice(0, 200) : "";
  const prompt = typeof reflection.prompt === "string" ? reflection.prompt.trim().slice(0, 2_000) : "";
  return id && title && prompt ? { id, title, prompt } : null;
}

function localDateForTimestamp(timestamp: number) {
  const date = new Date(timestamp);
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export async function deleteJournalEntry(id: number): Promise<boolean> {
  const database = await openJournalDatabase();
  const result = await database.runAsync("DELETE FROM journal_entries WHERE id = ?", id);
  return result.changes > 0;
}

export async function deleteAllJournalEntries(): Promise<void> {
  const database = await openJournalDatabase();
  await database.runAsync("DELETE FROM journal_entries");
}

export async function createJournalExportFile(onProgress?: (count: number) => void): Promise<{ file: File; count: number }> {
  if (Platform.OS === "web") {
    throw new Error("The journal is available in the iPhone, iPad, and Android apps.");
  }

  const database = await openJournalDatabase();
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const file = new File(Paths.cache, `learn-about-jainism-journal-${suffix}.txt`);
  file.create({ intermediates: true });

  let handle: ReturnType<File["open"]>;
  try {
    handle = file.open(FileMode.WriteOnly);
  } catch (error) {
    try { file.delete(); } catch { /* Cache cleanup is best-effort after an open failure. */ }
    throw error;
  }

  try {
    await handle.writeBytes(textEncoder.encode(formatJournalExportIntro(new Date().toLocaleString())));
    const count = await streamJournalExport(
      database.getEachAsync<JournalDatabaseRow>(JOURNAL_EXPORT_SELECT),
      async (chunk) => handle.writeBytes(textEncoder.encode(chunk)),
      (row) => formatJournalExportEntry(mapEntry(row), {
        formatDate: (timestamp, localDate) => {
          if (!localDate) return new Date(timestamp).toLocaleDateString(undefined, { dateStyle: "medium" });
          const [year, month, day] = localDate.split("-").map(Number);
          return new Date(year, month - 1, day).toLocaleDateString(undefined, { dateStyle: "medium" });
        },
        categoryLabel: (value) => {
          switch (value) {
            case "reflection": return "Reflection";
            case "samayika": return "Sāmāyika / Samayik";
            case "study": return "Study";
            default: return "Other";
          }
        },
      }),
      onProgress,
    );
    handle.close();
    return { file, count };
  } catch (error) {
    try { handle.close(); } catch { /* The handle may already be closed. */ }
    try { file.delete(); } catch { /* Cache cleanup is best-effort after an export failure. */ }
    throw error;
  }
}
