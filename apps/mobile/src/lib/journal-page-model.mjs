export const JOURNAL_PAGE_SIZE = 50;

const INITIAL_PAGE_SQL =
  "SELECT id, title, body, category, created_at, updated_at FROM journal_entries ORDER BY updated_at DESC, id DESC LIMIT ?";
const CURSOR_PAGE_SQL =
  "SELECT id, title, body, category, created_at, updated_at FROM journal_entries WHERE (updated_at < ? OR (updated_at = ? AND id < ?)) ORDER BY updated_at DESC, id DESC LIMIT ?";

function assertPageSize(pageSize) {
  if (!Number.isSafeInteger(pageSize) || pageSize < 1) {
    throw new RangeError("Journal page size must be a positive safe integer.");
  }
}

export function buildJournalPageQuery(cursor, pageSize = JOURNAL_PAGE_SIZE) {
  assertPageSize(pageSize);
  if (cursor === null || cursor === undefined) {
    return { sql: INITIAL_PAGE_SQL, params: [pageSize] };
  }
  if (!Number.isSafeInteger(cursor.updatedAt) || cursor.updatedAt < 0) {
    throw new RangeError("Journal cursor updatedAt must be a non-negative safe integer.");
  }
  if (!Number.isSafeInteger(cursor.id) || cursor.id < 1) {
    throw new RangeError("Journal cursor id must be a positive safe integer.");
  }
  return {
    sql: CURSOR_PAGE_SQL,
    params: [cursor.updatedAt, cursor.updatedAt, cursor.id, pageSize],
  };
}

export function nextJournalCursor(entries) {
  const last = entries.at(-1);
  return last ? { updatedAt: last.updatedAt, id: last.id } : null;
}

export async function loadNextJournalPage(currentEntries, cursor, readPage, pageSize = JOURNAL_PAGE_SIZE) {
  if (!cursor) return { entries: currentEntries, hasMore: false };
  const page = await readPage(cursor);
  return {
    entries: [...currentEntries, ...page],
    hasMore: page.length === pageSize,
  };
}

// Mirrors the SQLite ordering/predicate for deterministic mutation tests. The
// app itself uses the parameterized SQL returned by buildJournalPageQuery.
export function selectEntriesAfterCursor(entries, cursor, pageSize = JOURNAL_PAGE_SIZE) {
  assertPageSize(pageSize);
  if (!cursor) return [...entries]
    .sort((left, right) => right.updatedAt - left.updatedAt || right.id - left.id)
    .slice(0, pageSize);
  return [...entries]
    .filter((entry) => entry.updatedAt < cursor.updatedAt ||
      (entry.updatedAt === cursor.updatedAt && entry.id < cursor.id))
    .sort((left, right) => right.updatedAt - left.updatedAt || right.id - left.id)
    .slice(0, pageSize);
}
