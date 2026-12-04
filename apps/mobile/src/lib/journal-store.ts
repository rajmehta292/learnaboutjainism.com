import * as SQLite from "expo-sqlite";
import { File, FileMode, Paths } from "expo-file-system";
import { Platform } from "react-native";
import {
  formatJournalExportEntry,
  formatJournalExportIntro,
  streamJournalExport,
} from "./journal-export-model.mjs";

export type JournalCategory = "reflection" | "samayika" | "study" | "other";

export type JournalEntry = {
  id: number;
  title: string;
  body: string;
  category: JournalCategory;
  createdAt: number;
  updatedAt: number;
};

export type JournalEntryDraft = Pick<JournalEntry, "title" | "body" | "category">;

export const JOURNAL_PAGE_SIZE = 50;
export const JOURNAL_BODY_LIMIT = 20_000;
export const JOURNAL_TITLE_LIMIT = 100;

const DATABASE_NAME = "learn-about-jainism-journal.db";
const SCHEMA_VERSION = 1;
const JOURNAL_EXPORT_SELECT =
  "SELECT id, title, body, category, created_at, updated_at FROM journal_entries ORDER BY created_at ASC, id ASC";
const textEncoder = new TextEncoder();

type JournalDatabaseRow = {
  id: number;
  title: string;
  body: string;
  category: string;
  created_at: number;
  updated_at: number;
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

      if ((version?.user_version ?? 0) > SCHEMA_VERSION) {
        throw new Error("This journal was created by a newer version of the app.");
      }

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
      `);

      if ((version?.user_version ?? 0) < SCHEMA_VERSION) {
        await database.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
      }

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
  updated_at: number;
}): JournalEntry {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    category: isJournalCategory(row.category) ? row.category : "other",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listJournalEntries(offset = 0): Promise<JournalEntry[]> {
  const database = await openJournalDatabase();
  const safeOffset = Math.max(0, Math.floor(offset));
  const rows = await database.getAllAsync<{
    id: number;
    title: string;
    body: string;
    category: string;
    created_at: number;
    updated_at: number;
  }>(
    "SELECT id, title, body, category, created_at, updated_at FROM journal_entries ORDER BY updated_at DESC, id DESC LIMIT ? OFFSET ?",
    JOURNAL_PAGE_SIZE,
    safeOffset,
  );
  return rows.map(mapEntry);
}

export async function createJournalEntry(draft: JournalEntryDraft): Promise<number> {
  const database = await openJournalDatabase();
  const now = Date.now();
  const result = await database.runAsync(
    "INSERT INTO journal_entries (title, body, category, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    draft.title.trim().slice(0, JOURNAL_TITLE_LIMIT),
    draft.body.trim().slice(0, JOURNAL_BODY_LIMIT),
    draft.category,
    now,
    now,
  );
  return result.lastInsertRowId;
}

export async function updateJournalEntry(id: number, draft: JournalEntryDraft): Promise<boolean> {
  const database = await openJournalDatabase();
  const result = await database.runAsync(
    "UPDATE journal_entries SET title = ?, body = ?, category = ?, updated_at = ? WHERE id = ?",
    draft.title.trim().slice(0, JOURNAL_TITLE_LIMIT),
    draft.body.trim().slice(0, JOURNAL_BODY_LIMIT),
    draft.category,
    Date.now(),
    id,
  );
  return result.changes > 0;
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
        formatDate: (timestamp) => new Date(timestamp).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }),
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
