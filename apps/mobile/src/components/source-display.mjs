const SOURCE_DETAILS = [
  ["Source type", "source_type"],
  ["Tradition", "tradition"],
  ["Edition", "edition"],
  ["Translator", "translator"],
  ["Reference", "locator"],
];

export function formatSourceDetails(source) {
  return SOURCE_DETAILS
    .map(([label, field]) => {
      const value = typeof source[field] === "string" ? source[field].trim() : "";
      return value ? `${label}: ${value}` : "";
    })
    .filter(Boolean)
    .join(" · ");
}
