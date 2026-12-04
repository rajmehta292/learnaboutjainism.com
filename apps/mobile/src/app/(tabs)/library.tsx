import { useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, BackHandler, LayoutAnimation, Platform, Pressable, StyleSheet, Text, TextInput, UIManager, View } from "react-native";
import { SymbolView } from "expo-symbols";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import { subjectPreviewAccessibilityLabel, subjectPreviewMeta } from "../../components/subject-preview.mjs";
import { MAX_TOPIC_SEARCH_LENGTH, searchTopicCatalog } from "../../components/topic-search.mjs";
import TopicRow from "../../components/TopicRow";
import { studyDomains, topicList } from "../../data/catalog";
import { useAppPalette, useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function animateListChange() {
  LayoutAnimation.configureNext({
    duration: 220,
    create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    update: { type: LayoutAnimation.Types.easeInEaseOut },
    delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
  });
}

export default function LibraryScreen() {
  const palette = useAppPalette();
  const styles = useThemedStyles(createStyles);
  const [query, setQuery] = useState("");
  const [expandedDomainId, setExpandedDomainId] = useState<string | null>(null);
  // Avoid animating before the system preference has been read, and fail closed if reading it fails.
  const [reduceMotion, setReduceMotion] = useState(true);
  const searchResults = useMemo(() => searchTopicCatalog(topicList, query), [query]);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    }).catch(() => {
      if (active) setReduceMotion(true);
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
      <View style={styles.searchBox}>
        <TextInput
          accessibilityLabel="Search the topic library"
          accessibilityHint={`Search topic titles and subject areas. Up to ${MAX_TOPIC_SEARCH_LENGTH} characters.`}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={MAX_TOPIC_SEARCH_LENGTH}
          onChangeText={updateQuery}
          placeholder="Try ahimsa, karma, or Jain texts"
          placeholderTextColor={palette.textSecondary}
          returnKeyType="search"
          style={styles.searchInput}
          value={query}
        />
        {query ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            accessibilityHint="Removes the search text and shows subject areas."
            onPress={() => updateQuery("")}
            style={styles.clearSearch}
          >
            <SymbolView
              name={{ ios: "xmark.circle.fill", android: "cancel", web: "cancel" }}
              size={19}
              tintColor={palette.textSecondary}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
          </Pressable>
        ) : null}
      </View>

      {query.trim() ? (
        <View>
          {searchResults.matchCount > 0 ? (
            <>
              <Text style={styles.resultCount}>
                {searchResults.matchCount > searchResults.visibleTopics.length
                  ? `Showing the first ${searchResults.visibleTopics.length} of ${searchResults.matchCount} matching topics. Refine your search to narrow the list.`
                  : `${searchResults.matchCount} matching topics`}
              </Text>
              <View style={styles.rows}>
                {searchResults.visibleTopics.map((topic) => <TopicRow key={topic.id} topic={topic} />)}
              </View>
            </>
          ) : (
            <Text style={styles.empty}>No topics match “{query.trim()}”. Try a Jain term or subject name.</Text>
          )}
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
                    <Text style={styles.subjectMeta}>{subjectPreviewMeta(domain.topics.length, domain.topics[0]?.title)}</Text>
                  </View>
                  <SymbolView
                    name={{ ios: expanded ? "chevron.down" : "chevron.right", android: expanded ? "expand_more" : "chevron_right", web: expanded ? "expand_more" : "chevron_right" }}
                    size={19}
                    tintColor={palette.accentWarm}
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
                        tintColor={palette.accent}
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

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 32, lineHeight: 39 },
    intro: { color: palette.textSecondary, fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 18 },
    searchBox: { minHeight: 52, borderWidth: 1, borderColor: palette.divider, borderRadius: 12, backgroundColor: palette.surface, flexDirection: "row", alignItems: "center", paddingLeft: 15, marginBottom: 20 },
    searchInput: { flex: 1, minWidth: 0, minHeight: 50, paddingHorizontal: 0, fontSize: 15, color: palette.textPrimary },
    clearSearch: { width: 44, height: 44, alignItems: "center", justifyContent: "center", marginRight: 3 },
    resultCount: { color: palette.textSecondary, fontSize: 13, marginBottom: 10 },
    rows: { overflow: "hidden" },
    empty: { color: palette.textSecondary, fontSize: 15, lineHeight: 23, paddingVertical: 16 },
    subjects: { marginTop: spacing.card },
    subjectGroup: { overflow: "hidden", borderBottomWidth: 1, borderBottomColor: palette.divider },
    subject: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8, paddingVertical: 12, minHeight: 72 },
    subjectPressed: { backgroundColor: palette.surfaceMuted },
    subjectCopy: { flex: 1, paddingRight: 16 },
    subjectTitle: { color: palette.textPrimary, fontSize: 16, fontWeight: "600" },
    subjectMeta: { color: palette.textSecondary, fontSize: 12, marginTop: 5 },
    domainTopics: { paddingLeft: 12, paddingBottom: 8 },
    topicRows: { overflow: "hidden" },
    closeSubject: { minHeight: 44, alignItems: "center", flexDirection: "row", justifyContent: "flex-end", gap: 7, paddingHorizontal: 8 },
    closeSubjectText: { color: palette.accent, fontSize: 12, fontWeight: "700" },
  });
}
