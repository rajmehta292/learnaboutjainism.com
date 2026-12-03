import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import SectionHeading from "../../components/SectionHeading";
import TopicRow from "../../components/TopicRow";
import { readingPaths, topicsForPath } from "../../data/catalog";
import { colors, spacing } from "../../lib/theme";

export default function StudyScreen() {
  const firstPath = readingPaths[0];
  const firstTopics = firstPath ? topicsForPath(firstPath).slice(0, 3) : [];

  return (
    <Page>
      <View style={styles.hero}>
        <Eyebrow>A learning library</Eyebrow>
        <Text style={styles.title}>Learn About Jainism</Text>
        <Text style={styles.lead}>
          A calm place to explore Jain teachings, texts, history, and living communities.
        </Text>
        <Link href="/(tabs)/library" asChild>
          <Pressable accessibilityRole="button" style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}>
            <Text style={styles.primaryButtonText}>Browse the library</Text>
            <Text accessibilityElementsHidden style={styles.primaryButtonArrow}>→</Text>
          </Pressable>
        </Link>
      </View>

      <SectionHeading eyebrow="Choose a path" title="A gentle place to begin" />
      <View style={styles.paths}>
        {readingPaths.map((path, index) => {
          const href = { pathname: "/path/[pathId]", params: { pathId: path.id } } as Href;
          return (
            <Link key={path.id} href={href} asChild>
              <Pressable accessibilityRole="link" style={({ pressed }) => [styles.pathCard, pressed && styles.cardPressed]}>
                <Text style={styles.pathIndex}>{String(index + 1).padStart(2, "0")}</Text>
                <View style={styles.pathCopy}>
                  <Text style={styles.pathTitle}>{path.title}</Text>
                  <Text style={styles.pathDescription}>{path.description}</Text>
                  <Text style={styles.pathAction}>Open reading path  →</Text>
                </View>
              </Pressable>
            </Link>
          );
        })}
      </View>

      {firstTopics.length > 0 ? (
        <>
          <SectionHeading eyebrow="First questions" title="Start with the basics" />
          <View style={styles.topicList}>
            {firstTopics.map((topic) => <TopicRow key={topic.id} topic={topic} />)}
          </View>
        </>
      ) : null}

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Learn with care</Text>
        <Text style={styles.noticeText}>
          Jain traditions have rich and varied teachings. Explore different sources and communities as you learn; for personal practice, seek guidance from a teacher you trust.
        </Text>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 8,
    marginBottom: 12,
  },
  title: { color: colors.ink, fontFamily: "serif", fontSize: 36, lineHeight: 43, marginTop: 5, marginBottom: 12 },
  lead: { color: colors.quiet, fontSize: 16, lineHeight: 24, marginBottom: 12 },
  primaryButton: { alignSelf: "flex-start", minHeight: 48, flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 10, paddingRight: 12 },
  primaryButtonText: { color: colors.leaf, fontWeight: "700", fontSize: 16 },
  primaryButtonArrow: { color: colors.leaf, fontSize: 20, lineHeight: 24 },
  buttonPressed: { opacity: 0.65 },
  paths: { gap: 0 },
  pathCard: { flexDirection: "row", alignItems: "flex-start", gap: 14, backgroundColor: "transparent", borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: 19, paddingHorizontal: 4, minHeight: 92 },
  cardPressed: { backgroundColor: colors.stone, borderRadius: 8 },
  pathIndex: { color: colors.brass, fontFamily: "serif", fontSize: 20, paddingTop: 2 },
  pathCopy: { flex: 1 },
  pathTitle: { color: colors.ink, fontFamily: "serif", fontSize: 20, lineHeight: 26 },
  pathDescription: { color: colors.quiet, fontSize: 14, lineHeight: 21, marginTop: 6 },
  pathAction: { color: colors.leaf, fontSize: 14, fontWeight: "700", marginTop: 12 },
  topicList: { overflow: "hidden" },
  notice: { marginTop: spacing.section, backgroundColor: colors.stone, borderRadius: 14, padding: 16 },
  noticeTitle: { color: colors.ink, fontWeight: "700", fontSize: 15, marginBottom: 6 },
  noticeText: { color: colors.quiet, fontSize: 13, lineHeight: 20 },
});
