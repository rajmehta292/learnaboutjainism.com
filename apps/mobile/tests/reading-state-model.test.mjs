import assert from "node:assert/strict";
import test from "node:test";
import {
  createSerializedStateWriter,
  emptyReadingState,
  parseReadingState,
  ReadingStateFormatError,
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

test("empty storage is the only missing value treated as a new empty list", () => {
  assert.deepEqual(parseReadingState(null, topicIds), emptyReadingState());
  assert.deepEqual(parseReadingState("", topicIds), emptyReadingState());
});

test("malformed or unsupported persisted data is rejected so a later save cannot overwrite it", async () => {
  const corruptValues = ["{", JSON.stringify(["D01.T001"]), JSON.stringify({ saved: "D01.T001" }), "null"];

  for (const raw of corruptValues) {
    let stored = raw;
    let writes = 0;
    const writer = createSerializedStateWriter({
      initialState: emptyReadingState(),
      persist: async (state) => {
        writes += 1;
        stored = JSON.stringify(state);
      },
    });
    assert.throws(() => writer.initialize(parseReadingState(stored, topicIds)), ReadingStateFormatError);
    assert.equal(await writer.update((state) => updateReadingState(state, "toggleSaved", "D01.T001", topicIds)), false);
    assert.equal(writes, 0, "unreadable storage must remain untouched until a valid read succeeds");
    assert.equal(stored, raw, "the original persisted value remains unchanged");
  }
});

test("oversized persisted state is rejected before unbounded normalization", () => {
  assert.throws(() => parseReadingState(" ".repeat(256_001), topicIds), ReadingStateFormatError);
  assert.throws(() => parseReadingState(JSON.stringify({ saved: Array(401).fill("unknown") }), topicIds), ReadingStateFormatError);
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

test("failed persistence suspends writes until a fresh read reinitializes the state", async () => {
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
  assert.equal(writer.isAvailable(), false);
  assert.equal(await writer.update((state) => updateReadingState(state, "markCompleted", "D01.T002", topicIds)), false);

  shouldFail = false;
  writer.initialize(emptyReadingState());
  const recovered = await writer.update((state) => updateReadingState(state, "markCompleted", "D01.T002", topicIds));
  assert.equal(recovered, true);
  assert.deepEqual(writer.getState(), { saved: [], completed: ["D01.T002"] });
  assert.equal(errors.at(-1), null);
});

test("queued changes are refused after an earlier write fails", async () => {
  let calls = 0;
  let failFirstWrite;
  let notifyFirstWriteStarted;
  const firstWriteStarted = new Promise((resolve) => { notifyFirstWriteStarted = resolve; });
  const firstWriteGate = new Promise((_, reject) => { failFirstWrite = reject; });
  const writer = createSerializedStateWriter({
    initialState: emptyReadingState(),
    persist: async () => {
      calls += 1;
      notifyFirstWriteStarted();
      await firstWriteGate;
    },
  });
  writer.initialize(emptyReadingState());

  const first = writer.update((state) => updateReadingState(state, "toggleSaved", "D01.T001", topicIds));
  await firstWriteStarted;
  const second = writer.update((state) => updateReadingState(state, "markCompleted", "D01.T002", topicIds));
  failFirstWrite(new Error("Storage unavailable"));

  assert.deepEqual(await Promise.all([first, second]), [false, false]);
  assert.equal(calls, 1, "the queued change must not write against an uncertain stored snapshot");
  assert.equal(writer.isAvailable(), false);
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
