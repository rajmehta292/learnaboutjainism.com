import assert from "node:assert/strict";
import test from "node:test";
import { onRequestGet as dashboardGet } from "../api/account/dashboard.js";
import { CATALOG_TOPIC_IDS, isCatalogTopicId } from "../_shared/topic-catalog.mjs";

const ORIGIN = "https://learnaboutjainism.test";
const USER = {
  id: "reader-1",
  email: "reader@example.test",
  name: "Reader",
  createdAt: "2026-12-03T00:00:00.000Z",
  role: "reader",
};
const CATALOG_JSON = JSON.stringify(CATALOG_TOPIC_IDS);

function requestFor(path) {
  return new Request(`${ORIGIN}${path}`, {
    headers: { cookie: "__Host-laj_session=test-session" },
  });
}

function recentRows(topicIds, timestampKey, makeRow, offsetMinutes = 0) {
  return topicIds.map((topicId, index) => ({
    ...makeRow(topicId, index),
    [timestampKey]: new Date(Date.UTC(2026, 11, 3, 12, index + offsetMinutes)).toISOString(),
  })).sort((left, right) => {
    const byDate = right[timestampKey].localeCompare(left[timestampKey]);
    return byDate || right.topicId.localeCompare(left.topicId);
  });
}

function dashboardDb(rows) {
  const calls = [];
  const db = {
    prepare(sql) {
      return {
        sql,
        bind(...values) {
          const statement = { sql, values };
          calls.push(statement);
          return {
            ...statement,
            first: async () => USER,
            all: async () => ({ results: rows.page ?? [] }),
          };
        },
      };
    },
    async batch(statements) {
      const validIds = new Set(JSON.parse(statements[0].values[1]));
      return statements.map((statement) => {
        const table = statement.sql.match(/FROM (reader_[a-z_]+)/)?.[1];
        const sectionRows = rows[table] ?? [];
        const validRows = sectionRows.filter((row) => validIds.has(row.topicId));
        const filteredRows = statement.sql.includes("completed = 1")
          ? validRows.filter((row) => row.completed === 1)
          : validRows;
        if (statement.sql.includes("COUNT(*)")) return { results: [{ total: filteredRows.length }] };
        return { results: filteredRows.slice(0, statement.values.at(-1)) };
      });
    },
  };
  return { db, calls };
}

test("initial account dashboard uses exact catalog counts and 12-item index-aligned pages", async () => {
  const ids = CATALOG_TOPIC_IDS.slice(0, 13);
  const knownProgress = recentRows(ids, "lastAccessed", (topicId, index) => ({ topicId, completed: index % 2 ? 1 : 0 }));
  const orphan = {
    topicId: "D99.T999",
    completed: 1,
    lastAccessed: "2026-12-03T23:59:00.000Z",
  };
  const { db, calls } = dashboardDb({
    reader_progress: [orphan, ...knownProgress],
    reader_saved_topics: recentRows(ids, "savedAt", (topicId) => ({ topicId })),
    reader_notes: recentRows(ids, "updatedAt", (topicId) => ({ topicId, excerpt: `Note for ${topicId}` })),
  });

  const response = await dashboardGet({ request: requestFor("/api/account/dashboard"), env: { LIBRARY_DB: db } });
  assert.equal(response.status, 200);
  const value = await response.json();

  assert.equal(value.counts.progress, 13);
  assert.equal(value.counts.completed, knownProgress.filter((row) => row.completed === 1).length);
  assert.equal(value.counts.saved, 13);
  assert.equal(value.counts.notes, 13);
  assert.equal(value.progress.length, 12);
  assert.equal(value.completed.length, Math.min(value.counts.completed, 12));
  assert.equal(value.saved.length, 12);
  assert.equal(value.notes.length, 12);
  assert.equal(value.pages.progress.hasMore, true);
  assert.deepEqual(value.pages.progress.nextCursor, {
    sortValue: value.progress.at(-1).lastAccessed,
    topicId: value.progress.at(-1).topicId,
  });
  assert.equal(value.pages.saved.hasMore, true);
  assert.equal(value.pages.notes.hasMore, true);
  assert.ok(value.progress.every((row) => isCatalogTopicId(row.topicId)));

  assert.equal(calls.length, 9); // One session lookup plus a single eight-statement D1 batch.
  const dashboardStatements = calls.slice(1);
  assert.equal(dashboardStatements.length, 8);
  for (const statement of dashboardStatements) {
    assert.equal(statement.values[0], USER.id);
    assert.equal(statement.values[1], CATALOG_JSON);
    assert.match(statement.sql, /json_each\(\?\)/);
  }
  for (const statement of dashboardStatements.slice(4)) {
    assert.match(statement.sql, /ORDER BY (last_accessed|saved_at|updated_at) DESC, topic_id DESC/);
    assert.match(statement.sql, /LIMIT \?/);
    assert.equal(statement.values.at(-1), 13);
  }
});

test("section pagination uses a validated keyset cursor and remains account-scoped", async () => {
  const ids = CATALOG_TOPIC_IDS.slice(0, 13);
  const items = recentRows(ids, "lastAccessed", (topicId) => ({ topicId, completed: 0 }), 20);
  const cursor = { sortValue: "2026-12-03T12:05:00.000Z", topicId: CATALOG_TOPIC_IDS[20] };
  const { db, calls } = dashboardDb({ page: items });
  const path = `/api/account/dashboard?${new URLSearchParams({ section: "progress", cursor: JSON.stringify(cursor) })}`;

  const response = await dashboardGet({ request: requestFor(path), env: { LIBRARY_DB: db } });
  assert.equal(response.status, 200);
  const value = await response.json();

  assert.equal(value.section, "progress");
  assert.equal(value.items.length, 12);
  assert.equal(value.hasMore, true);
  assert.deepEqual(value.nextCursor, {
    sortValue: value.items.at(-1).lastAccessed,
    topicId: value.items.at(-1).topicId,
  });
  assert.equal(calls.length, 2); // Session lookup and one bounded page query.
  const statement = calls[1];
  assert.match(statement.sql, /last_accessed < \? OR \(last_accessed = \? AND topic_id < \?\)/);
  assert.match(statement.sql, /ORDER BY last_accessed DESC, topic_id DESC LIMIT \?/);
  assert.deepEqual(statement.values, [USER.id, CATALOG_JSON, cursor.sortValue, cursor.sortValue, cursor.topicId, 13]);
});

test("invalid section or cursor is rejected without reading an account page", async () => {
  for (const path of [
    "/api/account/dashboard?section=unknown&cursor=%7B%7D",
    "/api/account/dashboard?section=progress&cursor=not-json",
    "/api/account/dashboard?section=progress&cursor=%7B%22sortValue%22%3A%22now%22%2C%22topicId%22%3A%22D99.T999%22%7D",
  ]) {
    let pageRead = false;
    const { db } = dashboardDb({ page: [] });
    const originalPrepare = db.prepare.bind(db);
    db.prepare = (sql) => {
      const prepared = originalPrepare(sql);
      const originalBind = prepared.bind;
      prepared.bind = (...values) => {
        const statement = originalBind(...values);
        if (!sql.includes("SELECT u.id, u.email, u.name")) {
          pageRead = true;
          statement.all = async () => ({ results: [] });
        }
        return statement;
      };
      return prepared;
    };
    const response = await dashboardGet({ request: requestFor(path), env: { LIBRARY_DB: db } });
    assert.equal(response.status, 400);
    assert.equal(pageRead, false);
  }
});
