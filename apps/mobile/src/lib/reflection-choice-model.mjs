export function reflectionChoicesForThemes(reflections, themes) {
  if (!Array.isArray(reflections)) return [];
  const selectedThemes = new Set(Array.isArray(themes) ? themes.filter((theme) => typeof theme === "string") : []);
  if (selectedThemes.size === 0) return reflections;

  const matching = reflections.filter((reflection) => selectedThemes.has(reflection?.theme));
  return matching.length ? matching : reflections;
}

export function nextReflectionChoiceId(currentId, choices) {
  if (!Array.isArray(choices) || choices.length === 0) return null;
  if (choices.length === 1) return choices[0]?.id ?? null;
  const currentIndex = choices.findIndex((choice) => choice?.id === currentId);
  return choices[(currentIndex + 1) % choices.length]?.id ?? null;
}
