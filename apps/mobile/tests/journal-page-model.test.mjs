import assert from "node:assert/strict";
import test from "node:test";
import {
  buildJournalPageQuery,
  JOURNAL_PAGE_SIZE,
  loadNextJournalPage,
  nextJournalCursor,
  selectEntriesAfterCursor,
} from "../src/lib/journal-page-model.mjs";

function entry(id, updatedAt) {
  return { id, updatedAt };
}

test("initial journal query uses the deterministic descending order and one bound page size", () => {
  assert.deepEqual(buildJournalPageQuery(), {
    sql: "SELECT id, title, body, category, created_at, updated_at FROM journal_entries ORDER BY updated_at DESC, id DESC LIMIT ?",
    params: [JOURNAL_PAGE_SIZE],
  });
});

test("cursor query seeks lexicographically by timestamp then ID with bound parameters", () => {
  assert.deepEqual(buildJournalPageQuery({ updatedAt: 500, id: 12 }, 20), {
    sql: "SELECT id, title, body, category, created_at, updated_at FROM journal_entries WHERE (updated_at < ? OR (updated_at = ? AND id < ?)) ORDER BY updated_at DESC, id DESC LIMIT ?",
    params: [500, 500, 12, 20],
  });
});

test("cursor and page size reject unsafe values", () => {
  assert.throws(() => buildJournalPageQuery(null, 0), /positive safe integer/);
  assert.throws(() => buildJournalPageQuery({ updatedAt: -1, id: 1 }), /updatedAt/);
  assert.throws(() => buildJournalPageQuery({ updatedAt: 1.5, id: 1 }), /updatedAt/);
  assert.throws(() => buildJournalPageQuery({ updatedAt: 1, id: 0 }), /positive safe integer/);
});

test("inserts and deletes before a page boundary do not duplicate or skip older rows", () => {
  const original = [entry(9, 90), entry(8, 80), entry(7, 70), entry(6, 60), entry(5, 50)];
  const first = selectEntriesAfterCursor(original, null, 2);
  const cursor = nextJournalCursor(first);
  assert.deepEqual(first, [entry(9, 90), entry(8, 80)]);

  const afterInsert = [entry(10, 100), ...original];
  assert.deepEqual(selectEntriesAfterCursor(afterInsert, cursor, 2), [entry(7, 70), entry(6, 60)]);

  const afterDelete = original.filter((item) => item.id !== 9);
  assert.deepEqual(selectEntriesAfterCursor(afterDelete, cursor, 3), [entry(7, 70), entry(6, 60), entry(5, 50)]);
});

test("equal timestamps use descending ID as a stable cursor tie-break", () => {
  const rows = [entry(9, 100), entry(8, 100), entry(7, 100), entry(6, 99)];
  const first = selectEntriesAfterCursor(rows, null, 2);
  assert.deepEqual(first, [entry(9, 100), entry(8, 100)]);
  assert.deepEqual(selectEntriesAfterCursor(rows, nextJournalCursor(first), 2), [entry(7, 100), entry(6, 99)]);
});

test("a failed page read rejects before the existing list can be mutated", async () => {
  const existing = [entry(9, 90), entry(8, 80)];
  const cursor = nextJournalCursor(existing);
  const originalSnapshot = structuredClone(existing);
  const readPage = async () => { throw new Error("simulated SQLite read failure"); };
  await assert.rejects(loadNextJournalPage(existing, cursor, readPage, 2), /simulated SQLite read failure/);
  assert.deepEqual(existing, originalSnapshot);
});
