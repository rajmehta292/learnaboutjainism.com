import { Link, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import TopicRow from "../../components/TopicRow";
import { MIN_TOUCH_TARGET_SIZE } from "../../components/touch-target.mjs";
import { isCatalogPathId, readingPaths, topicsForPath } from "../../data/catalog";
import { useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

export default function ReadingPathScreen() {
  const styles = useThemedStyles(createStyles);
  const { pathId } = useLocalSearchParams<{ pathId: string }>();
  const id = Array.isArray(pathId) ? pathId[0] : pathId;
  const path = isCatalogPathId(id) ? readingPaths.find((item) => item.id === id) : undefined;

  if (!path) {
    return (
      <Page>
        <Text accessibilityRole="header" style={styles.title}>Reading path not found</Text>
        <Text style={styles.description}>This link does not match a reading path in the library.</Text>
        <Link href="/(tabs)" asChild>
          <Pressable accessibilityRole="link" style={styles.recoveryLink}><Text style={styles.linkText}>Return to Study</Text></Pressable>
        </Link>
      </Page>
    );
  }

  return (
    <Page>
      <Link href="/(tabs)" asChild>
        <Pressable accessibilityRole="link" style={styles.back}><Text style={styles.linkText}>‹  Back to study</Text></Pressable>
      </Link>
      <Eyebrow>Reading path</Eyebrow>
      <Text accessibilityRole="header" style={styles.title}>{path.title}</Text>
      <Text style={styles.description}>{path.description}</Text>

      {path.guiding_questions.length ? (
        <View style={styles.questions}>
          <Text accessibilityRole="header" style={styles.questionHeading}>Questions to keep in mind</Text>
          {path.guiding_questions.map((question) => <Text key={question} style={styles.question}>•  {question}</Text>)}
        </View>
      ) : null}

      <Text accessibilityRole="header" style={styles.sectionTitle}>Read in this order</Text>
      <View style={styles.rows}>
        {topicsForPath(path).map((topic, index) => (
          <TopicRow key={topic.id} topic={topic} leadingIndex={index + 1} />
        ))}
      </View>

      <Text style={styles.note}>Follow these topics in order, or choose one that interests you. Save a topic to return to it later.</Text>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    back: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginBottom: spacing.section },
    recoveryLink: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginTop: spacing.section },
    linkText: { color: palette.accent, fontWeight: "700", fontSize: 14 },
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 31, lineHeight: 39, marginBottom: 11 },
    description: { color: palette.textSecondary, fontSize: 16, lineHeight: 24 },
    questions: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.divider, borderRadius: 14, padding: 16, marginTop: spacing.section },
    questionHeading: { color: palette.textPrimary, fontSize: 15, fontWeight: "700", marginBottom: 8 },
    question: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 6 },
    sectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 23, marginTop: spacing.section, marginBottom: 12 },
    rows: { overflow: "hidden" },
    note: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: spacing.section },
  });
}
