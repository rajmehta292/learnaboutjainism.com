import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import { MIN_TOUCH_TARGET_SIZE } from "../../components/touch-target.mjs";
import { formatSourceDetails } from "../../components/source-display.mjs";
import { topicById } from "../../data/catalog";
import { fetchTopic, getCachedTopic, type TopicArticle } from "../../lib/content";
import { useReadingState } from "../../lib/reading-state";
import { useAppPalette, useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

type TopicAvailability = "loading" | "checking" | "ready" | "saved-copy" | "cache-unavailable" | "error";

export default function TopicScreen() {
  const palette = useAppPalette();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const id = Array.isArray(topicId) ? topicId[0] : topicId;
  const metadata = topicById.get(id ?? "");
  const { saved, completed, ready, canWrite, pending, storageError, retryLoad, toggleSaved, markCompleted, clearCompleted } = useReadingState();
  const [article, setArticle] = useState<TopicArticle | null>(null);
  const articleRef = useRef<TopicArticle | null>(null);
  const [loadState, setLoadState] = useState<{ topicId: string | undefined; status: TopicAvailability }>({ topicId: id, status: "loading" });
  const availability = loadState.topicId === id ? loadState.status : "loading";
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function load() {
      const cached = id ? await getCachedTopic(id) : null;
      if (!active) return;
      if (cached) {
        articleRef.current = cached;
        setArticle(cached);
        setLoadState({ topicId: id, status: "checking" });
      }
      if (!id) {
        setError("This topic could not be found.");
        setLoadState({ topicId: id, status: "error" });
        return;
      }
      try {
        const result = await fetchTopic(id, { signal: controller.signal });
        if (active) {
          articleRef.current = result.article;
          setArticle(result.article);
          setLoadState({ topicId: id, status: result.savedOffline ? "ready" : "cache-unavailable" });
          setError("");
        }
      } catch {
        if (active && !controller.signal.aborted) {
          if (articleRef.current?.id === id) {
            setError("We couldn’t refresh the article. The saved copy may be out of date, but it is still available.");
            setLoadState({ topicId: id, status: "saved-copy" });
          } else {
            setError("We could not load this article. Check your connection and try again.");
            setLoadState({ topicId: id, status: "error" });
          }
        }
      }
    }
    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [id, retryCount]);

  if (!metadata) {
    return (
      <Page>
        <Text accessibilityRole="header" style={styles.title}>Topic not found</Text>
        <Text style={styles.body}>This link does not match a topic in the library.</Text>
        <Link href="/(tabs)/library" asChild>
          <Pressable accessibilityRole="link" style={styles.aboutLink}><Text style={styles.aboutLinkText}>Browse topics</Text></Pressable>
        </Link>
      </Page>
    );
  }

  const currentArticle = article?.id === id ? article : null;
  const title = currentArticle?.title || metadata.title;
  const isSaved = saved.includes(metadata.id);
  const isCompleted = completed.includes(metadata.id);
  const paragraphs = (currentArticle?.content.overview ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1").trim())
    .filter(Boolean);
  const reviewRecord = currentArticle?.editorialStatus === "reviewed" ? currentArticle.content.editorial_review : undefined;
  const reviewedSources = reviewRecord?.sources ?? [];
  const reviewerDetails = [
    reviewRecord?.reviewed_by ? `Reviewer: ${reviewRecord.reviewed_by}` : undefined,
    reviewRecord?.reviewer_qualification ? `Review background: ${reviewRecord.reviewer_qualification}` : undefined,
    reviewRecord?.reviewed_on ? `Reviewed on: ${reviewRecord.reviewed_on}` : undefined,
  ].filter(Boolean);
  const returnToPreviousScreen = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/library");
  };
  const retryArticle = () => {
    setError("");
    setLoadState({ topicId: id, status: articleRef.current?.id === id ? "checking" : "loading" });
    setRetryCount((current) => current + 1);
  };

  return (
    <Page>
      <Pressable accessibilityRole="button" accessibilityLabel={router.canGoBack() ? "Go back" : "Open the topic library"} onPress={returnToPreviousScreen} style={styles.back}>
        <Text style={styles.backText}>{router.canGoBack() ? "‹  Back" : "‹  Topic library"}</Text>
      </Pressable>
      <Eyebrow>{currentArticle?.domain || metadata.domainTitle}</Eyebrow>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {currentArticle && currentArticle.editorialStatus !== "reviewed" ? (
        <View style={styles.draftNotice}>
          <Text style={styles.draftTitle}>A starting point</Text>
          <Text style={styles.draftBody}>This introduction has not yet completed the library’s source review. Jain communities may explain some topics differently. References appear after we confirm the text, edition, and exact passage.</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <Pressable accessibilityRole="button" disabled={!ready || !canWrite || pending} onPress={() => { void toggleSaved(metadata.id); }} style={[styles.actionButton, (!ready || !canWrite || pending) && styles.disabled]}>
          <Text style={styles.actionText}>{isSaved ? "Remove saved topic" : "Save topic"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={!ready || !canWrite || pending} onPress={() => { void (isCompleted ? clearCompleted(metadata.id) : markCompleted(metadata.id)); }} style={[styles.actionButton, styles.completeButton, (!ready || !canWrite || pending) && styles.disabled]}>
          <Text style={[styles.actionText, styles.completeText]}>{isCompleted ? "Completed" : "Mark complete"}</Text>
        </Pressable>
      </View>
      {storageError ? (
        <View style={styles.storageError}>
          <Text style={styles.storageErrorText}>{storageError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Reload saved topics and reading progress" accessibilityHint="Reads the saved list again without deleting or replacing it." onPress={retryLoad} style={styles.retryButton}>
            <Text style={styles.retryText}>Reload reading list</Text>
          </Pressable>
          <Link href="/(tabs)/about" asChild>
            <Pressable accessibilityRole="link" style={styles.retryButton}><Text style={styles.retryText}>Open About for help</Text></Pressable>
          </Link>
        </View>
      ) : null}

      {availability === "checking" && currentArticle ? (
        <View style={styles.statusCard}>
          <ActivityIndicator color={palette.accent} />
          <Text accessibilityLiveRegion="polite" style={styles.statusText}>Checking for an update. This saved copy may be out of date; you can keep reading while we check.</Text>
        </View>
      ) : null}
      {availability === "saved-copy" && currentArticle ? (
        <View style={styles.statusCard}>
          <View style={styles.statusCopy}>
            <Text accessibilityLiveRegion="polite" style={styles.statusText}>{error}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Try loading this article again" onPress={retryArticle} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      {availability === "cache-unavailable" && currentArticle ? (
        <View style={styles.statusCard}>
          <Text accessibilityLiveRegion="polite" style={styles.statusText}>This article loaded, but its offline copy could not be updated. The next offline visit may show an older copy or none at all.</Text>
        </View>
      ) : null}
      {availability === "loading" ? <View style={styles.loading}><ActivityIndicator color={palette.accent} /><Text style={styles.loadingText}>Loading the article…</Text></View> : null}
      {availability === "error" && !currentArticle ? (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Try loading this article again"
            onPress={retryArticle}
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {paragraphs.length ? paragraphs.map((paragraph, index) => <Text key={index} style={styles.body}>{paragraph}</Text>) : null}
      {availability !== "loading" && availability !== "checking" && currentArticle && paragraphs.length === 0 ? <Text style={styles.body}>More on this topic will be added here.</Text> : null}

      {reviewedSources.length ? (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Sources and further reading</Text>
          <Text style={styles.reviewByline}>
            {reviewerDetails.join(" · ")}
          </Text>
          {reviewedSources.map((source, index) => {
            const details = formatSourceDetails(source);
            return (
              <View key={`${source.title ?? "source"}-${index}`} style={styles.source}>
                {source.url?.startsWith("https://") ? (
                  <Pressable accessibilityRole="link" accessibilityHint="Opens this source in your browser." onPress={() => { void Linking.openURL(source.url!); }} style={styles.sourceLink}>
                    <Text style={styles.sourceTitle}>{source.title || "Untitled source"}</Text>
                  </Pressable>
                ) : <Text style={styles.sourceTitle}>{source.title || "Untitled source"}</Text>}
                {source.author ? <Text style={styles.sourceMeta}>Author: {source.author}</Text> : null}
                {source.transliteration ? <Text style={styles.sourceMeta}>Transliteration: {source.transliteration}</Text> : null}
                {source.translation ? <Text style={styles.sourceMeta}>Translation: {source.translation}</Text> : null}
                {source.notes ? <Text style={styles.sourceMeta}>Notes: {source.notes}</Text> : null}
                {details ? <Text style={styles.sourceMeta}>{details}</Text> : null}
              </View>
            );
          })}
        </View>
      ) : null}

      {currentArticle?.editorialStatus === "reviewed" && currentArticle.content.misconceptions?.length ? (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Common questions</Text>
          {currentArticle.content.misconceptions.map((item, index) => (
            <View key={index} style={styles.question}>
              <Text style={styles.questionTitle}>{item.myth}</Text>
              <Text style={styles.sourceMeta}>{item.reality}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Link href="/(tabs)/about" asChild>
        <Pressable accessibilityRole="link" style={styles.aboutLink}><Text style={styles.aboutLinkText}>About this library  ›</Text></Pressable>
      </Link>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    back: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginBottom: spacing.card },
    backText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 31, lineHeight: 39, marginBottom: 12 },
    body: { color: palette.textPrimary, fontSize: 17, lineHeight: 27, marginTop: 16 },
    draftNotice: { backgroundColor: palette.surfaceMuted, borderRadius: 12, padding: 14, marginBottom: 17 },
    draftTitle: { color: palette.statusDraft, fontWeight: "700", fontSize: 14, marginBottom: 4 },
    draftBody: { color: palette.textSecondary, fontSize: 13, lineHeight: 19 },
    actions: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginBottom: 16 },
    actionButton: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", borderWidth: 1, borderColor: palette.accent, borderRadius: 9, paddingHorizontal: 13, paddingVertical: 10 },
    actionText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    completeButton: { backgroundColor: palette.accent },
    completeText: { color: palette.accentText },
    statusCard: { backgroundColor: palette.surfaceMuted, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 14, flexDirection: "row", alignItems: "center", gap: 10 },
    statusCopy: { flex: 1, alignItems: "flex-start" },
    statusText: { flex: 1, color: palette.textSecondary, fontSize: 13, lineHeight: 20 },
    loading: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 22 },
    loadingText: { color: palette.textSecondary, fontSize: 14 },
    error: { color: palette.destructive, fontSize: 14, lineHeight: 21, paddingVertical: 14 },
    errorBox: { backgroundColor: palette.surfaceDanger, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, marginTop: 10 },
    disabled: { opacity: 0.5 },
    storageError: { backgroundColor: palette.surfaceDanger, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, marginBottom: 13 },
    storageErrorText: { color: palette.destructive, fontSize: 13, lineHeight: 19 },
    retryButton: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingVertical: 7, marginTop: 2 },
    retryText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    section: { borderTopWidth: 1, borderTopColor: palette.divider, marginTop: spacing.section, paddingTop: 17 },
    sectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 23, lineHeight: 29, marginBottom: 10 },
    source: { borderBottomWidth: 1, borderBottomColor: palette.divider, paddingVertical: 13 },
    sourceLink: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center" },
    sourceTitle: { color: palette.accent, fontSize: 15, fontWeight: "700", lineHeight: 21 },
    sourceMeta: { color: palette.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 6 },
    reviewByline: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginBottom: 8 },
    question: { borderBottomWidth: 1, borderBottomColor: palette.divider, paddingVertical: 13 },
    questionTitle: { color: palette.textPrimary, fontWeight: "700", fontSize: 15, lineHeight: 21 },
    aboutLink: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginTop: spacing.section },
    aboutLinkText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
  });
}
