import { Link, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import TopicRow from "../../components/TopicRow";
import { isCatalogPathId, readingPaths, topicsForPath } from "../../data/catalog";
import { colors, spacing } from "../../lib/theme";

export default function ReadingPathScreen() {
  const { pathId } = useLocalSearchParams<{ pathId: string }>();
  const id = Array.isArray(pathId) ? pathId[0] : pathId;
  const path = isCatalogPathId(id) ? readingPaths.find((item) => item.id === id) : undefined;

  if (!path) {
    return <Page><Text style={styles.title}>Reading path not found</Text></Page>;
  }

  return (
    <Page>
      <Link href="/(tabs)" style={styles.back}>‹  Back to study</Link>
      <Eyebrow>Reading path</Eyebrow>
      <Text style={styles.title}>{path.title}</Text>
      <Text style={styles.description}>{path.description}</Text>

      {path.guiding_questions.length ? (
        <View style={styles.questions}>
          <Text style={styles.questionHeading}>Questions to keep in mind</Text>
          {path.guiding_questions.map((question) => <Text key={question} style={styles.question}>•  {question}</Text>)}
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Read in this order</Text>
      <View style={styles.rows}>
        {topicsForPath(path).map((topic, index) => (
          <View key={topic.id}>
            <Text style={styles.number}>{String(index + 1).padStart(2, "0")}</Text>
            <TopicRow topic={topic} />
          </View>
        ))}
      </View>

      <Text style={styles.note}>Follow these topics in order, or choose one that interests you. Save a topic to return to it later.</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  back: { color: colors.leaf, fontSize: 14, fontWeight: "700", marginBottom: spacing.section },
  title: { color: colors.ink, fontFamily: "serif", fontSize: 31, lineHeight: 39, marginBottom: 11 },
  description: { color: colors.quiet, fontSize: 16, lineHeight: 24 },
  questions: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 16, marginTop: spacing.section },
  questionHeading: { color: colors.ink, fontSize: 15, fontWeight: "700", marginBottom: 8 },
  question: { color: colors.quiet, fontSize: 14, lineHeight: 21, marginTop: 6 },
  sectionTitle: { color: colors.ink, fontFamily: "serif", fontSize: 23, marginTop: spacing.section, marginBottom: 12 },
  rows: { overflow: "hidden", borderRadius: 14, borderWidth: 1, borderColor: colors.line },
  number: { position: "absolute", right: 13, top: 11, zIndex: 1, color: colors.brass, fontSize: 11, fontWeight: "700" },
  note: { color: colors.quiet, fontSize: 12, lineHeight: 18, marginTop: spacing.section },
});
