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
  accessory: Object.freeze({
    width: 44,
    height: 44,
    flexGrow: 0,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  }),
});

export function topicRowAccessibilityLabel(topic, showDomain = true) {
  const title = topic.title.trim();
  const domain = topic.domainTitle.trim();
  return showDomain && domain ? `${title}, ${domain}` : title;
}
