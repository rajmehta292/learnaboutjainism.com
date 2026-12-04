export function selectJournalReflection<T extends { id: string }>(
  reflectionId: unknown,
  reflections: readonly T[],
  fallback: T,
): T;

export function appendReflectionPrompt(
  body: string,
  prompt: string,
): { body: string; added: boolean };
