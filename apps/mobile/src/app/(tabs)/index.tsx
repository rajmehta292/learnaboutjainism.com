import { Link, useFocusEffect, type Href } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import SectionHeading from "../../components/SectionHeading";
import TopicRow from "../../components/TopicRow";
import { MIN_TOUCH_TARGET_SIZE } from "../../components/touch-target.mjs";
import { readingPaths, topicsForPath, type ReadingPath } from "../../data/catalog";
import { reflectionForToday, reflectionThemes, type ReflectionThemeId } from "../../data/reflections";
import { loadReflectionThemeChoices } from "../../lib/reflection-reminders";
import { loadStudyHomePreferences } from "../../lib/study-home-preferences";
import { useAppPalette, useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

function OtherPathRow({ path }: { path: ReadingPath }) {
  const palette = useAppPalette();
  const styles = useThemedStyles(createStyles);
  const href = { pathname: "/path/[pathId]", params: { pathId: path.id } } as Href;

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${path.title}. ${path.description}`}
        accessibilityHint="Opens this reading path."
        style={({ pressed }) => [styles.otherPathRow, pressed && styles.rowPressed]}
      >
        <View style={styles.otherPathCopy}>
          <Text style={styles.otherPathTitle}>{path.title}</Text>
          <Text style={styles.otherPathDescription}>{path.description}</Text>
        </View>
        <SymbolView
          name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
          size={18}
          tintColor={palette.accentWarm}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </Pressable>
    </Link>
  );
}

export default function StudyScreen() {
  const palette = useAppPalette();
  const styles = useThemedStyles(createStyles);
  const [showDailyReflection, setShowDailyReflection] = useState(false);
  const [selectedThemes, setSelectedThemes] = useState<ReflectionThemeId[]>([]);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [preferencesError, setPreferencesError] = useState(false);
  const screenIsFocused = useRef(false);
  const [, setTodayKey] = useState(() => new Date().toDateString());
  const [firstPath, ...morePaths] = readingPaths;
  const pathTopics = firstPath ? topicsForPath(firstPath) : [];
  const firstTopics = pathTopics.slice(0, 3);
  const pathTopicCount = pathTopics.length;
  const reflection = reflectionForToday(
    selectedThemes.length ? selectedThemes : reflectionThemes.map((theme) => theme.id),
  );

  const refreshPreferences = useCallback(async (isActive: () => boolean = () => true) => {
    try {
      const home = await loadStudyHomePreferences();
      const themes = home.showDailyReflection ? await loadReflectionThemeChoices() : [];
      if (!isActive()) return;
      setShowDailyReflection(home.showDailyReflection);
      setSelectedThemes(themes);
      setPreferencesError(false);
    } catch {
      if (isActive()) setPreferencesError(true);
    } finally {
      if (isActive()) setPreferencesReady(true);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    screenIsFocused.current = true;
    void refreshPreferences(() => screenIsFocused.current);
    return () => {
      screenIsFocused.current = false;
    };
  }, [refreshPreferences]));

  function retryPreferences() {
    setPreferencesReady(false);
    setPreferencesError(false);
    void refreshPreferences(() => screenIsFocused.current);
  }

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") setTodayKey(new Date().toDateString());
    });
    return () => subscription.remove();
  }, []);

  return (
    <Page>
      <View style={styles.hero}>
        <Text accessibilityRole="header" style={styles.title}>Learn About Jainism</Text>
        <Text style={styles.lead}>
          Choose a topic to explore, or follow a short guided path through the basics.
        </Text>
        <Link href="/(tabs)/library" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityHint="Opens all subjects and topics in the library."
            style={({ pressed }) => [styles.browseButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.browseButtonText}>Browse all topics</Text>
            <SymbolView
              name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }}
              size={18}
              tintColor={palette.accent}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
          </Pressable>
        </Link>
      </View>

      {preferencesReady && !preferencesError && showDailyReflection ? (
        <View style={styles.dailyReflection}>
          <Text style={styles.dailyEyebrow}>A thought for today · {reflectionThemes.find((theme) => theme.id === reflection.theme)?.label}</Text>
          <Text style={styles.dailyTitle}>{reflection.title}</Text>
          <Text style={styles.dailyPrompt}>{reflection.prompt}</Text>
          <Link href="/(tabs)/reflect" asChild>
            <Pressable accessibilityRole="link" style={styles.dailyAction}>
              <Text style={styles.dailyActionText}>Open today&apos;s reflection and sources  →</Text>
            </Pressable>
          </Link>
          <Text style={styles.dailyNote}>An invitation to consider, not an instruction.</Text>
        </View>
      ) : null}

      {preferencesReady && preferencesError ? (
        <View style={styles.preferenceNotice}>
          <Text accessibilityRole="status" style={styles.preferenceNoticeText}>Today&apos;s reflection choice could not be read from this device. Nothing was changed.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Try loading the Study-screen reflection again" onPress={retryPreferences} style={styles.preferenceAction}>
            <Text style={styles.preferenceActionText}>Try again</Text>
          </Pressable>
          <Link href="/(tabs)/reflect" asChild>
            <Pressable accessibilityRole="link" style={styles.preferenceAction}>
              <Text style={styles.preferenceActionText}>Open Reflect to review the choices</Text>
            </Pressable>
          </Link>
        </View>
      ) : null}

      {firstPath ? (
        <View style={styles.guidedCard}>
          <Eyebrow>Guided start</Eyebrow>
          <Text accessibilityRole="header" style={styles.pathTitle}>{firstPath.title}</Text>
          <Text style={styles.pathDescription}>{firstPath.description}</Text>
          {firstTopics.length > 0 ? (
            <>
              <Text style={styles.topicCount}>{pathTopicCount} topics in this path</Text>
              <View style={styles.topicList}>
                {firstTopics.map((topic) => <TopicRow key={topic.id} topic={topic} showDomain={false} />)}
              </View>
              <Link href={{ pathname: "/path/[pathId]", params: { pathId: firstPath.id } } as Href} asChild>
                <Pressable accessibilityRole="link" style={({ pressed }) => [styles.pathAction, pressed && styles.buttonPressed]}>
                  <Text style={styles.pathActionText}>View all {pathTopicCount} topics in this path</Text>
                  <Text style={styles.pathActionArrow} accessibilityElementsHidden>→</Text>
                </Pressable>
              </Link>
            </>
          ) : (
            <View style={styles.pathFallback}>
              <Text style={styles.pathFallbackText}>The topic preview is unavailable right now. You can still browse every topic in the library.</Text>
              <Link href="/(tabs)/library" asChild>
                <Pressable accessibilityRole="link" style={styles.pathFallbackAction}>
                  <Text style={styles.pathActionText}>Browse all topics</Text>
                  <Text style={styles.pathActionArrow} accessibilityElementsHidden>→</Text>
                </Pressable>
              </Link>
            </View>
          )}
        </View>
      ) : null}

      {morePaths.length > 0 ? (
        <>
          <SectionHeading title="More reading paths" />
          <View style={styles.otherPaths}>
            {morePaths.map((path) => <OtherPathRow key={path.id} path={path} />)}
          </View>
        </>
      ) : null}

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Learn with care</Text>
        <Text style={styles.noticeText}>
          Jain traditions have rich and varied teachings. Explore different sources and communities as you learn; for personal practice, seek guidance from a teacher you trust.
        </Text>
      </View>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    hero: { marginTop: 8, marginBottom: 8 },
    dailyReflection: { backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 16, padding: 18, marginTop: spacing.section, marginBottom: spacing.section },
    dailyEyebrow: { color: palette.accent, fontSize: 12, fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase" },
    dailyTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 22, lineHeight: 28, marginTop: 8 },
    dailyPrompt: { color: palette.textPrimary, fontSize: 16, lineHeight: 24, marginTop: 8 },
    dailyAction: { alignSelf: "flex-start", justifyContent: "center", minHeight: MIN_TOUCH_TARGET_SIZE, marginTop: 5 },
    dailyActionText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    dailyNote: { color: palette.textSecondary, fontSize: 12, lineHeight: 18 },
    preferenceNotice: { marginTop: spacing.section, backgroundColor: palette.surfaceMuted, borderRadius: 14, padding: 16 },
    preferenceNoticeText: { color: palette.textPrimary, fontSize: 14, lineHeight: 21 },
    preferenceAction: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingVertical: 8, paddingRight: 8 },
    preferenceActionText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 36, lineHeight: 43, marginTop: 5, marginBottom: 10 },
    lead: { color: palette.textSecondary, fontSize: 16, lineHeight: 24, marginBottom: 12 },
    browseButton: { minHeight: MIN_TOUCH_TARGET_SIZE, width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderColor: palette.outline, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: palette.surface },
    browseButtonText: { color: palette.accent, fontSize: 16, fontWeight: "700" },
    buttonPressed: { opacity: 0.68 },
    guidedCard: { backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 18, padding: 16, marginTop: spacing.card },
    pathTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 24, lineHeight: 31, marginTop: -3 },
    pathDescription: { color: palette.textSecondary, fontSize: 15, lineHeight: 22, marginTop: 7 },
    topicCount: { color: palette.textSecondary, fontSize: 13, fontWeight: "600", marginTop: 14 },
    topicList: { marginTop: 4 },
    pathAction: { minHeight: MIN_TOUCH_TARGET_SIZE, borderTopWidth: 1, borderTopColor: palette.divider, marginTop: 4, paddingHorizontal: 8, paddingVertical: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    pathActionText: { color: palette.accent, fontSize: 15, lineHeight: 22, fontWeight: "700", flexShrink: 1 },
    pathActionArrow: { color: palette.accent, fontSize: 20, lineHeight: 24 },
    pathFallback: { backgroundColor: palette.surfaceMuted, borderRadius: 12, marginTop: 14, padding: 12 },
    pathFallbackText: { color: palette.textPrimary, fontSize: 14, lineHeight: 21 },
    pathFallbackAction: { minHeight: MIN_TOUCH_TARGET_SIZE, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    otherPaths: { marginTop: -4 },
    otherPathRow: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: palette.divider },
    otherPathCopy: { flex: 1, minWidth: 0 },
    otherPathTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 18, lineHeight: 24 },
    otherPathDescription: { color: palette.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 4 },
    rowPressed: { backgroundColor: palette.surfaceMuted, borderRadius: 8 },
    notice: { marginTop: spacing.section, backgroundColor: palette.surfaceMuted, borderRadius: 14, padding: 16 },
    noticeTitle: { color: palette.textPrimary, fontWeight: "700", fontSize: 15, marginBottom: 6 },
    noticeText: { color: palette.textSecondary, fontSize: 13, lineHeight: 20 },
  });
}
