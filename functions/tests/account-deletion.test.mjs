import assert from "node:assert/strict";
import test from "node:test";
import { onRequestDelete } from "../api/account/index.js";

const ORIGIN = "https://preview.learnaboutjainism.pages.dev";
const SESSION = "deletion-test-session";
const READER = { id: "reader-test", email: "reader@example.test", name: "Test Reader", createdAt: "2026-01-01T00:00:00.000Z" };
const TABLES = ["sessions", "progress", "saved", "notes", "preferences", "users"];

function createState() {
  return Object.fromEntries(TABLES.map((table) => [table, new Set(["reader-test", "another-reader"])]));
}

function cloneState(state) {
  return Object.fromEntries(TABLES.map((table) => [table, new Set(state[table])]));
}

class AccountDatabase {
  constructor({ failAt = -1, signedIn = true } = {}) {
    this.state = createState();
    this.failAt = failAt;
    this.signedIn = signedIn;
    this.batchCalls = 0;
  }

  prepare(sql) {
    return {
      bind: (...values) => ({
        sql,
        values,
        first: async () => {
          if (sql.startsWith("SELECT u.id, u.email, u.name")) return this.signedIn ? READER : null;
          throw new Error(`Unexpected first() query: ${sql}`);
        },
      }),
    };
  }

  async batch(statements) {
    this.batchCalls += 1;
    const next = cloneState(this.state);

    for (const [index, statement] of statements.entries()) {
      if (index === this.failAt) throw new Error("Synthetic D1 statement failure");
      const table = /DELETE FROM reader_(sessions|progress|saved_topics|notes|preferences|users)/.exec(statement.sql)?.[1];
      assert.ok(table, `Unexpected batch statement: ${statement.sql}`);
      assert.equal(statement.values[0], "reader-test");
      next[table === "saved_topics" ? "saved" : table].delete("reader-test");
    }

    this.state = next;
    return statements.map(() => ({ success: true, meta: { changes: 1 } }));
  }
}

function contextFor(db, { origin = ORIGIN } = {}) {
  const headers = new Headers({ cookie: `__Host-laj_session=${SESSION}` });
  if (origin) headers.set("origin", origin);
  return {
    request: new Request(`${ORIGIN}/api/account`, { method: "DELETE", headers }),
    env: { LIBRARY_DB: db },
  };
}

test("account deletion removes the signed-in reader's data in one batch", async () => {
  const db = new AccountDatabase();
  const response = await onRequestDelete(contextFor(db));

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(db.batchCalls, 1);
  for (const table of TABLES) {
    assert.equal(db.state[table].has("reader-test"), false, `${table} should be deleted`);
    assert.equal(db.state[table].has("another-reader"), true, `${table} for another reader must remain`);
  }
  assert.match(response.headers.get("set-cookie") ?? "", /__Host-laj_session=.*Max-Age=0/);
});

test("a failed account deletion batch leaves all data intact and keeps the session cookie", async () => {
  const db = new AccountDatabase({ failAt: 3 });
  const before = cloneState(db.state);
  const response = await onRequestDelete(contextFor(db));

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "Your account could not be deleted right now. Please try again." });
  assert.deepEqual(db.state, before);
  assert.equal(db.batchCalls, 1);
  assert.equal(response.headers.has("set-cookie"), false);
});

test("cross-origin account deletion is rejected before authentication or database writes", async () => {
  const db = new AccountDatabase();
  const response = await onRequestDelete(contextFor(db, { origin: "https://other.example" }));

  assert.equal(response.status, 403);
  assert.equal(db.batchCalls, 0);
});

test("unsigned account deletion does not run the delete batch", async () => {
  const db = new AccountDatabase({ signedIn: false });
  const response = await onRequestDelete(contextFor(db));

  assert.equal(response.status, 401);
  assert.equal(db.batchCalls, 0);
  assert.equal(db.state.users.has("reader-test"), true);
});
