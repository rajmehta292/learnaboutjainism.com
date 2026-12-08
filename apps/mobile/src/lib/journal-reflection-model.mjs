export function findJournalReflection(reflectionId, reflections) {
  if (typeof reflectionId !== "string") return null;
  return reflections.find((reflection) => reflection.id === reflectionId) ?? null;
}
