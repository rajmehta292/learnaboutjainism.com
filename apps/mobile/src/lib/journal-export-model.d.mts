export const JOURNAL_EXPORT_CHUNK_SIZE: number;

export type JournalExportEntry = {
  title: string;
  body: string;
  category: string;
  createdAt: number;
};

export function formatJournalExportIntro(createdAt: string): string;
export function formatJournalExportEntry(
  entry: JournalExportEntry,
  labels: {
    formatDate: (timestamp: number) => string;
    categoryLabel: (category: string) => string;
  },
): string;
export function streamJournalExport<T>(
  rows: AsyncIterable<T>,
  writeChunk: (chunk: string) => Promise<void>,
  formatEntry: (row: T) => string,
  onProgress?: (count: number) => void,
): Promise<number>;
