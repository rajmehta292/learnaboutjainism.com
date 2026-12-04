export const TOPIC_ROW_LAYOUT = Object.freeze({
  row: Object.freeze({
    minHeight: 72,
    width: "100%",
    alignSelf: "stretch",
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
    gap: 12,
  }),
  copy: Object.freeze({
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
  }),
  leading: Object.freeze({
    width: 32,
    minHeight: 44,
    flexGrow: 0,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  }),
  accessory: Object.freeze({
    width: 44,
    height: 44,
    flexGrow: 0,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  }),
});

export function topicRowAccessibilityLabel(topic, showDomain = true, stepNumber) {
  const title = topic.title.trim();
  const domain = topic.domainTitle.trim();
  const label = showDomain && domain ? `${title}, ${domain}` : title;
  return Number.isInteger(stepNumber) && stepNumber > 0 ? `Step ${String(stepNumber).padStart(2, "0")}, ${label}` : label;
}
