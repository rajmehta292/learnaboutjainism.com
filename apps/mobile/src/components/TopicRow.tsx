import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import type { TopicSummary } from "../data/catalog";
import { colors } from "../lib/theme";

export default function TopicRow({ topic, showDomain = true }: { topic: TopicSummary; showDomain?: boolean }) {
  const href = { pathname: "/topic/[topicId]", params: { topicId: topic.id } } as Href;

  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <View style={styles.copy}>
          <Text style={styles.title}>{topic.title}</Text>
          {showDomain ? <Text style={styles.meta}>{topic.domainTitle}</Text> : null}
        </View>
        <SymbolView
          name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
          size={18}
          tintColor={colors.brass}
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={styles.arrow}
        />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    width: "100%",
    alignSelf: "stretch",
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  pressed: { backgroundColor: colors.stone, borderRadius: 8 },
  copy: { flex: 1, minWidth: 0 },
  title: { color: colors.ink, fontSize: 16, lineHeight: 22, fontWeight: "600" },
  meta: { color: colors.quiet, fontSize: 12, marginTop: 4 },
  arrow: { flexShrink: 0 },
});
