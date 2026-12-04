import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import { topicById } from "../../data/catalog";
import { fetchTopic, getCachedTopic, type TopicArticle } from "../../lib/content";
import { useReadingState } from "../../lib/reading-state";
import { useAppPalette, useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

export default function TopicScreen() {
  const palette = useAppPalette();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const id = Array.isArray(topicId) ? topicId[0] : topicId;
  const metadata = topicById.get(id ?? "");
  const { saved, completed, ready, canWrite, pending, storageError, retryLoad, toggleSaved, markCompleted, clearCompleted } = useReadingState();
  const [article, setArticle] = useState<TopicArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function load() {
      const cached = id ? await getCachedTopic(id) : null;
      if (active && cached) {
        setArticle(cached);
        setOffline(true);
        setLoading(false);
      }
      if (!id) {
        setError("This topic could not be found.");
        setLoading(false);
        return;
      }
      try {
        const fresh = await fetchTopic(id, { signal: controller.signal });
        if (active) {
          setArticle(fresh);
          setOffline(false);
          setError("");
        }
      } catch {
        if (active && !controller.signal.aborted && !cached) setError("We could not load this article. Check your connection and try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [id, retryCount]);

  if (!metadata) {
    return <Page><Text style={styles.title}>Topic not found</Text><Text style={styles.body}>This topic is not in the library index.</Text></Page>;
  }

  const title = article?.title || metadata.title;
  const isSaved = saved.includes(metadata.id);
  const isCompleted = completed.includes(metadata.id);
  const paragraphs = (article?.content.overview ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1").trim())
    .filter(Boolean);
  const reviewRecord = article?.editorialStatus === "reviewed" ? article.content.editorial_review : undefined;
  const reviewedSources = reviewRecord?.sources ?? [];
  const returnToPreviousScreen = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/library");
  };

  return (
    <Page>
      <Pressable accessibilityRole="button" onPress={returnToPreviousScreen} style={styles.back}>
        <Text style={styles.backText}>{router.canGoBack() ? "‹  Back" : "‹  Topic library"}</Text>
      </Pressable>
      <Eyebrow>{article?.domain || metadata.domainTitle}</Eyebrow>
      <Text style={styles.title}>{title}</Text>
      {article && article.editorialStatus !== "reviewed" ? (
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

      {offline ? <Text style={styles.offline}>Showing the saved copy on this device. We’ll refresh it when you’re online.</Text> : null}
      {loading && !article ? <View style={styles.loading}><ActivityIndicator color={palette.accent} /><Text style={styles.loadingText}>Loading the article…</Text></View> : null}
      {error && !article ? (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={() => {
              setError("");
              setLoading(true);
              setRetryCount((current) => current + 1);
            }}
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {paragraphs.length ? paragraphs.map((paragraph, index) => <Text key={index} style={styles.body}>{paragraph}</Text>) : null}
      {!loading && article && paragraphs.length === 0 ? <Text style={styles.body}>More on this topic will be added here.</Text> : null}

      {reviewedSources.length ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sources and further reading</Text>
          <Text style={styles.reviewByline}>
            Reviewed by {reviewRecord?.reviewed_by} · {reviewRecord?.reviewer_qualification} · Review date: {reviewRecord?.reviewed_on}
          </Text>
          {reviewedSources.map((source, index) => (
            <View key={`${source.title ?? "source"}-${index}`} style={styles.source}>
              {source.url?.startsWith("https://") ? (
                <Pressable accessibilityRole="link" onPress={() => { void Linking.openURL(source.url!); }}>
                  <Text style={styles.sourceTitle}>{source.title || "Untitled source"}</Text>
                </Pressable>
              ) : <Text style={styles.sourceTitle}>{source.title || "Untitled source"}</Text>}
              {source.author ? <Text style={styles.sourceMeta}>{source.author}</Text> : null}
              {source.transliteration ? <Text style={styles.sourceMeta}>{source.transliteration}</Text> : null}
              {source.translation ? <Text style={styles.sourceMeta}>{source.translation}</Text> : null}
              {source.notes ? <Text style={styles.sourceMeta}>{source.notes}</Text> : null}
              <Text style={styles.sourceMeta}>{[source.source_type, source.tradition, source.edition, source.translator, source.locator].filter(Boolean).join(" · ")}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {article?.editorialStatus === "reviewed" && article.content.misconceptions?.length ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Common questions</Text>
          {article.content.misconceptions.map((item, index) => (
            <View key={index} style={styles.question}>
              <Text style={styles.questionTitle}>{item.myth}</Text>
              <Text style={styles.sourceMeta}>{item.reality}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Link href="/(tabs)/about" style={styles.aboutLink}>About this library  ›</Link>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    back: { alignSelf: "flex-start", paddingVertical: 5, marginBottom: spacing.card },
    backText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 31, lineHeight: 39, marginBottom: 12 },
    body: { color: palette.textPrimary, fontSize: 17, lineHeight: 27, marginTop: 16 },
    draftNotice: { backgroundColor: palette.surfaceMuted, borderRadius: 12, padding: 14, marginBottom: 17 },
    draftTitle: { color: palette.statusDraft, fontWeight: "700", fontSize: 14, marginBottom: 4 },
    draftBody: { color: palette.textSecondary, fontSize: 13, lineHeight: 19 },
    actions: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginBottom: 16 },
    actionButton: { borderWidth: 1, borderColor: palette.accent, borderRadius: 9, paddingHorizontal: 13, paddingVertical: 10 },
    actionText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    completeButton: { backgroundColor: palette.accent },
    completeText: { color: palette.accentText },
    offline: { color: palette.textSecondary, backgroundColor: palette.surfaceMuted, borderRadius: 9, padding: 10, fontSize: 12, lineHeight: 18 },
    loading: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 22 },
    loadingText: { color: palette.textSecondary, fontSize: 14 },
    error: { color: palette.destructive, fontSize: 14, lineHeight: 21, paddingVertical: 14 },
    errorBox: { backgroundColor: palette.surfaceDanger, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, marginTop: 10 },
    disabled: { opacity: 0.5 },
    storageError: { backgroundColor: palette.surfaceDanger, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, marginBottom: 13 },
    storageErrorText: { color: palette.destructive, fontSize: 13, lineHeight: 19 },
    retryButton: { alignSelf: "flex-start", paddingVertical: 7, marginTop: 2 },
    retryText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    section: { borderTopWidth: 1, borderTopColor: palette.divider, marginTop: spacing.section, paddingTop: 17 },
    sectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 23, lineHeight: 29, marginBottom: 10 },
    source: { borderBottomWidth: 1, borderBottomColor: palette.divider, paddingVertical: 13 },
    sourceTitle: { color: palette.accent, fontSize: 15, fontWeight: "700", lineHeight: 21 },
    sourceMeta: { color: palette.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 6 },
    reviewByline: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginBottom: 8 },
    question: { borderBottomWidth: 1, borderBottomColor: palette.divider, paddingVertical: 13 },
    questionTitle: { color: palette.textPrimary, fontWeight: "700", fontSize: 15, lineHeight: 21 },
    aboutLink: { color: palette.accent, fontSize: 14, fontWeight: "700", marginTop: spacing.section },
  });
}
