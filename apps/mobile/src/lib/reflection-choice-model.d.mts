export function reflectionChoicesForThemes<T extends { theme: string }>(reflections: readonly T[], themes: readonly string[]): T[];
export function nextReflectionChoiceId(currentId: string | null, choices: readonly { id: string }[]): string | null;
