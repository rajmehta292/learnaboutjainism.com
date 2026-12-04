import type { TopicSummary } from "../data/catalog";

export declare const TOPIC_ROW_LAYOUT: {
  row: {
    minHeight: number;
    width: "100%";
    alignSelf: "stretch";
    paddingVertical: number;
    paddingHorizontal: number;
    borderBottomWidth: number;
    flexDirection: "row";
    flexWrap: "nowrap";
    alignItems: "center";
    gap: number;
  };
  copy: {
    flexGrow: number;
    flexShrink: number;
    flexBasis: number;
    minWidth: number;
  };
  leading: {
    width: number;
    minHeight: number;
    flexGrow: number;
    flexShrink: number;
    alignItems: "center";
    justifyContent: "center";
  };
  accessory: {
    width: number;
    height: number;
    flexGrow: number;
    flexShrink: number;
    alignItems: "center";
    justifyContent: "center";
  };
};

export declare function topicRowAccessibilityLabel(topic: Pick<TopicSummary, "title" | "domainTitle">, showDomain?: boolean, stepNumber?: number): string;
