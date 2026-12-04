export function selectJournalReflection(reflectionId, reflections, fallback) {
  if (typeof reflectionId !== "string") return fallback;
  return reflections.find((reflection) => reflection.id === reflectionId) ?? fallback;
}

export function appendReflectionPrompt(body, prompt) {
  const currentBody = typeof body === "string" ? body : "";
  const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";
  if (!cleanPrompt || currentBody.includes(cleanPrompt)) {
    return { body: currentBody, added: false };
  }

  const cleanBody = currentBody.trim();
  return {
    body: cleanBody ? `${cleanBody}\n\n${cleanPrompt}\n` : `${cleanPrompt}\n\n`,
    added: true,
  };
}
