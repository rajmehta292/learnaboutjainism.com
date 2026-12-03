import assert from "node:assert/strict";
import test from "node:test";
import {
  createSerializedStateWriter,
  emptyReadingState,
  parseReadingState,
  updateReadingState,
} from "../src/lib/reading-state-model.mjs";

const topicIds = new Set(["D01.T001", "D01.T002", "D02.T001"]);

test("reading state keeps only known, unique topic IDs", () => {
  const saved = ["D01.T001", "unknown", "D01.T001", 17, "D02.T001"];
  const completed = ["D01.T002", "D01.T002", null, "D50.T999"];
  const state = parseReadingState(JSON.stringify({ saved, completed }), topicIds);

  assert.deepEqual(state, {
    saved: ["D01.T001", "D02.T001"],
    completed: ["D01.T002"],
  });
  assert.ok(state.saved.length <= topicIds.size);
  assert.ok(state.completed.length <= topicIds.size);
});

test("invalid JSON or an unexpected stored shape safely returns an empty list", () => {
  assert.deepEqual(parseReadingState("{", topicIds), emptyReadingState());
  assert.deepEqual(parseReadingState(JSON.stringify(["D01.T001"]), topicIds), emptyReadingState());
  assert.deepEqual(parseReadingState(null, topicIds), emptyReadingState());
});

test("oversized persisted state is rejected before unbounded normalization", () => {
  assert.throws(() => parseReadingState(" ".repeat(256_001), topicIds), /too large/);
  assert.throws(() => parseReadingState(JSON.stringify({ saved: Array(401).fill("unknown") }), topicIds), /too many/);
});

test("reading changes ignore unknown topic IDs and avoid duplicate completion", () => {
  const empty = emptyReadingState();
  assert.equal(updateReadingState(empty, "toggleSaved", "unknown", topicIds), empty);

  const once = updateReadingState(empty, "markCompleted", "D01.T001", topicIds);
  const twice = updateReadingState(once, "markCompleted", "D01.T001", topicIds);
  assert.equal(twice, once);
  assert.deepEqual(once.completed, ["D01.T001"]);
});

test("serialized updates persist in order and build on the last committed value", async () => {
  const writes = [];
  let releaseFirstWrite;
  let startFirstWrite;
  const firstWriteStarted = new Promise((resolve) => { startFirstWrite = resolve; });
  const firstWriteGate = new Promise((resolve) => { releaseFirstWrite = resolve; });
  const writer = createSerializedStateWriter({
    initialState: emptyReadingState(),
    persist: async (state) => {
      writes.push(state);
      if (writes.length === 1) {
        startFirstWrite();
        await firstWriteGate;
      }
    },
  });
  writer.initialize(emptyReadingState());

  const save = writer.update((state) => updateReadingState(state, "toggleSaved", "D01.T001", topicIds));
  const complete = writer.update((state) => updateReadingState(state, "markCompleted", "D01.T002", topicIds));
  await firstWriteStarted;
  assert.equal(writes.length, 1, "the second database write must wait for the first");
  releaseFirstWrite();

  assert.deepEqual(await Promise.all([save, complete]), [true, true]);
  assert.deepEqual(writes, [
    { saved: ["D01.T001"], completed: [] },
    { saved: ["D01.T001"], completed: ["D01.T002"] },
  ]);
  assert.deepEqual(writer.getState(), { saved: ["D01.T001"], completed: ["D01.T002"] });
});

test("failed persistence leaves the committed state unchanged and can recover on a later write", async () => {
  let shouldFail = true;
  const errors = [];
  const writer = createSerializedStateWriter({
    initialState: emptyReadingState(),
    persist: async () => {
      if (shouldFail) throw new Error("Storage unavailable");
    },
    onError: (error) => errors.push(error),
  });
  writer.initialize(emptyReadingState());

  const failed = await writer.update((state) => updateReadingState(state, "toggleSaved", "D01.T001", topicIds));
  assert.equal(failed, false);
  assert.deepEqual(writer.getState(), emptyReadingState());
  assert.match(errors[0].message, /Storage unavailable/);

  shouldFail = false;
  const recovered = await writer.update((state) => updateReadingState(state, "markCompleted", "D01.T002", topicIds));
  assert.equal(recovered, true);
  assert.deepEqual(writer.getState(), { saved: [], completed: ["D01.T002"] });
  assert.equal(errors.at(-1), null);
});

test("the writer refuses updates until the stored state has loaded", async () => {
  let writes = 0;
  const writer = createSerializedStateWriter({
    initialState: emptyReadingState(),
    persist: async () => { writes += 1; },
  });

  assert.equal(await writer.update((state) => updateReadingState(state, "toggleSaved", "D01.T001", topicIds)), false);
  assert.equal(writes, 0);
  assert.equal(writer.isAvailable(), false);
});
