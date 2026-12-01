import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import TopicRow from "../../components/TopicRow";
import { studyDomains, topicList } from "../../data/catalog";
import { colors, spacing } from "../../lib/theme";

const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();

export default function LibraryScreen() {
  const [query, setQuery] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const searchResults = useMemo(() => {
    const search = normalize(query.trim());
    if (!search) return [];
    return topicList
      .filter((topic) => normalize(`${topic.title} ${topic.domainTitle}`).includes(search))
      .slice(0, 80);
  }, [query]);

  function updateQuery(value: string) {
    setQuery(value);
    setSelectedDomain(null);
  }

  const activeDomain = studyDomains.find((domain) => domain.id === selectedDomain);

  return (
    <Page>
      <Eyebrow>The library</Eyebrow>
      <Text style={styles.title}>Browse topics</Text>
      <Text style={styles.intro}>Search by a Jain term, a question, or a subject area.</Text>
      <TextInput
        accessibilityLabel="Search the topic library"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        onChangeText={updateQuery}
        placeholder="Try ahimsa, karma, or Jain texts"
        placeholderTextColor={colors.quiet}
        returnKeyType="search"
        style={styles.search}
        value={query}
      />

      {query.trim() ? (
        <View>
          <Text style={styles.resultCount}>{searchResults.length}{searchResults.length === 80 ? "+" : ""} matching topics</Text>
          {searchResults.length ? (
            <View style={styles.rows}>
              {searchResults.map((topic) => <TopicRow key={topic.id} topic={topic} />)}
            </View>
          ) : <Text style={styles.empty}>No topics match that search yet. Try another word.</Text>}
        </View>
      ) : activeDomain ? (
        <View>
          <Pressable accessibilityRole="button" onPress={() => setSelectedDomain(null)} style={styles.backButton}>
            <Text style={styles.backText}>‹  All subject areas</Text>
          </Pressable>
          <Text style={styles.domainTitle}>{activeDomain.title}</Text>
          <Text style={styles.resultCount}>{activeDomain.topics.length} topics</Text>
          <View style={styles.rows}>{activeDomain.topics.map((topic) => <TopicRow key={topic.id} topic={topic} />)}</View>
        </View>
      ) : (
        <View style={styles.subjects}>
          {studyDomains.map((domain) => (
            <Pressable
              accessibilityRole="button"
              key={domain.id}
              onPress={() => setSelectedDomain(domain.id)}
              style={({ pressed }) => [styles.subject, pressed && styles.subjectPressed]}
            >
              <View style={styles.subjectCopy}>
                <Text style={styles.subjectTitle}>{domain.title}</Text>
                <Text style={styles.subjectMeta}>{domain.topics.length} topics</Text>
              </View>
              <Text style={styles.subjectArrow}>›</Text>
            </Pressable>
          ))}
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.ink, fontFamily: "serif", fontSize: 32, lineHeight: 39 },
  intro: { color: colors.quiet, fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 18 },
  search: { minHeight: 52, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.paper, paddingHorizontal: 15, fontSize: 15, color: colors.ink, marginBottom: 20 },
  resultCount: { color: colors.quiet, fontSize: 13, marginBottom: 10 },
  rows: { overflow: "hidden", borderRadius: 14, borderWidth: 1, borderColor: colors.line, gap: 1 },
  empty: { color: colors.quiet, fontSize: 15, lineHeight: 23, paddingVertical: 16 },
  subjects: { marginTop: spacing.card, gap: 9 },
  subject: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 13, paddingHorizontal: 16, paddingVertical: 15, minHeight: 68 },
  subjectPressed: { backgroundColor: colors.stone },
  subjectCopy: { flex: 1, paddingRight: 16 },
  subjectTitle: { color: colors.ink, fontSize: 16, fontWeight: "600" },
  subjectMeta: { color: colors.quiet, fontSize: 12, marginTop: 5 },
  subjectArrow: { color: colors.brass, fontSize: 25 },
  backButton: { alignSelf: "flex-start", paddingVertical: 10, marginTop: 4 },
  backText: { color: colors.leaf, fontSize: 14, fontWeight: "700" },
  domainTitle: { color: colors.ink, fontFamily: "serif", fontSize: 25, lineHeight: 32, marginTop: 4, marginBottom: 7 },
});
