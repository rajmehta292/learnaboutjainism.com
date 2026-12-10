import assert from "node:assert/strict";
import test from "node:test";
import {
  JOURNAL_EXPORT_CHUNK_SIZE,
  formatJournalExportEntry,
  formatJournalExportIntro,
  streamJournalExport,
} from "../src/lib/journal-export-model.mjs";

function* entries(count) {
  for (let index = 0; index < count; index += 1) {
    yield { id: index + 1, body: `entry ${index + 1}` };
  }
}

test("journal export formats its header and preserves optional title and label", () => {
  assert.equal(formatJournalExportIntro("December 3, 2026"), "Learn About Jainism — journal export\nCreated December 3, 2026\n\n");
  assert.equal(formatJournalExportEntry({
    createdAt: 123,
    title: "  Quiet moment  ",
    body: "A note in my own words.",
    category: "samayika",
  }, {
    formatDate: (timestamp) => `date ${timestamp}`,
    categoryLabel: (category) => category === "samayika" ? "Sāmāyika / Samayik" : category,
  }), "date 123 · Sāmāyika / Samayik\nQuiet moment\nA note in my own words.");
});

test("journal export reads and writes one bounded batch at a time in database order", async () => {
  const writes = [];
  const progress = [];
  let activeWrites = 0;
  const count = await streamJournalExport(
    entries(JOURNAL_EXPORT_CHUNK_SIZE * 2 + 3),
    async (chunk) => {
      activeWrites += 1;
      assert.equal(activeWrites, 1);
      writes.push(chunk);
      activeWrites -= 1;
    },
    (entry) => entry.body,
    (written) => progress.push(written),
  );

  assert.equal(count, JOURNAL_EXPORT_CHUNK_SIZE * 2 + 3);
  assert.deepEqual(progress, [25, 50, 53]);
  assert.equal(writes.length, 3);
  assert.equal(writes[0].match(/entry \d+/g)?.length, JOURNAL_EXPORT_CHUNK_SIZE);
  assert.ok(writes[0].endsWith("\n\n---\n\n"));
  assert.ok(writes[0].startsWith("entry 1\n\n---\n\nentry 2"));
  assert.ok(writes[2].includes("entry 53"));
});

test("a failed export write stops the iterator and propagates without changing the source", async () => {
  let visited = 0;
  let closed = false;
  async function* source() {
    try {
      for (let index = 1; index <= 100; index += 1) {
        visited += 1;
        yield { body: `entry ${index}` };
      }
    } finally {
      closed = true;
    }
  }

  await assert.rejects(
    streamJournalExport(source(), async () => { throw new Error("disk full"); }, (entry) => entry.body),
    /disk full/,
  );
  assert.equal(visited, JOURNAL_EXPORT_CHUNK_SIZE);
  assert.equal(closed, true);
});
