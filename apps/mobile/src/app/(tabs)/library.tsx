import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, BackHandler, LayoutAnimation, Platform, Pressable, StyleSheet, Text, TextInput, UIManager, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from "react-native";
import { SymbolView } from "expo-symbols";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import { subjectPreviewAccessibilityLabel, subjectPreviewMeta } from "../../components/subject-preview.mjs";
import { createTopicSearchIndex, MAX_TOPIC_SEARCH_LENGTH, searchTopicIndex } from "../../components/topic-search.mjs";
import { hasScrolledPastNextSubject, preserveVisibleContentOffset } from "../../components/library-collapse-model.mjs";
import TopicRow from "../../components/TopicRow";
import { MIN_TOUCH_TARGET_SIZE } from "../../components/touch-target.mjs";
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
  const hasSearchQuery = Boolean(query.trim());
  const topicSearchIndex = useMemo(() => hasSearchQuery ? createTopicSearchIndex(topicList) : [], [hasSearchQuery]);
  const scrollViewRef = useRef<ScrollViewInstance | null>(null);
  const contentFrameTopY = useRef(0);
  const subjectsTopY = useRef(0);
  const subjectLayouts = useRef(new Map<string, { y: number; height: number }>());
  const subjectHeaderHeights = useRef(new Map<string, number>());
  const pendingScrollOffset = useRef<number | null>(null);
  const searchResults = useMemo(() => searchTopicIndex(topicSearchIndex, query), [query, topicSearchIndex]);

  useEffect(() => {
    if (expandedDomainId !== null || pendingScrollOffset.current === null) return;
    const targetOffset = pendingScrollOffset.current;
    const frame = requestAnimationFrame(() => {
      scrollViewRef.current?.scrollTo({ y: targetOffset, animated: false });
      pendingScrollOffset.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [expandedDomainId]);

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
    pendingScrollOffset.current = null;
    if (!reduceMotion) animateListChange();
    setExpandedDomainId((current) => current === domainId ? null : domainId);
  }

  function handleContentFrameLayout(event: LayoutChangeEvent) {
    contentFrameTopY.current = event.nativeEvent.layout.y;
  }

  function handleSubjectsLayout(event: LayoutChangeEvent) {
    subjectsTopY.current = event.nativeEvent.layout.y;
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const offset = event.nativeEvent.contentOffset.y;
    if (!expandedDomainId || pendingScrollOffset.current !== null) return;

    const expandedIndex = studyDomains.findIndex((domain) => domain.id === expandedDomainId);
    const nextDomain = studyDomains[expandedIndex + 1];
    const nextLayout = nextDomain ? subjectLayouts.current.get(nextDomain.id) : undefined;
    const expandedLayout = subjectLayouts.current.get(expandedDomainId);
    const headerHeight = subjectHeaderHeights.current.get(expandedDomainId);
    if (!nextDomain || !nextLayout || !expandedLayout || headerHeight === undefined) return;

    const nextSubjectTopY = contentFrameTopY.current + subjectsTopY.current + nextLayout.y;
    if (!hasScrolledPastNextSubject(offset, nextSubjectTopY)) return;

    const expandedContentHeight = Math.max(0, expandedLayout.height - headerHeight);
    pendingScrollOffset.current = preserveVisibleContentOffset(offset, expandedContentHeight);
    setExpandedDomainId(null);
  }

  function handleSubjectLayout(domainId: string, event: LayoutChangeEvent) {
    const { y, height } = event.nativeEvent.layout;
    subjectLayouts.current.set(domainId, { y, height });
  }

  function handleSubjectHeaderLayout(domainId: string, event: LayoutChangeEvent) {
    subjectHeaderHeights.current.set(domainId, event.nativeEvent.layout.height);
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
    pendingScrollOffset.current = null;
    setQuery(value);
    setExpandedDomainId(null);
  }

  return (
    <Page
      scrollViewRef={scrollViewRef}
      onScroll={handleScroll}
      onContentFrameLayout={handleContentFrameLayout}
    >
      <Eyebrow>The library</Eyebrow>
      <Text accessibilityRole="header" style={styles.title}>Browse topics</Text>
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
        <View style={styles.subjects} onLayout={handleSubjectsLayout}>
          {studyDomains.map((domain) => {
            const expanded = expandedDomainId === domain.id;
            return (
              <View key={domain.id} style={styles.subjectGroup} onLayout={(event) => handleSubjectLayout(domain.id, event)}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={subjectPreviewAccessibilityLabel(domain.title, domain.topics.length, domain.topics[0]?.title)}
                  accessibilityHint={expanded ? "Hides these topics. The list also closes when you scroll to the next subject area." : "Shows the topics in this subject area."}
                  accessibilityState={{ expanded }}
                  onPress={() => toggleDomain(domain.id)}
                  onLayout={(event) => handleSubjectHeaderLayout(domain.id, event)}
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
                    {domain.topics.map((topic) => <TopicRow key={topic.id} topic={topic} showDomain={false} />)}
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
    clearSearch: { width: MIN_TOUCH_TARGET_SIZE, height: MIN_TOUCH_TARGET_SIZE, alignItems: "center", justifyContent: "center", marginRight: 3 },
    resultCount: { color: palette.textSecondary, fontSize: 13, marginBottom: 10 },
    rows: { overflow: "hidden" },
    empty: { color: palette.textSecondary, fontSize: 15, lineHeight: 23, paddingVertical: 16 },
    subjects: { marginTop: spacing.card },
    subjectGroup: { overflow: "hidden", borderBottomWidth: 1, borderBottomColor: palette.divider },
    subject: { flexDirection: "row", flexWrap: "nowrap", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8, paddingVertical: 12, minHeight: 72 },
    subjectPressed: { backgroundColor: palette.surfaceMuted },
    subjectCopy: { flex: 1, paddingRight: 16 },
    subjectTitle: { color: palette.textPrimary, fontSize: 16, fontWeight: "600" },
    subjectMeta: { color: palette.textSecondary, fontSize: 12, marginTop: 5 },
    domainTopics: { paddingLeft: 12, paddingBottom: 8 },
  });
}
