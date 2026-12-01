import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { TopicSummary } from "../data/catalog";
import { colors } from "../lib/theme";

export default function TopicRow({ topic }: { topic: TopicSummary }) {
  const href = { pathname: "/topic/[topicId]", params: { topicId: topic.id } } as Href;

  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <View style={styles.copy}>
          <Text style={styles.title}>{topic.title}</Text>
          <Text style={styles.meta}>{topic.domainTitle}</Text>
        </View>
        <Text style={styles.arrow} accessibilityElementsHidden>›</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    paddingVertical: 13,
    paddingHorizontal: 15,
    backgroundColor: colors.paper,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pressed: { backgroundColor: colors.stone },
  copy: { flex: 1, paddingRight: 16 },
  title: { color: colors.ink, fontSize: 16, lineHeight: 22, fontWeight: "600" },
  meta: { color: colors.quiet, fontSize: 12, marginTop: 4 },
  arrow: { color: colors.brass, fontSize: 26, lineHeight: 30 },
});
