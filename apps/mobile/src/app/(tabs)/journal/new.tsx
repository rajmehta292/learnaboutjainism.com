import { useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from "react-native";
import { router, useLocalSearchParams, usePreventRemove } from "expo-router";
import Eyebrow from "../../../components/Eyebrow";
import JournalHiddenView from "../../../components/journal/JournalHiddenView";
import Page from "../../../components/Page";
import { MIN_TOUCH_TARGET_SIZE } from "../../../components/touch-target.mjs";
import { dailyReflections, reflectionForToday } from "../../../data/reflections";
import {
  createJournalEntry,
  JOURNAL_BODY_LIMIT,
  JOURNAL_TITLE_LIMIT,
  type JournalCategory,
  type JournalEntryDraft,
  type JournalReflectionContext,
} from "../../../lib/journal-store";
import { findJournalReflection } from "../../../lib/journal-reflection-model.mjs";
import { useJournalForeground } from "../../../lib/use-journal-foreground";
import { useThemedStyles, spacing, type AppPalette } from "../../../lib/theme";

const categories: { id: JournalCategory; label: string }[] = [
  { id: "other", label: "Other" },
  { id: "reflection", label: "Reflection" },
  { id: "samayika", label: "Sāmāyika / Samayik" },
  { id: "study", label: "Study" },
];

function contextForReflection(reflection: { id: string; title: string; prompt: string }): JournalReflectionContext {
  return { id: reflection.id, title: reflection.title, prompt: reflection.prompt };
}

export default function NewJournalEntryScreen() {
  const { reflectionId } = useLocalSearchParams<{ reflectionId?: string }>();
  const hasReflectionParameter = typeof reflectionId !== "undefined";
  const routeReflection = findJournalReflection(reflectionId, dailyReflections);
  const screenKey = routeReflection?.id ?? `unlinked-${String(reflectionId ?? "")}`;

  return <JournalEntryComposer key={screenKey} routeReflection={routeReflection} invalidQuestion={hasReflectionParameter && !routeReflection} />;
}

function JournalEntryComposer({
  routeReflection,
  invalidQuestion,
}: {
  routeReflection: (typeof dailyReflections)[number] | null;
  invalidQuestion: boolean;
}) {
  const styles = useThemedStyles(createStyles);
  const foreground = useJournalForeground();
  const bodyInputRef = useRef<TextInputInstance>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<JournalCategory>(routeReflection ? "reflection" : "other");
  const [reflection, setReflection] = useState<JournalReflectionContext | null>(() =>
    routeReflection ? contextForReflection(routeReflection) : null,
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(invalidQuestion
    ? "That question is no longer available. You can continue without it or choose today's question."
    : "");
  const bodyInputLength = body.length;
  const hasUnsavedWriting = Boolean(title.trim() || body.trim());

  const disablePreventRemove = usePreventRemove(hasUnsavedWriting && !saving, ({ repeat }) => {
    Alert.alert("Leave this unsaved entry?", "Your writing has not been saved yet.", [
      { text: "Keep writing", style: "cancel" },
      { text: "Discard entry", style: "destructive", onPress: repeat },
    ]);
  });

  function attachTodayReflection() {
    const today = reflectionForToday();
    setReflection(contextForReflection(today));
    setCategory("reflection");
    setMessage("Question attached above. It will be saved separately from your writing.");
  }

  async function saveEntry() {
    if (saving) return;
    if (!body.trim()) {
      setMessage("Write a few words before saving this entry.");
      return;
    }
    if (body.length > JOURNAL_BODY_LIMIT || title.trim().length > JOURNAL_TITLE_LIMIT) {
      setMessage("This entry is longer than the journal allows. Shorten it and try again.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      const draft: JournalEntryDraft = { title, body, category, reflection };
      const entryId = await createJournalEntry(draft);
      disablePreventRemove();
      router.replace({ pathname: "/(tabs)/journal/[entryId]", params: { entryId: String(entryId), saved: "true" } });
    } catch {
      setMessage("Your entry could not be saved. Try again; your writing is still in the editor.");
    } finally {
      setSaving(false);
    }
  }

  if (!foreground) return <JournalHiddenView />;

  return (
    <Page keyboardAware>
      <Pressable accessibilityRole="button" onPress={() => router.back()} disabled={saving} style={styles.backButton}>
        <Text style={styles.backButtonText}>‹  Back to Journal</Text>
      </Pressable>
      <Eyebrow>A note for yourself</Eyebrow>
      <Text accessibilityRole="header" style={styles.title}>New entry</Text>
      <Text style={styles.intro}>Write in your own words. Add a label if it helps you find this entry later.</Text>

      {reflection ? (
        <View style={styles.reflectionCard}>
          <View style={styles.reflectionHeading}>
            <View style={styles.reflectionTitleGroup}>
              <Text style={styles.reflectionEyebrow}>Question attached</Text>
              <Text accessibilityRole="header" style={styles.reflectionTitle}>{reflection.title}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => { setReflection(null); setMessage("The reflection question was removed from this entry."); }} style={styles.removeQuestionButton}>
              <Text style={styles.removeQuestionText}>Remove</Text>
            </Pressable>
          </View>
          <Text style={styles.reflectionPrompt}>{reflection.prompt}</Text>
          <Text style={styles.reflectionNote}>This question is saved separately from what you write.</Text>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={attachTodayReflection} style={styles.addQuestionButton}>
          <Text style={styles.addQuestionTitle}>Add today&apos;s reflection question</Text>
          <Text style={styles.addQuestionDescription}>Optional. It will appear above your writing and will not be inserted into it.</Text>
        </Pressable>
      )}

      <View style={styles.editorCard}>
        <Text style={styles.fieldLabel}>Title <Text style={styles.optional}>(optional)</Text></Text>
        <TextInput
          accessibilityLabel="Journal entry title, optional"
          accessibilityHint="Move to the writing area with the Next button."
          value={title}
          onChangeText={setTitle}
          editable={!saving}
          placeholder="Give this entry a name"
          maxLength={JOURNAL_TITLE_LIMIT}
          returnKeyType="next"
          onSubmitEditing={() => bodyInputRef.current?.focus()}
          style={styles.titleInput}
        />

        <Text style={styles.fieldLabel}>Your writing</Text>
        <TextInput
          ref={bodyInputRef}
          accessibilityLabel="Journal entry writing"
          accessibilityHint="Your writing is saved on this device when you tap Save entry."
          value={body}
          onChangeText={(value) => { setBody(value); setMessage(""); }}
          editable={!saving}
          placeholder="Start wherever you are…"
          maxLength={JOURNAL_BODY_LIMIT}
          multiline
          submitBehavior="newline"
          textAlignVertical="top"
          style={styles.bodyInput}
        />
        <Text style={styles.characterCount}>{bodyInputLength.toLocaleString()} / {JOURNAL_BODY_LIMIT.toLocaleString()}</Text>

        <Text style={styles.fieldLabel}>Label <Text style={styles.optional}>(optional)</Text></Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Journal entry label" style={styles.categoryList}>
          {categories.map((item) => {
            const selected = category === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setCategory(item.id)}
                disabled={saving}
                style={[styles.categoryChoice, selected && styles.categoryChoiceSelected]}
              >
                <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {category === "samayika" ? (
          <Text style={styles.helperText}>Sāmāyika is practiced in different ways. Follow the guidance of your own Jain tradition.</Text>
        ) : null}
      </View>

      {message ? <Text accessibilityRole="status" style={styles.status}>{message}</Text> : null}
      <View style={styles.saveArea}>
        <Text style={styles.saveHelper}>This entry stays on this device and is not sent to your website account.</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ busy: saving, disabled: saving }} onPress={() => { void saveEntry(); }} disabled={saving} style={({ pressed }) => [styles.saveButton, pressed && styles.pressed, saving && styles.disabled]}>
          <Text style={styles.saveButtonText}>{saving ? "Saving…" : "Save entry"}</Text>
        </Pressable>
      </View>
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    backButton: { minHeight: MIN_TOUCH_TARGET_SIZE, alignSelf: "flex-start", justifyContent: "center", paddingRight: 10 },
    backButtonText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 32, lineHeight: 40, marginBottom: 8 },
    intro: { color: palette.textSecondary, fontSize: 15, lineHeight: 23 },
    reflectionCard: { borderColor: palette.divider, borderWidth: 1, borderLeftWidth: 4, borderLeftColor: palette.accent, borderRadius: 13, backgroundColor: palette.surface, marginTop: spacing.section, padding: 15 },
    reflectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
    reflectionTitleGroup: { flex: 1 },
    reflectionEyebrow: { color: palette.accent, fontSize: 11, fontWeight: "700", letterSpacing: 0.3, textTransform: "uppercase" },
    reflectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 19, lineHeight: 25, marginTop: 5 },
    reflectionPrompt: { color: palette.textSecondary, fontSize: 15, lineHeight: 23, marginTop: 8 },
    reflectionNote: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 10 },
    removeQuestionButton: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingHorizontal: 4 },
    removeQuestionText: { color: palette.accent, fontSize: 12, fontWeight: "700" },
    addQuestionButton: { minHeight: 68, justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 13, backgroundColor: palette.surface, marginTop: spacing.section, padding: 15 },
    addQuestionTitle: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    addQuestionDescription: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 5 },
    editorCard: { borderRadius: 14, backgroundColor: palette.surfaceMuted, marginTop: 16, padding: 15 },
    fieldLabel: { color: palette.textPrimary, fontSize: 14, fontWeight: "700", marginTop: 14, marginBottom: 7 },
    optional: { color: palette.textSecondary, fontSize: 12, fontWeight: "400" },
    titleInput: { minHeight: 48, borderColor: palette.divider, borderWidth: 1, borderRadius: 10, backgroundColor: palette.surface, color: palette.textPrimary, paddingHorizontal: 13, fontSize: 15 },
    bodyInput: { minHeight: 190, borderColor: palette.divider, borderWidth: 1, borderRadius: 10, backgroundColor: palette.surface, color: palette.textPrimary, padding: 13, fontSize: 15, lineHeight: 23 },
    characterCount: { color: palette.textSecondary, fontSize: 11, textAlign: "right", marginTop: 5 },
    categoryList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    categoryChoice: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 22, backgroundColor: palette.surface, paddingHorizontal: 13 },
    categoryChoiceSelected: { backgroundColor: palette.accent, borderColor: palette.accent },
    categoryText: { color: palette.textSecondary, fontSize: 12, fontWeight: "600" },
    categoryTextSelected: { color: palette.accentText },
    helperText: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 7 },
    status: { color: palette.textPrimary, fontSize: 13, lineHeight: 19, marginTop: 12 },
    saveArea: { marginTop: 16 },
    saveHelper: { color: palette.textSecondary, fontSize: 12, lineHeight: 18 },
    saveButton: { minHeight: 52, alignItems: "center", justifyContent: "center", backgroundColor: palette.accent, borderRadius: 12, marginTop: 10, paddingHorizontal: 16 },
    saveButtonText: { color: palette.accentText, fontSize: 15, fontWeight: "700" },
    pressed: { opacity: 0.82 },
    disabled: { opacity: 0.55 },
  });
}
