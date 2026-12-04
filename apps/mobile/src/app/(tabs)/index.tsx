import { Link, useFocusEffect, type Href } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import SectionHeading from "../../components/SectionHeading";
import { splitStudyPaths } from "../../components/study-path-sections.mjs";
import TopicRow from "../../components/TopicRow";
import { MIN_TOUCH_TARGET_SIZE } from "../../components/touch-target.mjs";
import { readingPaths, topicsForPath, type ReadingPath } from "../../data/catalog";
import { reflectionForToday, reflectionThemes, type ReflectionThemeId } from "../../data/reflections";
import { loadReflectionThemeChoices } from "../../lib/reflection-reminders";
import { loadStudyHomePreferences } from "../../lib/study-home-preferences";
import { useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

function StudyPathCard({ path, index }: { path: ReadingPath; index: number }) {
  const styles = useThemedStyles(createStyles);
  const href = { pathname: "/path/[pathId]", params: { pathId: path.id } } as Href;
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${path.title}. ${path.description}`}
        accessibilityHint="Opens this optional reading path."
        style={({ pressed }) => [styles.pathCard, pressed && styles.cardPressed]}
      >
        <Text style={styles.pathIndex}>{String(index + 1).padStart(2, "0")}</Text>
        <View style={styles.pathCopy}>
          <Text style={styles.pathTitle}>{path.title}</Text>
          <Text style={styles.pathDescription}>{path.description}</Text>
          <Text style={styles.pathAction}>Open reading path  →</Text>
        </View>
      </Pressable>
    </Link>
  );
}

export default function StudyScreen() {
  const styles = useThemedStyles(createStyles);
  const [showDailyReflection, setShowDailyReflection] = useState(false);
  const [selectedThemes, setSelectedThemes] = useState<ReflectionThemeId[]>([]);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [preferencesError, setPreferencesError] = useState(false);
  const screenIsFocused = useRef(false);
  const [, setTodayKey] = useState(() => new Date().toDateString());
  const { firstPath, morePaths } = splitStudyPaths(readingPaths);
  const firstTopics = firstPath ? topicsForPath(firstPath).slice(0, 3) : [];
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
        <Eyebrow>A learning library</Eyebrow>
        <Text accessibilityRole="header" style={styles.title}>Learn About Jainism</Text>
        <Text style={styles.lead}>
          A calm place to explore Jain teachings, texts, history, and living communities.
        </Text>
        <Link href="/(tabs)/library" asChild>
          <Pressable accessibilityRole="link" style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}>
            <Text style={styles.primaryButtonText}>Browse the library</Text>
            <Text accessibilityElementsHidden style={styles.primaryButtonArrow}>→</Text>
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
        <>
          <SectionHeading eyebrow="Start here" title={firstPath.title} />
          <Text style={styles.pathIntro}>An optional reading route. You can choose any topic at any time.</Text>
          <View style={styles.paths}>
            <StudyPathCard path={firstPath} index={0} />
          </View>
          {firstTopics.length > 0 ? (
            <View style={styles.topicSection}>
              <Eyebrow>Or open one topic</Eyebrow>
              <View style={styles.topicList}>
                {firstTopics.map((topic) => <TopicRow key={topic.id} topic={topic} />)}
              </View>
            </View>
          ) : null}
        </>
      ) : null}

      {morePaths.length > 0 ? (
        <>
          <SectionHeading eyebrow="Explore more" title="Other reading paths" />
          <View style={styles.paths}>
            {morePaths.map((path, index) => <StudyPathCard key={path.id} path={path} index={index + 1} />)}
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
    hero: {
      marginTop: 8,
      marginBottom: 12,
    },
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
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 36, lineHeight: 43, marginTop: 5, marginBottom: 12 },
    lead: { color: palette.textSecondary, fontSize: 16, lineHeight: 24, marginBottom: 12 },
    primaryButton: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 10, paddingRight: 12 },
    primaryButtonText: { color: palette.accent, fontWeight: "700", fontSize: 16 },
    primaryButtonArrow: { color: palette.accent, fontSize: 20, lineHeight: 24 },
    buttonPressed: { opacity: 0.65 },
    paths: { gap: 0 },
    pathIntro: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: -6, marginBottom: 8 },
    pathCard: { flexDirection: "row", alignItems: "flex-start", gap: 14, backgroundColor: "transparent", borderBottomWidth: 1, borderBottomColor: palette.divider, paddingVertical: 19, paddingHorizontal: 4, minHeight: 92 },
    cardPressed: { backgroundColor: palette.surfaceMuted, borderRadius: 8 },
    pathIndex: { color: palette.accentWarm, fontFamily: "serif", fontSize: 20, paddingTop: 2 },
    pathCopy: { flex: 1 },
    pathTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 20, lineHeight: 26 },
    pathDescription: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 6 },
    pathAction: { color: palette.accent, fontSize: 14, fontWeight: "700", marginTop: 12 },
    topicList: { overflow: "hidden" },
    topicSection: { marginTop: spacing.card },
    notice: { marginTop: spacing.section, backgroundColor: palette.surfaceMuted, borderRadius: 14, padding: 16 },
    noticeTitle: { color: palette.textPrimary, fontWeight: "700", fontSize: 15, marginBottom: 6 },
    noticeText: { color: palette.textSecondary, fontSize: 13, lineHeight: 20 },
  });
}
