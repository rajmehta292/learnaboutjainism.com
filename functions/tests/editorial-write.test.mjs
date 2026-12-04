import assert from "node:assert/strict";
import test from "node:test";
import { writeTask } from "../_shared/admin.js";

const TOPIC_ID = "D01.T001";
const ACTOR = "librarian@example.test";
const EVENT = { action: "draft_saved", note: "Careful revision", contentSnapshot: "{\"title\":\"Revised\"}" };
const UPDATES = { status: "in_review", assignee: ACTOR, notes: "Check source", draftContent: "{\"title\":\"Revised\"}" };

function clone(value) {
  return value === null ? null : structuredClone(value);
}

class PreparedStatement {
  constructor(database, sql) {
    this.database = database;
    this.sql = sql;
    this.values = [];
  }

  bind(...values) {
    this.values = values;
    return this;
  }

  first() {
    return this.database.first(this.sql, this.values);
  }

  run() {
    return this.database.run(this.sql, this.values);
  }
}

class MemoryD1 {
  task = null;
  history = [];
  batches = 0;
  failHistoryInsert = false;
  synchronizeNextTwoReads = false;
  readWaiters = [];
  batchQueue = Promise.resolve();

  prepare(sql) {
    return new PreparedStatement(this, sql);
  }

  async run(sql) {
    assert.match(sql, /INSERT OR IGNORE INTO review_tasks/i);
    if (this.task) return { meta: { changes: 0 } };
    this.task = {
      topic_id: TOPIC_ID,
      status: "needs_review",
      assignee: "",
      notes: "",
      draft_content: null,
      published_content: null,
      version: 0,
      updated_at: "2026-12-03T00:00:00.000Z",
      updated_by: "",
    };
    return { meta: { changes: 1 } };
  }

  first(sql) {
    assert.match(sql, /SELECT \* FROM review_tasks WHERE topic_id = \?/i);
    if (!this.synchronizeNextTwoReads) return Promise.resolve(clone(this.task));

    return new Promise((resolve) => {
      this.readWaiters.push(resolve);
      if (this.readWaiters.length !== 2) return;
      this.synchronizeNextTwoReads = false;
      const snapshot = clone(this.task);
      for (const release of this.readWaiters.splice(0)) release(snapshot);
    });
  }

  batch(statements) {
    this.batches += 1;
    const pending = this.batchQueue.then(() => this.#executeBatch(statements));
    this.batchQueue = pending.catch(() => undefined);
    return pending;
  }

  async #executeBatch(statements) {
    assert.equal(statements.length, 3);
    assert.match(statements[0].sql, /INSERT OR IGNORE INTO review_tasks/i);
    assert.match(statements[1].sql, /UPDATE review_tasks[\s\S]*WHERE topic_id = \? AND version = \?/i);
    assert.match(statements[2].sql, /INSERT INTO review_history[\s\S]*WHERE changes\(\) = 1/i);

    const [status, assignee, notes, draftContent, publishedContent, updatedAt, actor, topicId, expectedVersion] = statements[1].values;
    const taskDidNotExist = this.task === null;
    const nextTask = clone(this.task) ?? {
      topic_id: statements[0].values[0],
      status: "needs_review",
      assignee: "",
      notes: "",
      draft_content: null,
      published_content: null,
      version: 0,
      updated_at: "2026-12-03T00:00:00.000Z",
      updated_by: "",
    };
    const changed = nextTask?.topic_id === topicId && nextTask.version === expectedVersion;
    if (changed) {
      Object.assign(nextTask, {
        status,
        assignee,
        notes,
        draft_content: draftContent,
        published_content: publishedContent,
        version: nextTask.version + 1,
        updated_at: updatedAt,
        updated_by: actor,
      });
    }

    const nextHistory = clone(this.history);
    if (changed) {
      if (this.failHistoryInsert) throw new Error("Synthetic review-history failure");
      const [historyTopicId, historyActor, action, historyStatus, note, contentSnapshot, version, createdAt] = statements[2].values;
      nextHistory.push({
        topic_id: historyTopicId,
        actor: historyActor,
        action,
        status: historyStatus,
        note,
        content_snapshot: contentSnapshot,
        version,
        created_at: createdAt,
      });
    }

    this.task = nextTask;
    this.history = nextHistory;
    return [
      { meta: { changes: taskDidNotExist ? 1 : 0 } },
      { meta: { changes: changed ? 1 : 0 } },
      { meta: { changes: changed ? 1 : 0 } },
    ];
  }
}

test("task and history changes commit in one D1 batch", async () => {
  const db = new MemoryD1();
  const result = await writeTask(db, TOPIC_ID, ACTOR, 0, UPDATES, EVENT);

  assert.equal(db.batches, 1);
  assert.equal(result.version, 1);
  assert.equal(result.task.version, 1);
  assert.equal(result.task.status, "in_review");
  assert.equal(db.history.length, 1);
  assert.deepEqual(db.history[0], {
    topic_id: TOPIC_ID,
    actor: ACTOR,
    action: "draft_saved",
    status: "in_review",
    note: "Careful revision",
    content_snapshot: "{\"title\":\"Revised\"}",
    version: 1,
    created_at: result.task.updated_at,
  });
});

test("a history insert failure rolls the task update back", async () => {
  const db = new MemoryD1();
  db.failHistoryInsert = true;

  await assert.rejects(writeTask(db, TOPIC_ID, ACTOR, 0, UPDATES, EVENT), /Synthetic review-history failure/);
  assert.equal(db.task, null);
  assert.equal(db.history.length, 0);
});

test("concurrent writes retain compare-and-swap and create one matching history event", async () => {
  const db = new MemoryD1();
  db.synchronizeNextTwoReads = true;

  const [first, second] = await Promise.all([
    writeTask(db, TOPIC_ID, ACTOR, 0, UPDATES, EVENT),
    writeTask(db, TOPIC_ID, "another@example.test", 0, { status: "verified" }, { action: "verified" }),
  ]);
  const successes = [first, second].filter((result) => result.task);
  const conflicts = [first, second].filter((result) => result.response);

  assert.equal(successes.length, 1);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].response.status, 409);
  assert.equal(db.task.version, 1);
  assert.equal(db.history.length, 1);
  assert.equal(db.history[0].version, db.task.version);
  assert.equal(db.history[0].status, db.task.status);
});

test("invalid expected versions are rejected before a task row is created", async () => {
  const db = new MemoryD1();
  const result = await writeTask(db, TOPIC_ID, ACTOR, -1, UPDATES, EVENT);

  assert.equal(result.response.status, 400);
  assert.equal(db.task, null);
  assert.equal(db.batches, 0);
});
