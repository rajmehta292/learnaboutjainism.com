export function subjectPreviewLabel(firstTopicTitle) {
  const title = typeof firstTopicTitle === "string" ? firstTopicTitle.trim() : "";
  return title ? `First topic: ${title}` : "Explore this subject area";
}

export function subjectPreviewMeta(topicCount, firstTopicTitle) {
  const count = Number.isInteger(topicCount) && topicCount >= 0 ? topicCount : 0;
  const countLabel = `${count} ${count === 1 ? "topic" : "topics"}`;
  return `${countLabel} · ${subjectPreviewLabel(firstTopicTitle)}`;
}

export function subjectPreviewAccessibilityLabel(subjectTitle, topicCount, firstTopicTitle) {
  const title = typeof subjectTitle === "string" ? subjectTitle.trim() : "";
  const count = Number.isInteger(topicCount) && topicCount >= 0 ? topicCount : 0;
  const countLabel = `${count} ${count === 1 ? "topic" : "topics"}`;
  return `${title || "Subject area"}, ${countLabel}. ${subjectPreviewLabel(firstTopicTitle)}.`;
}
