import { useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, BackHandler, LayoutAnimation, Platform, Pressable, StyleSheet, Text, TextInput, UIManager, View } from "react-native";
import { SymbolView } from "expo-symbols";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import { subjectPreviewAccessibilityLabel, subjectPreviewLabel } from "../../components/subject-preview.mjs";
import TopicRow from "../../components/TopicRow";
import { studyDomains, topicList } from "../../data/catalog";
import { colors, spacing } from "../../lib/theme";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();

function animateListChange() {
  LayoutAnimation.configureNext({
    duration: 220,
    create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    update: { type: LayoutAnimation.Types.easeInEaseOut },
    delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
  });
}

export default function LibraryScreen() {
  const [query, setQuery] = useState("");
  const [expandedDomainId, setExpandedDomainId] = useState<string | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const searchResults = useMemo(() => {
    const search = normalize(query.trim());
    if (!search) return [];
    return topicList
      .filter((topic) => normalize(`${topic.title} ${topic.domainTitle}`).includes(search))
      .slice(0, 80);
  }, [query]);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  function toggleDomain(domainId: string) {
    if (!reduceMotion) animateListChange();
    setExpandedDomainId((current) => current === domainId ? null : domainId);
  }

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!expandedDomainId) return false;
      if (!reduceMotion) animateListChange();
      setExpandedDomainId(null);
      return true;
    });
    return () => subscription.remove();
  }, [expandedDomainId, reduceMotion]);

  function updateQuery(value: string) {
    setQuery(value);
    setExpandedDomainId(null);
  }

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
      ) : (
        <View style={styles.subjects}>
          {studyDomains.map((domain) => {
            const expanded = expandedDomainId === domain.id;
            return (
              <View key={domain.id} style={styles.subjectGroup}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={subjectPreviewAccessibilityLabel(domain.title, domain.topics.length, domain.topics[0]?.title)}
                  accessibilityHint={expanded ? "Hides the topics in this subject area." : "Shows the topics in this subject area."}
                  accessibilityState={{ expanded }}
                  onPress={() => toggleDomain(domain.id)}
                  style={({ pressed }) => [styles.subject, pressed && styles.subjectPressed]}
                >
                  <View style={styles.subjectCopy}>
                    <Text style={styles.subjectTitle}>{domain.title}</Text>
                    <Text style={styles.subjectMeta}>{domain.topics.length} topics</Text>
                    <Text style={styles.subjectPreview}>{subjectPreviewLabel(domain.topics[0]?.title)}</Text>
                  </View>
                  <SymbolView
                    name={{ ios: expanded ? "chevron.down" : "chevron.right", android: expanded ? "expand_more" : "chevron_right", web: expanded ? "expand_more" : "chevron_right" }}
                    size={19}
                    tintColor={colors.brass}
                    accessibilityElementsHidden
                    importantForAccessibility="no"
                  />
                </Pressable>
                {expanded ? (
                  <View style={styles.domainTopics}>
                    <View style={styles.topicRows}>
                      {domain.topics.map((topic) => <TopicRow key={topic.id} topic={topic} showDomain={false} />)}
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Close ${domain.title}`}
                      onPress={() => toggleDomain(domain.id)}
                      style={styles.closeSubject}
                    >
                      <Text style={styles.closeSubjectText}>Close this subject</Text>
                      <SymbolView
                        name={{ ios: "chevron.up", android: "expand_less", web: "expand_less" }}
                        size={17}
                        tintColor={colors.leaf}
                        accessibilityElementsHidden
                        importantForAccessibility="no"
                      />
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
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
  rows: { overflow: "hidden" },
  empty: { color: colors.quiet, fontSize: 15, lineHeight: 23, paddingVertical: 16 },
  subjects: { marginTop: spacing.card },
  subjectGroup: { overflow: "hidden", borderBottomWidth: 1, borderBottomColor: colors.line },
  subject: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8, paddingVertical: 15, minHeight: 68 },
  subjectPressed: { backgroundColor: colors.stone },
  subjectCopy: { flex: 1, paddingRight: 16 },
  subjectTitle: { color: colors.ink, fontSize: 16, fontWeight: "600" },
  subjectMeta: { color: colors.quiet, fontSize: 12, marginTop: 5 },
  subjectPreview: { color: colors.quiet, fontSize: 12, lineHeight: 18, marginTop: 3 },
  domainTopics: { paddingLeft: 12, paddingBottom: 8 },
  topicRows: { overflow: "hidden" },
  closeSubject: { minHeight: 44, alignItems: "center", flexDirection: "row", justifyContent: "flex-end", gap: 7, paddingHorizontal: 8 },
  closeSubjectText: { color: colors.leaf, fontSize: 12, fontWeight: "700" },
});
