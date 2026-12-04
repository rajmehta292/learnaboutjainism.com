export const JOURNAL_EXPORT_CHUNK_SIZE = 25;

export function formatJournalExportIntro(createdAt) {
  return `Learn About Jainism — journal export\nCreated ${createdAt}\n\n`;
}

export function formatJournalExportEntry(entry, { formatDate, categoryLabel }) {
  return [
    `${formatDate(entry.createdAt)} · ${categoryLabel(entry.category)}`,
    ...(entry.title.trim() ? [entry.title.trim()] : []),
    entry.body,
  ].join("\n");
}

export async function streamJournalExport(rows, writeChunk, formatEntry, onProgress = () => {}) {
  let batch = [];
  let count = 0;

  async function flush() {
    if (!batch.length) return;
    await writeChunk(`${batch.join("\n\n---\n\n")}\n\n---\n\n`);
    batch = [];
    onProgress(count);
  }

  for await (const row of rows) {
    batch.push(formatEntry(row));
    count += 1;
    if (batch.length === JOURNAL_EXPORT_CHUNK_SIZE) await flush();
  }

  await flush();
  return count;
}
