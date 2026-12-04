import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import type { TopicSummary } from "../data/catalog";
import { colors } from "../lib/theme";
import { TOPIC_ROW_LAYOUT, topicRowAccessibilityLabel } from "./topic-row-layout.mjs";

export default function TopicRow({ topic, showDomain = true, leadingIndex }: { topic: TopicSummary; showDomain?: boolean; leadingIndex?: number }) {
  const href = { pathname: "/topic/[topicId]", params: { topicId: topic.id } } as Href;
  const hasStepNumber = Number.isInteger(leadingIndex) && (leadingIndex ?? 0) > 0;

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={topicRowAccessibilityLabel(topic, showDomain, hasStepNumber ? leadingIndex : undefined)}
        accessibilityHint="Opens this topic."
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        {hasStepNumber ? (
          <View style={styles.leading}>
            <Text style={styles.stepNumber}>{String(leadingIndex).padStart(2, "0")}</Text>
          </View>
        ) : null}
        <View style={styles.copy}>
          <Text style={styles.title}>{topic.title}</Text>
          {showDomain ? <Text style={styles.meta}>{topic.domainTitle}</Text> : null}
        </View>
        <View style={styles.accessory} pointerEvents="none">
          <SymbolView
            name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
            size={18}
            tintColor={colors.brass}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    ...TOPIC_ROW_LAYOUT.row,
    borderBottomColor: colors.line,
  },
  pressed: { backgroundColor: colors.stone, borderRadius: 8 },
  leading: TOPIC_ROW_LAYOUT.leading,
  stepNumber: { color: colors.brass, fontSize: 12, fontWeight: "700", fontVariant: ["tabular-nums"] },
  copy: TOPIC_ROW_LAYOUT.copy,
  title: { color: colors.ink, fontSize: 16, lineHeight: 22, fontWeight: "600" },
  meta: { color: colors.quiet, fontSize: 12, marginTop: 4 },
  accessory: TOPIC_ROW_LAYOUT.accessory,
});
