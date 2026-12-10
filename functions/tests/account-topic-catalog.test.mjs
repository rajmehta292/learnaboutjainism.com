import assert from "node:assert/strict";
import test from "node:test";
import { onRequestGet as dashboardGet } from "../api/account/dashboard.js";
import { onRequestPost as topicPost } from "../api/account/topic/[topic_id].js";
import {
  onRequestGet as progressGet,
  onRequestPost as progressPost,
  onRequestPut as progressPut,
} from "../api/account/progress/[topic_id].js";
import {
  onRequestGet as notesGet,
  onRequestPut as notesPut,
} from "../api/account/notes/[topic_id].js";
import {
  onRequestDelete as readingListDelete,
  onRequestGet as readingListGet,
  onRequestPost as readingListPost,
} from "../api/account/reading-list/[topic_id].js";
import { CATALOG_TOPIC_COUNT, isCatalogTopicId } from "../_shared/topic-catalog.mjs";

const ORIGIN = "https://learnaboutjainism.test";
const KNOWN_TOPIC_ID = "D01.T001";
const UNKNOWN_BUT_WELL_FORMED_TOPIC_ID = "D99.T999";

function requestFor(method, path, body) {
  const headers = new Headers();
  if (method !== "GET") headers.set("origin", ORIGIN);
  if (body !== undefined) headers.set("content-type", "application/json");
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function authenticatedMutationDb() {
  const mutations = [];
  const db = {
    prepare(sql) {
      return {
        bind: (...values) => ({
          first: async () => sql.startsWith("SELECT u.id, u.email, u.name")
            ? { id: "reader-1", email: "reader@example.test", name: "Reader", createdAt: "2026-12-03T00:00:00.000Z" }
            : null,
          run: async () => {
            mutations.push({ sql, values });
            return { success: true };
          },
        }),
      };
    },
  };
  return { db, mutations };
}

function authenticatedContext(db, method, route, body) {
  const request = requestFor(method, route, body);
  request.headers.set("cookie", "__Host-laj_session=test-session");
  return { request, params: { topic_id: KNOWN_TOPIC_ID }, env: { LIBRARY_DB: db } };
}

test("the account validator uses the canonical topic IDs instead of only checking their shape", () => {
  assert.ok(CATALOG_TOPIC_COUNT > 0);
  assert.equal(isCatalogTopicId(KNOWN_TOPIC_ID), true);
  assert.equal(isCatalogTopicId(UNKNOWN_BUT_WELL_FORMED_TOPIC_ID), false);
  assert.equal(isCatalogTopicId(`${KNOWN_TOPIC_ID} `), false);
  assert.equal(isCatalogTopicId({ topicId: KNOWN_TOPIC_ID }), false);
});

const invalidTopicOperations = [
  ["combined topic access", topicPost, "POST", { action: "opened" }],
  ["progress read", progressGet, "GET"],
  ["progress opened update", progressPost, "POST", { action: "opened" }],
  ["progress completion update", progressPut, "PUT", { completed: true }],
  ["note read", notesGet, "GET"],
  ["note update", notesPut, "PUT", { body: "A note" }],
  ["saved topic read", readingListGet, "GET"],
  ["saved topic create", readingListPost, "POST"],
  ["saved topic delete", readingListDelete, "DELETE"],
];

for (const [label, handler, method, body] of invalidTopicOperations) {
  test(`${label} rejects a well-formed topic ID outside the catalog before database access`, async () => {
    let databaseCalls = 0;
    const context = {
      params: { topic_id: UNKNOWN_BUT_WELL_FORMED_TOPIC_ID },
      request: requestFor(method, `/api/account/topic/${UNKNOWN_BUT_WELL_FORMED_TOPIC_ID}`, body),
      env: {
        LIBRARY_DB: {
          prepare() {
            databaseCalls += 1;
            throw new Error("Unknown topic IDs must be rejected before database access.");
          },
        },
      },
    };

    const response = await handler(context);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: "This topic could not be found." });
    assert.equal(databaseCalls, 0);
  });
}

test("canonical topic IDs continue to support account progress, notes, and saved-topic writes", async () => {
  const { db, mutations } = authenticatedMutationDb();
  const operations = [
    [progressPut, "PUT", "/api/account/progress/D01.T001", { completed: true }],
    [notesPut, "PUT", "/api/account/notes/D01.T001", { body: "A private reflection." }],
    [readingListPost, "POST", "/api/account/reading-list/D01.T001"],
  ];

  for (const [handler, method, route, body] of operations) {
    const response = await handler(authenticatedContext(db, method, route, body));
    assert.equal(response.status, 200);
  }

  assert.equal(mutations.length, 3);
  assert.ok(mutations.every(({ values }) => values.includes("reader-1") && values.includes(KNOWN_TOPIC_ID)));
});

test("the account dashboard omits rows for topic IDs no longer in the canonical catalog", async () => {
  const user = { id: "reader-1", email: "reader@example.test", name: "Reader", createdAt: "2026-12-03T00:00:00.000Z" };
  const rowsByQuery = new Map([
    ["reader_progress", [
      { topicId: KNOWN_TOPIC_ID, completed: 1, lastAccessed: "2026-12-03T00:00:00.000Z" },
      { topicId: UNKNOWN_BUT_WELL_FORMED_TOPIC_ID, completed: 1, lastAccessed: "2026-12-03T00:00:00.000Z" },
    ]],
    ["reader_saved_topics", [
      { topicId: KNOWN_TOPIC_ID, savedAt: "2026-12-03T00:00:00.000Z" },
      { topicId: UNKNOWN_BUT_WELL_FORMED_TOPIC_ID, savedAt: "2026-12-03T00:00:00.000Z" },
    ]],
    ["reader_notes", [
      { topicId: KNOWN_TOPIC_ID, excerpt: "A current note", updatedAt: "2026-12-03T00:00:00.000Z" },
      { topicId: UNKNOWN_BUT_WELL_FORMED_TOPIC_ID, excerpt: "An orphaned note", updatedAt: "2026-12-03T00:00:00.000Z" },
    ]],
  ]);
  const db = {
    prepare(sql) {
      return {
        bind(...values) {
          return {
            sql,
            values,
            first: async () => user,
          };
        },
      };
    },
    async batch(statements) {
      return statements.map((statement) => {
        const table = [...rowsByQuery.keys()].find((name) => statement.sql.includes(name));
        const rows = rowsByQuery.get(table) ?? [];
        const canonicalRows = rows.filter((row) => isCatalogTopicId(row.topicId));
        if (statement.sql.includes("COUNT(*)")) {
          const countRows = statement.sql.includes("completed = 1")
            ? canonicalRows.filter((row) => row.completed === 1)
            : canonicalRows;
          return { results: [{ total: countRows.length }] };
        }
        const pageRows = statement.sql.includes("completed = 1")
          ? rows.filter((row) => row.completed === 1)
          : rows;
        return { results: pageRows };
      });
    },
  };
  const request = new Request(`${ORIGIN}/api/account/dashboard`, {
    headers: { cookie: "__Host-laj_session=test-session" },
  });

  const response = await dashboardGet({ request, env: { LIBRARY_DB: db } });
  assert.equal(response.status, 200);
  const dashboard = await response.json();
  for (const section of ["progress", "saved", "notes"]) {
    assert.deepEqual(dashboard[section].map((row) => row.topicId), [KNOWN_TOPIC_ID]);
  }
});
