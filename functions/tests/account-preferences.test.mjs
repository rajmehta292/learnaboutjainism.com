import assert from "node:assert/strict";
import test from "node:test";
import { onRequestDelete, onRequestGet, onRequestPut } from "../api/account/preferences.js";
import { hashSessionToken } from "../_shared/reader-auth.js";

const ORIGIN = "https://preview.learnaboutjainism.pages.dev";
const SESSION = "test-session-only";
const READER = { id: "reader-test", email: "reader@example.test", name: "Test Reader", createdAt: "2026-01-01T00:00:00.000Z" };

class ReaderPreferencesDatabase {
  constructor(initialPathIds = null, { failRead = false, failWrite = false, sessions = null, preferencesByUser = null } = {}) {
    this.pathIdsJson = initialPathIds === null ? null : JSON.stringify(initialPathIds);
    this.writes = 0;
    this.failRead = failRead;
    this.failWrite = failWrite;
    this.sessions = sessions;
    this.preferencesByUser = preferencesByUser;
  }

  prepare(sql) {
    return {
      bind: (...values) => ({
        first: async () => {
          if (sql.startsWith("SELECT u.id, u.email, u.name")) {
            return this.sessions ? this.sessions.get(values[0]) ?? null : READER;
          }
          if (sql.startsWith("SELECT path_ids_json AS pathIds")) {
            if (this.failRead) throw new Error("Synthetic preference read failure");
            if (this.preferencesByUser) {
              const pathIds = this.preferencesByUser.get(values[0]);
              return pathIds === undefined ? null : { pathIds };
            }
            return this.pathIdsJson === null ? null : { pathIds: this.pathIdsJson };
          }
          throw new Error(`Unexpected first() query: ${sql}`);
        },
        run: async () => {
          if (this.failWrite) throw new Error("Synthetic preference write failure");
          this.writes += 1;
          if (sql.startsWith("INSERT INTO reader_preferences")) {
            if (this.preferencesByUser) this.preferencesByUser.set(values[0], values[1]);
            else this.pathIdsJson = values[1];
          } else if (sql.startsWith("DELETE FROM reader_preferences")) {
            if (this.preferencesByUser) this.preferencesByUser.delete(values[0]);
            else this.pathIdsJson = null;
          }
          else throw new Error(`Unexpected run() query: ${sql}`);
          return { success: true };
        },
      }),
    };
  }
}

function contextFor(db, { method = "GET", body, session = SESSION, includeOrigin = method !== "GET", contentType = "application/json" } = {}) {
  const headers = new Headers({ cookie: `__Host-laj_session=${session}` });
  if (includeOrigin) headers.set("origin", ORIGIN);
  if (body !== undefined) headers.set("content-type", contentType);
  const request = new Request(`${ORIGIN}/api/account/preferences`, {
    method,
    headers,
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return { request, env: { LIBRARY_DB: db } };
}

test("signed-in readers get an empty list before saving choices", async () => {
  const response = await onRequestGet(contextFor(new ReaderPreferencesDatabase()));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { pathIds: [] });
});

test("readers can save at most three allowlisted paths and receive the saved list", async () => {
  const db = new ReaderPreferencesDatabase();
  const context = contextFor(db, {
    method: "PUT",
    body: { pathIds: ["soul-and-karma", "first-questions", "texts-teachers-and-community"] },
  });
  const response = await onRequestPut(context);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { pathIds: ["soul-and-karma", "first-questions", "texts-teachers-and-community"] });
  assert.deepEqual(JSON.parse(db.pathIdsJson), ["soul-and-karma", "first-questions", "texts-teachers-and-community"]);
  assert.equal(db.writes, 1);
});

test("invalid or over-limit choices are rejected without writing", async () => {
  const db = new ReaderPreferencesDatabase();
  for (const pathIds of [
    ["first-questions", "soul-and-karma", "cosmos-and-time", "stories-and-history"],
    ["unknown-path"],
    ["first-questions", 17],
    "first-questions",
  ]) {
    const response = await onRequestPut(contextFor(db, { method: "PUT", body: { pathIds } }));
    assert.equal(response.status, 400);
  }
  assert.equal(db.writes, 0);
});

