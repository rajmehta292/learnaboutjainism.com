import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Page from "../../components/Page";
import TopicRow from "../../components/TopicRow";
import { topicById } from "../../data/catalog";
import { useReadingState } from "../../lib/reading-state";
import { colors, spacing } from "../../lib/theme";

export default function SavedScreen() {
  const { saved, completed, ready, canWrite, storageError, retryLoad } = useReadingState();
  const savedTopics = saved.map((id) => topicById.get(id)).filter((topic): topic is NonNullable<typeof topic> => Boolean(topic));
  const completedTopics = completed.map((id) => topicById.get(id)).filter((topic): topic is NonNullable<typeof topic> => Boolean(topic));

  return (
    <Page>
      <Text style={styles.title}>My study</Text>
      <Text style={styles.intro}>Your saved topics and reading progress stay on this device.</Text>
      {storageError ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{storageError}</Text>
          {!canWrite ? (
            <Pressable accessibilityRole="button" onPress={retryLoad} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Saved topics</Text>
      {!ready ? <Text style={styles.empty}>Loading your reading list…</Text> : savedTopics.length ? (
        <View style={styles.rows}>{savedTopics.map((topic) => <TopicRow key={topic.id} topic={topic} />)}</View>
      ) : canWrite ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Your list is ready when you are</Text>
          <Text style={styles.empty}>Open a topic and choose “Save topic” to keep it here.</Text>
          <Link href="/(tabs)/library" asChild>
            <Pressable accessibilityRole="button" style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Find a topic</Text>
            </Pressable>
          </Link>
        </View>
      ) : null}

      <Text style={[styles.sectionTitle, styles.completedHeading]}>Completed reading</Text>
      {completedTopics.length ? (
        <View style={styles.completedList}>
          {completedTopics.map((topic) => {
            const href = { pathname: "/topic/[topicId]", params: { topicId: topic.id } } as Href;
            return (
              <Link key={topic.id} href={href} asChild>
                <Pressable accessibilityRole="link" style={styles.completedRow}>
                  <Text style={styles.check}>✓</Text>
                  <Text style={styles.completedTitle}>{topic.title}</Text>
                </Pressable>
              </Link>
            );
          })}
        </View>
      ) : canWrite ? <Text style={styles.empty}>Mark a topic complete when you finish reading it.</Text> : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.ink, fontFamily: "serif", fontSize: 32, lineHeight: 40 },
  intro: { color: colors.quiet, fontSize: 15, lineHeight: 22, marginTop: 8 },
  sectionTitle: { color: colors.ink, fontFamily: "serif", fontSize: 23, marginTop: spacing.section, marginBottom: 12 },
  rows: { overflow: "hidden", borderRadius: 14, borderWidth: 1, borderColor: colors.line, gap: 1 },
  emptyCard: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 17 },
  emptyTitle: { color: colors.ink, fontWeight: "700", fontSize: 16 },
  empty: { color: colors.quiet, fontSize: 14, lineHeight: 21, paddingVertical: 8 },
  errorCard: { backgroundColor: "#F7E8E2", borderRadius: 12, padding: 14, marginTop: 16 },
  errorText: { color: "#7A3328", fontSize: 14, lineHeight: 20 },
  retryButton: { alignSelf: "flex-start", paddingVertical: 9, marginTop: 4 },
  retryText: { color: colors.leaf, fontSize: 14, fontWeight: "700" },
  secondaryButton: { alignSelf: "flex-start", borderColor: colors.leaf, borderWidth: 1, borderRadius: 9, paddingHorizontal: 15, paddingVertical: 10, marginTop: 7 },
  secondaryButtonText: { color: colors.leaf, fontWeight: "700", fontSize: 14 },
  completedHeading: { marginTop: spacing.section + 4 },
  completedList: { borderTopWidth: 1, borderTopColor: colors.line },
  completedRow: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  check: { color: colors.leaf, fontSize: 18, fontWeight: "700" },
  completedTitle: { flex: 1, color: colors.ink, fontSize: 15 },
});
