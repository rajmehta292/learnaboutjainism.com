export const JOURNAL_EXPORT_CHUNK_SIZE = 25;

export function formatJournalExportIntro(createdAt) {
  return `Learn About Jainism — journal export\nCreated ${createdAt}\n\n`;
}

/**
 * @param {{createdAt: number; createdLocalDate?: string; category: string; title: string; body: string; reflectionTitle?: string | null; reflectionPrompt?: string | null}} entry
 * @param {{formatDate: (timestamp: number, localDate?: string) => string; categoryLabel: (category: string) => string}} formatter
 */
export function formatJournalExportEntry(entry, { formatDate, categoryLabel }) {
  return [
    `${formatDate(entry.createdAt, entry.createdLocalDate)} · ${categoryLabel(entry.category)}`,
    ...(entry.title.trim() ? [entry.title.trim()] : []),
    ...(entry.reflectionPrompt?.trim()
      ? [
          `Reflection question${entry.reflectionTitle?.trim() ? ` — ${entry.reflectionTitle.trim()}` : ""}:`,
          entry.reflectionPrompt.trim(),
        ]
      : []),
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
