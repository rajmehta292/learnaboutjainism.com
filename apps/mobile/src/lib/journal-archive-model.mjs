import { JOURNAL_PAGE_SIZE } from "./journal-page-model.mjs";

const JOURNAL_CATEGORIES = new Set(["reflection", "samayika", "study", "other"]);

function assertMonth(month) {
  if (!month || !Number.isSafeInteger(month.year) || month.year < 1 || month.year > 9999) {
    throw new RangeError("Journal month year must be an integer between 1 and 9999.");
  }
  if (!Number.isSafeInteger(month.month) || month.month < 1 || month.month > 12) {
    throw new RangeError("Journal month must be an integer between 1 and 12.");
  }
}

function assertCursor(cursor) {
  if (!Number.isSafeInteger(cursor.createdAt) || cursor.createdAt < 0) {
    throw new RangeError("Journal cursor createdAt must be a non-negative safe integer.");
  }
  if (!Number.isSafeInteger(cursor.id) || cursor.id < 1) {
    throw new RangeError("Journal cursor id must be a positive safe integer.");
  }
}

function escapeLikeValue(value) {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

export function groupJournalMonths(rows) {
  const years = new Map();

  for (const row of rows) {
    const year = Number(row.year);
    const month = Number(row.month);
    const count = Number(row.count);
    if (!Number.isSafeInteger(year) || year < 1 || year > 9999) continue;
    if (!Number.isSafeInteger(month) || month < 1 || month > 12) continue;
    if (!Number.isSafeInteger(count) || count < 0) continue;

    const existing = years.get(year) ?? { year, count: 0, months: [] };
    existing.count += count;
    existing.months.push({ year, month, count });
    years.set(year, existing);
  }

  return [...years.values()]
    .map((year) => ({
      ...year,
      months: year.months.sort((left, right) => right.month - left.month),
    }))
    .sort((left, right) => right.year - left.year);
}

export function journalMonthLabel(year, month, locale) {
  assertMonth({ year, month });
  return new Date(Date.UTC(year, month - 1, 15)).toLocaleDateString(locale, {
    month: "long",
    timeZone: "UTC",
  });
}

/** @typedef {{ year: number; month: number }} JournalMonthKey */
/** @typedef {{ month?: JournalMonthKey | null; category?: "reflection" | "samayika" | "study" | "other" | null; search?: string; cursor?: { createdAt: number; id: number } | null; pageSize?: number }} JournalArchiveQueryOptions */

/** @param {JournalArchiveQueryOptions} [options] */
export function buildJournalArchiveQuery(options = {}) {
  const {
    month = null,
    category = null,
    search = "",
    cursor = null,
    pageSize = JOURNAL_PAGE_SIZE,
  } = options;
  if (!Number.isSafeInteger(pageSize) || pageSize < 1) {
    throw new RangeError("Journal page size must be a positive safe integer.");
  }

  const conditions = [];
  const params = [];

  if (month) {
    assertMonth(month);
    const start = `${String(month.year).padStart(4, "0")}-${String(month.month).padStart(2, "0")}-01`;
    const nextYear = month.month === 12 ? month.year + 1 : month.year;
    const nextMonthNumber = month.month === 12 ? 1 : month.month + 1;
    const end = `${String(nextYear).padStart(4, "0")}-${String(nextMonthNumber).padStart(2, "0")}-01`;
    conditions.push("created_local_date >= ? AND created_local_date < ?");
    params.push(start, end);
  }

  if (category !== null) {
    if (!JOURNAL_CATEGORIES.has(category)) {
      throw new RangeError("Journal category is not supported.");
    }
    conditions.push("category = ?");
    params.push(category);
  }

  const cleanSearch = typeof search === "string" ? search.trim() : "";
  if (cleanSearch) {
    const pattern = `%${escapeLikeValue(cleanSearch)}%`;
    conditions.push("(title COLLATE NOCASE LIKE ? ESCAPE '\\' OR body COLLATE NOCASE LIKE ? ESCAPE '\\')");
    params.push(pattern, pattern);
  }

  if (cursor !== null) {
    assertCursor(cursor);
    conditions.push("(created_at < ? OR (created_at = ? AND id < ?))");
    params.push(cursor.createdAt, cursor.createdAt, cursor.id);
  }

  const where = conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
  return {
    sql: `SELECT id, title, substr(body, 1, 320) AS excerpt, category, created_at, updated_at, created_local_date FROM journal_entries${where} ORDER BY created_at DESC, id DESC LIMIT ?`,
    params: [...params, pageSize],
  };
}

export function nextJournalArchiveCursor(entries) {
  const last = entries.at(-1);
  return last ? { createdAt: last.createdAt, id: last.id } : null;
}
