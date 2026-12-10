import { Link } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, Linking, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import Eyebrow from "../../components/Eyebrow";
import Page from "../../components/Page";
import { MIN_TOUCH_TARGET_SIZE } from "../../components/touch-target.mjs";
import { reflectionForToday, reflectionThemes, reflectionsForThemes } from "../../data/reflections";
import {
  applyReflectionReminderSettings,
  emptyReminderSettings,
  loadReflectionReminderSettings,
  requestReflectionNotificationPermission,
  type ReflectionReminderSettings,
} from "../../lib/reflection-reminders";
import { loadStudyHomePreferences, saveStudyHomePreferences } from "../../lib/study-home-preferences";
import { nextReflectionChoiceId } from "../../lib/reflection-choice-model.mjs";
import { adjustClockTime, formatClockTime, toggleSelection } from "../../lib/reflection-form-model.mjs";
import { useAppPalette, useThemedStyles, spacing, type AppPalette } from "../../lib/theme";

const weekdays = [
  { id: 1, short: "Sun", full: "Sunday" },
  { id: 2, short: "Mon", full: "Monday" },
  { id: 3, short: "Tue", full: "Tuesday" },
  { id: 4, short: "Wed", full: "Wednesday" },
  { id: 5, short: "Thu", full: "Thursday" },
  { id: 6, short: "Fri", full: "Friday" },
  { id: 7, short: "Sat", full: "Saturday" },
];

function openReflectionSource(url: string) {
  void Linking.openURL(url).catch(() => {
    Alert.alert("Could not open this source", "Check your connection or try the source link again later.");
  });
}