test("duplicate valid choices are saved once", async () => {
  const db = new ReaderPreferencesDatabase();
  const response = await onRequestPut(contextFor(db, {
    method: "PUT",
    body: { pathIds: ["first-questions", "first-questions"] },
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { pathIds: ["first-questions"] });
});

test("legacy path preference IDs are returned and saved as the canonical reading path ID", async () => {
  const db = new ReaderPreferencesDatabase(["texts-and-communities"]);
  const readResponse = await onRequestGet(contextFor(db));
  assert.equal(readResponse.status, 200);
  assert.deepEqual(await readResponse.json(), { pathIds: ["texts-teachers-and-community"] });

  const writeResponse = await onRequestPut(contextFor(db, {
    method: "PUT",
    body: { pathIds: ["texts-and-communities"] },
  }));
  assert.equal(writeResponse.status, 200);
  assert.deepEqual(await writeResponse.json(), { pathIds: ["texts-teachers-and-community"] });
  assert.deepEqual(JSON.parse(db.pathIdsJson), ["texts-teachers-and-community"]);
});

test("a saved list is scoped to the signed-in account, not a body-supplied user ID", async () => {
  const tokenOne = "session-for-reader-one";
  const tokenTwo = "session-for-reader-two";
  const readerOne = { ...READER, id: "reader-one" };
  const readerTwo = { ...READER, id: "reader-two" };
  const sessions = new Map([
    [await hashSessionToken(tokenOne), readerOne],
    [await hashSessionToken(tokenTwo), readerTwo],
  ]);
  const preferences = new Map([
    [readerOne.id, JSON.stringify(["first-questions"])],
    [readerTwo.id, JSON.stringify(["soul-and-karma"])],
  ]);
  const db = new ReaderPreferencesDatabase(null, { sessions, preferencesByUser: preferences });

  const readOne = await onRequestGet(contextFor(db, { session: tokenOne }));
  const readTwo = await onRequestGet(contextFor(db, { session: tokenTwo }));
  assert.deepEqual(await readOne.json(), { pathIds: ["first-questions"] });
  assert.deepEqual(await readTwo.json(), { pathIds: ["soul-and-karma"] });

  const writeOne = await onRequestPut(contextFor(db, {
    method: "PUT",
    session: tokenOne,
    body: { pathIds: ["cosmos-and-time"], userId: readerTwo.id },
  }));
  assert.equal(writeOne.status, 200);
  assert.deepEqual(JSON.parse(preferences.get(readerOne.id)), ["cosmos-and-time"]);
  assert.deepEqual(JSON.parse(preferences.get(readerTwo.id)), ["soul-and-karma"]);
});

test("same-origin protection blocks cross-site preference changes", async () => {
  const db = new ReaderPreferencesDatabase();
  const response = await onRequestPut(contextFor(db, { method: "PUT", includeOrigin: false, body: { pathIds: ["first-questions"] } }));
  assert.equal(response.status, 403);
  assert.equal(db.writes, 0);
});

test("readers can clear choices and receive an empty list", async () => {
  const db = new ReaderPreferencesDatabase(["first-questions"]);
  const response = await onRequestDelete(contextFor(db, { method: "DELETE" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { pathIds: [] });
  assert.equal(db.pathIdsJson, null);
  assert.equal(db.writes, 1);
});

test("non-JSON writes are rejected", async () => {
  const db = new ReaderPreferencesDatabase();
  const response = await onRequestPut(contextFor(db, {
    method: "PUT",
    body: "pathIds=first-questions",
    contentType: "application/x-www-form-urlencoded",
  }));
  assert.equal(response.status, 415);
  assert.equal(db.writes, 0);
});

test("oversized write bodies are rejected before a database write", async () => {
  const db = new ReaderPreferencesDatabase();
  const response = await onRequestPut(contextFor(db, {
    method: "PUT",
    body: JSON.stringify({ pathIds: [], extra: "x".repeat(4_100) }),
  }));
  assert.equal(response.status, 400);
  assert.equal(db.writes, 0);
});

test("malformed JSON is rejected before a database write", async () => {
  const db = new ReaderPreferencesDatabase();
  const response = await onRequestPut(contextFor(db, { method: "PUT", body: "{" }));
  assert.equal(response.status, 400);
  assert.equal(db.writes, 0);
});

test("preference read failures return a private service error", async () => {
  const response = await onRequestGet(contextFor(new ReaderPreferencesDatabase(null, { failRead: true })));
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  assert.deepEqual(await response.json(), { error: "Your reading choices could not be loaded right now." });
});

test("corrupt stored JSON is treated as no saved choices", async () => {
  const db = new ReaderPreferencesDatabase();
  db.pathIdsJson = "{";
  const response = await onRequestGet(contextFor(db));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { pathIds: [] });
});

test("preference write failures do not report a saved choice", async () => {
  const db = new ReaderPreferencesDatabase(null, { failWrite: true });
  const response = await onRequestPut(contextFor(db, { method: "PUT", body: { pathIds: ["first-questions"] } }));
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "Your reading choices could not be saved right now." });
});

test("unsigned readers cannot access saved preferences", async () => {
  const context = contextFor(new ReaderPreferencesDatabase());
  context.request = new Request(`${ORIGIN}/api/account/preferences`);
  const response = await onRequestGet(context);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Sign in with Google to use your reading account." });
});
