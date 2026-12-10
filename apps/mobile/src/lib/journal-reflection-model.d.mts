export function findJournalReflection<T extends { id: string }>(
  reflectionId: unknown,
  reflections: readonly T[],
): T | null;
