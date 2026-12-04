import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Page from "../../components/Page";
import TopicRow from "../../components/TopicRow";
import { MIN_TOUCH_TARGET_SIZE } from "../../components/touch-target.mjs";
import { topicById } from "../../data/catalog";
import { useReadingState } from "../../lib/reading-state";
import { useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

export default function SavedScreen() {
  const styles = useThemedStyles(createStyles);
  const { saved, completed, ready, canWrite, storageError, retryLoad } = useReadingState();
  const savedTopics = saved.map((id) => topicById.get(id)).filter((topic): topic is NonNullable<typeof topic> => Boolean(topic));
  const completedTopics = completed.map((id) => topicById.get(id)).filter((topic): topic is NonNullable<typeof topic> => Boolean(topic));

  return (
    <Page>
      <Text accessibilityRole="header" style={styles.title}>My study</Text>
      <Text style={styles.intro}>Your saved topics and reading progress are kept in this app on this device. This app does not sign in to or sync with a website account. A website account is separate; device backups are controlled by your phone settings.</Text>
      {storageError ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{storageError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Reload saved topics and reading progress" accessibilityHint="Reads the saved list again without deleting or replacing it." onPress={retryLoad} style={styles.retryButton}>
            <Text style={styles.retryText}>Reload reading list</Text>
          </Pressable>
          <Link href="/(tabs)/about" asChild>
            <Pressable accessibilityRole="link" style={styles.helpButton}><Text style={styles.retryText}>Open About for help</Text></Pressable>
          </Link>
        </View>
      ) : null}

      <Text accessibilityRole="header" style={styles.sectionTitle}>Saved topics</Text>
      {!ready ? <Text style={styles.empty}>Loading your reading list…</Text> : savedTopics.length ? (
        <View style={styles.rows}>{savedTopics.map((topic) => <TopicRow key={topic.id} topic={topic} />)}</View>
      ) : canWrite && !storageError ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Your list is ready when you are</Text>
          <Text style={styles.empty}>Open a topic and choose “Save topic” to keep it here.</Text>
          <Link href="/(tabs)/library" asChild>
            <Pressable accessibilityRole="link" style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Find a topic</Text>
            </Pressable>
          </Link>
        </View>
      ) : null}

      <Text accessibilityRole="header" style={[styles.sectionTitle, styles.completedHeading]}>Completed reading</Text>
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
      ) : canWrite && !storageError ? <Text style={styles.empty}>Mark a topic complete when you finish reading it.</Text> : null}
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 32, lineHeight: 40 },
    intro: { color: palette.textSecondary, fontSize: 15, lineHeight: 22, marginTop: 8 },
    sectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 23, marginTop: spacing.section, marginBottom: 12 },
    rows: { overflow: "hidden", borderRadius: 14, borderWidth: 1, borderColor: palette.divider, gap: 1 },
    emptyCard: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.divider, borderRadius: 14, padding: 17 },
    emptyTitle: { color: palette.textPrimary, fontWeight: "700", fontSize: 16 },
    empty: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, paddingVertical: 8 },
    errorCard: { backgroundColor: palette.surfaceDanger, borderRadius: 12, padding: 14, marginTop: 16 },
    errorText: { color: palette.destructive, fontSize: 14, lineHeight: 20 },
    retryButton: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingVertical: 9, marginTop: 4 },
    retryText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    helpButton: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingVertical: 8, marginTop: 2 },
    secondaryButton: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, borderColor: palette.accent, borderWidth: 1, borderRadius: 9, paddingHorizontal: 15, paddingVertical: 10, marginTop: 7 },
    secondaryButtonText: { color: palette.accent, fontWeight: "700", fontSize: 14 },
    completedHeading: { marginTop: spacing.section + 4 },
    completedList: { borderTopWidth: 1, borderTopColor: palette.divider },
    completedRow: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: palette.divider },
    check: { color: palette.accent, fontSize: 18, fontWeight: "700" },
    completedTitle: { flex: 1, color: palette.textPrimary, fontSize: 15 },
  });
}