export default function ReflectScreen() {
  const palette = useAppPalette();
  const styles = useThemedStyles(createStyles);
  const [settings, setSettings] = useState<ReflectionReminderSettings>(emptyReminderSettings);
  const [draft, setDraft] = useState<ReflectionReminderSettings>(emptyReminderSettings);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [showDailyReflectionOnStudy, setShowDailyReflectionOnStudy] = useState(false);
  const [savingHomePreference, setSavingHomePreference] = useState(false);
  const [homePreferenceReady, setHomePreferenceReady] = useState(false);
  const [homePreferenceError, setHomePreferenceError] = useState(false);
  const [homePreferenceAttempt, setHomePreferenceAttempt] = useState(0);
  const homePreferenceSaveInFlight = useRef(false);
  const saveInFlight = useRef(false);
  const [message, setMessage] = useState("");
  const [chosenReflectionId, setChosenReflectionId] = useState<string | null>(null);
  const canEdit = ready && !loadError && !saving;
  const canEditReminder = canEdit && Platform.OS !== "web";

  useEffect(() => {
    let active = true;
    void loadReflectionReminderSettings().then((value) => {
      if (!active) return;
      setSettings(value);
      setDraft(value);
      setReady(true);
    }).catch(() => {
      if (active) {
        setLoadError(true);
        setReady(true);
      }
    });
    return () => { active = false; };
  }, [loadAttempt]);

  useEffect(() => {
    let active = true;
    void loadStudyHomePreferences().then((home) => {
      if (!active) return;
      setShowDailyReflectionOnStudy(home.showDailyReflection);
      setHomePreferenceReady(true);
    }).catch(() => {
      if (!active) return;
      setHomePreferenceError(true);
      setHomePreferenceReady(true);
    });
    return () => { active = false; };
  }, [homePreferenceAttempt]);

  const selectedThemes = draft.themes.length ? draft.themes : reflectionThemes.map((theme) => theme.id);
  const promptChoices = reflectionsForThemes(selectedThemes);
  const defaultReflection = reflectionForToday(selectedThemes);
  const reflection = promptChoices.find((choice) => choice.id === chosenReflectionId) ?? defaultReflection;
  const showReflection = ready && !loadError;

  function chooseAnotherReflection() {
    setChosenReflectionId((current) => nextReflectionChoiceId(current ?? reflection.id, promptChoices));
  }

  function changeTime(deltaMinutes: number) {
    const nextTime = adjustClockTime(draft.hour, draft.minute, deltaMinutes);
    setDraft((value) => ({ ...value, ...nextTime }));
  }

  async function save() {
    if (!ready || loadError || saving || saveInFlight.current) return;
    saveInFlight.current = true;
    setSaving(true);
    setMessage("");
    try {
      if (Platform.OS !== "web" && draft.enabled) {
        if (draft.weekdays.length === 0 || (!draft.reflectionReminder && !draft.samayikaReminder)) {
          setMessage("Choose at least one day and one kind of reminder first.");
          return;
        }
        let permission: Awaited<ReturnType<typeof requestReflectionNotificationPermission>>;
        try {
          permission = await requestReflectionNotificationPermission();
        } catch {
          setMessage("We could not check notification permission. Your reminder schedule has not changed. Please try again.");
          return;
        }
        if (permission === "unavailable") {
          setMessage("Device reminders are available in the iPhone, iPad, and Android apps.");
          return;
        }
        if (permission === "denied") {
          Alert.alert(
            "Notifications are turned off",
            "You can allow reminders in your device settings. Your chosen schedule has not been activated.",
            [
              { text: "Not now", style: "cancel" },
              {
                text: "Open Settings",
                onPress: () => {
                  void Linking.openSettings().catch(() => {
                    setMessage("Device settings could not be opened. Your reminder schedule has not changed.");
                  });
                },
              },
            ],
          );
          return;
        }
      }

      const result = await applyReflectionReminderSettings(draft, settings);
      setSettings(result.settings);
      setDraft(result.settings);
      setMessage(result.cleanupPending
        ? "Your choice is saved. The device will finish clearing the previous schedule."
        : result.settings.enabled ? "Your reminder choices are saved on this device." : "Your reflection reminders are off.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your reminder choice could not be saved.");
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  }

  async function updateStudyHomePreference(showDailyReflection: boolean) {
    if (homePreferenceSaveInFlight.current) return;
    homePreferenceSaveInFlight.current = true;
    setSavingHomePreference(true);
    setMessage("");
    try {
      const saved = await saveStudyHomePreferences({ showDailyReflection });
      setShowDailyReflectionOnStudy(saved.showDailyReflection);
      setMessage(saved.showDailyReflection
        ? "Today's reflection will appear on the Study screen on this device."
        : "Today's reflection has been removed from the Study screen.");
    } catch {
      setMessage("This display choice could not be saved. Your previous choice is still in place.");
    } finally {
      homePreferenceSaveInFlight.current = false;
      setSavingHomePreference(false);
    }
  }

  function reloadStudyHomePreference() {
    setHomePreferenceReady(false);
    setHomePreferenceError(false);
    setHomePreferenceAttempt((attempt) => attempt + 1);
  }

  return (
    <Page>
      <Eyebrow>Reflection and reminders</Eyebrow>
      <Text accessibilityRole="header" style={styles.title}>Reflect</Text>
      <Text style={styles.intro}>Reflect has three separate choices: which questions you see, whether one appears on Study, and whether your phone reminds you. Reminders start off. Nothing is scheduled until you turn them on and save.</Text>

      <Text accessibilityRole="header" style={styles.subhead}>1. Choose prompt themes</Text>
      <Text style={styles.helper}>Themes filter the contemporary questions shown here. Save your choices below if you want to keep them. Themes never choose a religious practice or schedule a reminder.</Text>
      <View style={styles.themeList}>
        {reflectionThemes.map((theme) => {
          const selected = draft.themes.includes(theme.id);
          return (
            <Pressable
              key={theme.id}
              accessibilityRole="checkbox"
              accessibilityLabel={`${theme.label}: ${theme.description}`}
              accessibilityState={{ checked: selected }}
              disabled={!canEdit}
              onPress={() => { setDraft((value) => ({ ...value, themes: toggleSelection(value.themes, theme.id) })); setMessage(""); }}
              style={[styles.themeChoice, selected && styles.choiceSelected, !canEdit && styles.disabled]}
            >
              <View style={styles.themeCopy}>
                <Text style={[styles.themeTitle, selected && styles.choiceTextSelected]}>{theme.label}</Text>
                <Text style={[styles.themeDescription, selected && styles.choiceTextSelected]}>{theme.description}</Text>
              </View>
              <Text style={[styles.checkmark, selected && styles.choiceTextSelected]}>{selected ? "✓" : "○"}</Text>
            </Pressable>
          );
        })}
      </View>

      {showReflection ? <View style={styles.reflectionCard}>
        <Text style={styles.cardEyebrow}>Reflection · {reflectionThemes.find((theme) => theme.id === reflection.theme)?.label}</Text>
        <Text style={styles.reflectionTitle}>{reflection.title}</Text>
        <Text style={styles.prompt}>{reflection.prompt}</Text>
        <Text style={styles.context}>{reflection.context}</Text>
        {promptChoices.length > 1 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Show another reflection prompt" accessibilityHint="Cycles through the source-linked prompts in the selected themes." onPress={chooseAnotherReflection} style={styles.sourceLink}>
            <Text style={styles.sourceLinkText}>Choose another prompt ({promptChoices.length} available)</Text>
          </Pressable>
        ) : (
          <Text style={styles.promptChoiceHint}>Choose another theme above to see more prompt options.</Text>
        )}
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Open source: ${reflection.sourceTitle}`}
          onPress={() => openReflectionSource(reflection.sourceUrl)}
          style={styles.sourceLink}
        >
          <Text style={styles.sourceLinkText}>Read a source · {reflection.sourceTitle}  ↗</Text>
        </Pressable>
        <Link href={{ pathname: "/topic/[topicId]", params: { topicId: reflection.topicId } }} asChild>
          <Pressable accessibilityRole="link" style={styles.topicLink}>
            <Text style={styles.topicLinkText}>{reflection.topicLabel}  ›</Text>
          </Pressable>
        </Link>
        <Link href={{ pathname: "/(tabs)/journal", params: { reflectionId: reflection.id } }} asChild>
          <Pressable accessibilityRole="link" style={styles.journalLink}>
            <Text style={styles.journalLinkTitle}>Write about this question</Text>
            <Text style={styles.journalLinkArrow}>›</Text>
          </Pressable>
        </Link>
        <Text style={styles.journalLinkHint}>The question appears above your writing and stays separate from it.</Text>
      </View> : null}

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>A starting point, not an instruction</Text>
        <Text style={styles.noticeText}>Each question is a contemporary reflection linked to a reading. It is not a scriptural quotation, a vow, or a measure of anyone&apos;s practice.</Text>
      </View>

      <Text accessibilityRole="header" style={styles.sectionTitle}>2. Show a prompt on Study</Text>
      {!homePreferenceReady && !homePreferenceError ? <Text accessibilityRole="status" style={styles.helper}>Checking your saved display choice…</Text> : null}
      {homePreferenceError ? (
        <View style={styles.recoveryCard}>
          <Text accessibilityRole="status" style={styles.noticeText}>Your saved Study-screen choice could not be read. It has not been changed. Reload it before making a change.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Reload the saved Study-screen choice" onPress={reloadStudyHomePreference} style={styles.recoveryButton}>
            <Text style={styles.recoveryButtonText}>Reload display choice</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.settingCard}>
        <View style={styles.switchRow}>
          <View style={styles.switchCopy}>
            <Text style={styles.settingTitle}>Show a prompt on the Study screen</Text>
            <Text style={styles.settingDescription}>The prompt stays available here in Reflect. This adds a card to Study and saves as soon as you switch it on.</Text>
          </View>
          <Switch
            accessibilityLabel="Show today's reflection on the Study screen"
            value={showDailyReflectionOnStudy}
            onValueChange={(value) => { void updateStudyHomePreference(value); }}
            disabled={!homePreferenceReady || homePreferenceError || savingHomePreference}
            trackColor={{ false: palette.divider, true: palette.accent }}
          />
        </View>
        <Text style={styles.privacyNote}>The Study card uses your saved themes. Saving themes below changes which questions it can show. This choice never schedules a phone reminder or tracks whether you read it.</Text>
      </View>

      <Text accessibilityRole="header" style={styles.sectionTitle}>3. Phone reminders (optional)</Text>
      <Text style={styles.helper}>These are separate from the questions on Reflect and the Study card. Choose what to be reminded about, then set days and time. Both types share the days and time selected here. The app checks or requests notification permission only when you switch reminders on and save; opening this screen does not ask.</Text>

      {loadError ? (
        <View style={styles.recoveryCard}>
          <Text accessibilityRole="status" style={styles.noticeText}>Saved reminder choices could not be read. Your existing schedule has not been changed. Reload them before making changes.</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reload saved reminder choices"
            accessibilityHint="Tries to read your saved choices again. It does not change or cancel scheduled reminders."
            disabled={!ready}
            onPress={() => {
              setReady(false);
              setLoadError(false);
              setLoadAttempt((attempt) => attempt + 1);
            }}
            style={({ pressed }) => [styles.recoveryButton, pressed && styles.savePressed, !ready && styles.disabled]}
          >
            <Text style={styles.recoveryButtonText}>Reload saved choices</Text>
          </Pressable>
          <Link href="/(tabs)/about" asChild>
            <Pressable accessibilityRole="link" accessibilityLabel="Open About for help with reminders" style={styles.recoveryHelpLink}>
              <Text style={styles.recoveryHelpText}>Open About for help</Text>
            </Pressable>
          </Link>
        </View>
      ) : !ready ? <Text accessibilityRole="status" style={styles.status}>Loading your saved reminder choices…</Text> : null}

      <View style={styles.settingCard}>
        <View style={styles.switchRow}>
          <View style={styles.switchCopy}>
            <Text style={styles.settingTitle}>Send phone reminders</Text>
            <Text style={styles.settingDescription}>One general notification at the days and time you choose.</Text>
          </View>
          <Switch
            accessibilityLabel="Turn phone reminders on or off"
            value={draft.enabled}
            onValueChange={(enabled) => { setDraft((value) => ({ ...value, enabled })); setMessage(""); }}
            disabled={!canEditReminder}
            trackColor={{ false: palette.divider, true: palette.accent }}
          />
        </View>
      <Text style={styles.privacyNote}>The lock-screen message stays general. Your reminder choices, themes, practice label, and schedule stay on this device and are not sent to the website.</Text>
      </View>

      <Text accessibilityRole="header" style={styles.subhead}>Time</Text>
      <View style={styles.timeCard}>
        <Pressable accessibilityRole="button" accessibilityLabel="Set reminder 15 minutes earlier" disabled={!canEditReminder} onPress={() => changeTime(-15)} style={[styles.timeAdjust, !canEditReminder && styles.disabled]}>
          <Text style={styles.timeAdjustText}>− 15 min</Text>
        </Pressable>
        <Text accessibilityLabel={`Reminder time ${formatClockTime(draft.hour, draft.minute)}`} style={styles.time}>{formatClockTime(draft.hour, draft.minute)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Set reminder 15 minutes later" disabled={!canEditReminder} onPress={() => changeTime(15)} style={[styles.timeAdjust, !canEditReminder && styles.disabled]}>
          <Text style={styles.timeAdjustText}>+ 15 min</Text>
        </Pressable>
      </View>
      <Text style={styles.footnote}>The time follows your device&apos;s local time zone. Delivery can vary with device power-saving settings.</Text>

      <Text accessibilityRole="header" style={styles.subhead}>Days</Text>
      <View style={styles.choiceRow}>
        {weekdays.map((day) => {
          const selected = draft.weekdays.includes(day.id);
          return (
            <Pressable
              key={day.id}
              accessibilityRole="checkbox"
              accessibilityLabel={day.full}
              accessibilityState={{ checked: selected }}
              disabled={!canEditReminder}
              onPress={() => { setDraft((value) => ({ ...value, weekdays: toggleSelection(value.weekdays, day.id).sort((a, b) => a - b) })); setMessage(""); }}
              style={[styles.dayChoice, selected && styles.choiceSelected, !canEditReminder && styles.disabled]}
            >
              <Text style={[styles.dayText, selected && styles.choiceTextSelected]}>{day.short}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text accessibilityRole="header" style={styles.subhead}>What should a reminder be for?</Text>
      <View style={styles.settingCard}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel="Remind me about a daily reflection prompt"
          accessibilityHint="Uses your selected themes to shape the prompt. It does not choose or prescribe a Jain practice."
          accessibilityState={{ checked: draft.reflectionReminder }}
          disabled={!canEditReminder}
          onPress={() => { setDraft((value) => ({ ...value, reflectionReminder: !value.reflectionReminder })); setMessage(""); }}
          style={[styles.switchRow, !canEditReminder && styles.disabled]}
        >
          <View style={styles.switchCopy}>
            <Text style={styles.settingTitle}>A daily reflection prompt</Text>
            <Text style={styles.settingDescription}>A general reminder to open a contemporary, source-linked question.</Text>
          </View>
          <Text style={styles.checkmark}>{draft.reflectionReminder ? "✓" : "○"}</Text>
        </Pressable>
        <View style={styles.choiceDivider} />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel="Remind me about a practice I choose"
          accessibilityHint="Adds a general local reminder for your own practice, such as Sāmāyika or Samayik."
          accessibilityState={{ checked: draft.samayikaReminder }}
          disabled={!canEditReminder}
          onPress={() => { setDraft((value) => ({ ...value, samayikaReminder: !value.samayikaReminder })); setMessage(""); }}
          style={[styles.switchRow, !canEditReminder && styles.disabled]}
        >
          <View style={styles.switchCopy}>
            <Text style={styles.settingTitle}>A practice I choose</Text>
            <Text style={styles.settingDescription}>Set one reminder for a practice you already follow, such as Sāmāyika / Samayik. Its optional name stays private.</Text>
          </View>
          <Text style={styles.checkmark}>{draft.samayikaReminder ? "✓" : "○"}</Text>
        </Pressable>
        {draft.samayikaReminder ? (
          <>
            <Text style={styles.fieldLabel}>Name this reminder (optional)</Text>
            <TextInput
              accessibilityLabel="Optional name for the practice reminder"
              value={draft.practiceLabel}
              onChangeText={(practiceLabel) => { setDraft((value) => ({ ...value, practiceLabel })); setMessage(""); }}
              maxLength={60}
              placeholder="For example, Sāmāyika / Samayik"
              editable={canEditReminder}
              style={styles.practiceInput}
            />
            <Text style={styles.privacyNote}>Choose the practice and guidance that fit your tradition. This app does not prescribe a ritual or duration. The name stays on this device and is never shown in the notification.</Text>
          </>
        ) : null}
      </View>

      <Pressable accessibilityRole="button" accessibilityState={{ busy: saving, disabled: !canEdit || Platform.OS === "web" }} onPress={() => { void save(); }} disabled={!canEdit || Platform.OS === "web"} style={({ pressed }) => [styles.saveButton, (pressed || saving) && styles.savePressed, (!canEdit || Platform.OS === "web") && styles.disabled]}>
        <Text style={styles.saveButtonText}>{saving ? "Saving…" : draft.enabled ? "Save reminder choices" : "Save reflection choices"}</Text>
      </Pressable>
      {message ? <Text accessibilityRole="status" style={styles.status}>{message}</Text> : null}
      {Platform.OS === "web" ? <Text style={styles.footnote}>Open this screen in the iPhone, iPad, or Android app to schedule a reminder.</Text> : null}
      <Text style={styles.footerNote}>You can change or turn off reminders here at any time. No sound, badge, account, or network connection is needed for these local reminders.</Text>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 34, lineHeight: 42, marginBottom: 8 },
    intro: { color: palette.textSecondary, fontSize: 16, lineHeight: 24 },
    reflectionCard: { backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 16, padding: 18, marginTop: spacing.section },
    journalLink: { minHeight: 52, alignItems: "center", flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: palette.divider, marginTop: spacing.section, paddingHorizontal: 4 },
    journalLinkTitle: { color: palette.accent, fontSize: 15, fontWeight: "700" },
    journalLinkArrow: { color: palette.accentWarm, fontSize: 24 },
    journalLinkHint: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 5 },
    cardEyebrow: { color: palette.accent, fontSize: 12, fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase" },
    reflectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 23, lineHeight: 29, marginTop: 10 },
    prompt: { color: palette.textPrimary, fontSize: 17, lineHeight: 26, marginTop: 12 },
    context: { color: palette.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 12 },
    sourceLink: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingVertical: 10, marginTop: 3 },
    sourceLinkText: { color: palette.accent, fontSize: 12, fontWeight: "700", lineHeight: 18 },
    promptChoiceHint: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 8 },
    topicLink: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginTop: 8 },
    topicLinkText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    notice: { backgroundColor: palette.surfaceMuted, borderRadius: 14, padding: 16, marginTop: 14 },
    recoveryCard: { backgroundColor: palette.surfaceMuted, borderColor: palette.divider, borderWidth: 1, borderRadius: 14, padding: 16, marginTop: 14 },
    recoveryButton: { minHeight: MIN_TOUCH_TARGET_SIZE, alignItems: "center", justifyContent: "center", alignSelf: "flex-start", backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 10, marginTop: 10, paddingHorizontal: 14 },
    recoveryButtonText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    recoveryHelpLink: { minHeight: MIN_TOUCH_TARGET_SIZE, alignSelf: "flex-start", justifyContent: "center", paddingHorizontal: 8, marginTop: 4 },
    recoveryHelpText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    noticeTitle: { color: palette.textPrimary, fontWeight: "700", fontSize: 15, marginBottom: 6 },
    noticeText: { color: palette.textSecondary, fontSize: 13, lineHeight: 20 },
    sectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 25, lineHeight: 32, marginTop: spacing.section },
    helper: { color: palette.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 6 },
    settingCard: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.divider, borderRadius: 14, padding: 15, marginTop: 14 },
    switchRow: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: MIN_TOUCH_TARGET_SIZE },
    choiceDivider: { borderTopWidth: 1, borderTopColor: palette.divider, marginVertical: 14 },
    switchCopy: { flex: 1 },
    settingTitle: { color: palette.textPrimary, fontWeight: "700", fontSize: 15 },
    settingDescription: { color: palette.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 4 },
    privacyNote: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, borderTopWidth: 1, borderTopColor: palette.divider, paddingTop: 10, marginTop: 12 },
    fieldLabel: { color: palette.textPrimary, fontSize: 13, fontWeight: "700", marginTop: 14, marginBottom: 7 },
    practiceInput: { backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 10, color: palette.textPrimary, minHeight: MIN_TOUCH_TARGET_SIZE, paddingHorizontal: 12, fontSize: 14 },
    subhead: { color: palette.textPrimary, fontSize: 16, fontWeight: "700", marginTop: 20, marginBottom: 9 },
    timeCard: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 12, minHeight: 60, paddingHorizontal: 10 },
    timeAdjust: { borderRadius: 8, minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingHorizontal: 9 },
    timeAdjustText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    time: { color: palette.textPrimary, fontSize: 22, fontWeight: "700", fontVariant: ["tabular-nums"] },
    footnote: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 7 },
    choiceRow: { flexDirection: "row", justifyContent: "space-between", gap: 6 },
    dayChoice: { flex: 1, minHeight: MIN_TOUCH_TARGET_SIZE, alignItems: "center", justifyContent: "center", borderRadius: 10, borderColor: palette.divider, borderWidth: 1, backgroundColor: palette.surface },
    dayText: { color: palette.textSecondary, fontSize: 12, fontWeight: "700" },
    choiceSelected: { backgroundColor: palette.accent, borderColor: palette.accent },
    choiceTextSelected: { color: palette.accentText },
    themeList: { gap: 8 },
    themeChoice: { minHeight: 58, alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 12, backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
    themeCopy: { flex: 1 },
    themeTitle: { color: palette.textPrimary, fontSize: 14, fontWeight: "700" },
    themeDescription: { color: palette.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 3 },
    checkmark: { color: palette.textSecondary, fontSize: 18 },
    saveButton: { minHeight: 50, alignItems: "center", justifyContent: "center", backgroundColor: palette.accent, borderRadius: 11, marginTop: 20, paddingHorizontal: 16 },
    savePressed: { opacity: 0.8 },
    disabled: { opacity: 0.55 },
    saveButtonText: { color: palette.accentText, fontSize: 15, fontWeight: "700" },
    status: { color: palette.textPrimary, fontSize: 13, lineHeight: 19, marginTop: 10 },
    footerNote: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 18, marginBottom: 20 },
  });
}
