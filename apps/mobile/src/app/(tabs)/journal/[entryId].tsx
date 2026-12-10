import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from "react-native";
import { router, useLocalSearchParams, usePreventRemove } from "expo-router";
import Eyebrow from "../../../components/Eyebrow";
import JournalHiddenView from "../../../components/journal/JournalHiddenView";
import Page from "../../../components/Page";
import { MIN_TOUCH_TARGET_SIZE } from "../../../components/touch-target.mjs";
import { reflectionForToday } from "../../../data/reflections";
import {
  deleteJournalEntry,
  getJournalEntry,
  JOURNAL_BODY_LIMIT,
  JOURNAL_TITLE_LIMIT,
  updateJournalEntry,
  type JournalCategory,
  type JournalEntry,
  type JournalReflectionContext,
} from "../../../lib/journal-store";
import { useJournalForeground } from "../../../lib/use-journal-foreground";
import { useThemedStyles, spacing, type AppPalette } from "../../../lib/theme";

const categories: { id: JournalCategory; label: string }[] = [
  { id: "other", label: "Other" },
  { id: "reflection", label: "Reflection" },
  { id: "samayika", label: "Sāmāyika / Samayik" },
  { id: "study", label: "Study" },
];

function categoryLabel(category: JournalCategory) {
  return categories.find((item) => item.id === category)?.label ?? "Journal";
}

function formatDate(timestamp: number, localDate?: string) {
  const date = localDate
    ? (() => {
        const [year, month, day] = localDate.split("-").map(Number);
        return new Date(year, month - 1, day);
      })()
    : new Date(timestamp);
  return date.toLocaleDateString(undefined, { dateStyle: "long" });
}

function reflectionFromEntry(entry: JournalEntry): JournalReflectionContext | null {
  if (!entry.reflectionId || !entry.reflectionTitle || !entry.reflectionPrompt) return null;
  return { id: entry.reflectionId, title: entry.reflectionTitle, prompt: entry.reflectionPrompt };
}

export default function JournalEntryScreen() {
  const styles = useThemedStyles(createStyles);
  const foreground = useJournalForeground();
  const bodyInputRef = useRef<TextInputInstance>(null);
  const { entryId, saved } = useLocalSearchParams<{ entryId?: string; saved?: string }>();
  const id = typeof entryId === "string" && /^\d+$/.test(entryId) ? Number(entryId) : NaN;
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<JournalCategory>("other");
  const [reflection, setReflection] = useState<JournalReflectionContext | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const entryRequest = Number.isSafeInteger(id) && id > 0
      ? getJournalEntry(id)
      : Promise.resolve(null);

    void entryRequest.then((result) => {
      if (!active) return;
      setEntry(result);
      setLoadError(!result);
      setMessage(result && saved === "true"
        ? `Entry saved on this device. ${reflectionFromEntry(result) ? "The reflection question is kept separately from your writing." : "You can find it again by year and month in Journal."}`
        : result ? "" : saved === "true"
          ? "Your save was confirmed, but this entry could not be opened. Return to Journal and check the archive."
          : "This entry could not be found on this device.");
    }).catch(() => {
      if (!active) return;
      setLoadError(true);
      setMessage(saved === "true"
        ? "Your save was confirmed, but this screen could not open the entry. Return to Journal and check the archive."
        : "This entry could not be opened. Your saved writing has not been changed.");
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, [id, saved]);

  const hasUnsavedChanges = Boolean(editing && entry && (
    title !== entry.title
    || body !== entry.body
    || category !== entry.category
    || reflection?.id !== entry.reflectionId
    || reflection?.title !== entry.reflectionTitle
    || reflection?.prompt !== entry.reflectionPrompt
  ));

  const disablePreventRemove = usePreventRemove(hasUnsavedChanges && !saving, ({ repeat }) => {
    Alert.alert("Leave without saving?", "Your changes to this entry have not been saved.", [
      { text: "Keep editing", style: "cancel" },
      { text: "Discard changes", style: "destructive", onPress: repeat },
    ]);
  });

  function beginEdit() {
    if (!entry) return;
    setTitle(entry.title);
    setBody(entry.body);
    setCategory(entry.category);
    setReflection(reflectionFromEntry(entry));
    setMessage("");
    setEditing(true);
  }

  function cancelEdit() {
    if (!entry) return;
    const changed = title !== entry.title
      || body !== entry.body
      || category !== entry.category
      || reflection?.id !== entry.reflectionId
      || reflection?.title !== entry.reflectionTitle
      || reflection?.prompt !== entry.reflectionPrompt;
    const discard = () => {
      setEditing(false);
      setMessage("");
    };
    if (!changed) discard();
    else Alert.alert("Discard these changes?", "The saved entry will stay as it is.", [
      { text: "Keep editing", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: discard },
    ]);
  }

  async function saveChanges() {
    if (!entry || saving) return;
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
      const updated = await updateJournalEntry(entry.id, { title, body, category, reflection });
      if (!updated) {
        setMessage("This entry is no longer on this device. Your changes are still in the editor.");
        return;
      }
      setEntry({
        ...entry,
        title: title.trim().slice(0, JOURNAL_TITLE_LIMIT),
        body: body.slice(0, JOURNAL_BODY_LIMIT),
        category,
        updatedAt: Date.now(),
        reflectionId: reflection?.id ?? null,
        reflectionTitle: reflection?.title ?? null,
        reflectionPrompt: reflection?.prompt ?? null,
      });
      setEditing(false);
      setMessage("Your changes are saved on this device.");
    } catch {
      setMessage("Your changes could not be saved. Try again; the text is still in the editor.");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!entry) return;
    Alert.alert("Delete this entry?", "This permanently removes the saved entry from this device.", [
      { text: "Keep entry", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void deleteJournalEntry(entry.id).then(() => {
            disablePreventRemove();
            router.replace("/(tabs)/journal");
          }).catch(() => {
            setMessage("This entry could not be deleted. It is still on this device.");
          });
        },
      },
    ]);
  }

  if (!foreground) return <JournalHiddenView />;

  return (
    <Page keyboardAware>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backButtonText}>‹  Back to entries</Text>
      </Pressable>
      {loading ? <Text accessibilityRole="status" style={styles.helperText}>Opening this entry…</Text> : null}
      {!loading && loadError ? (
        <View style={styles.emptyCard}>
          <Text accessibilityRole="header" style={styles.title}>Entry unavailable</Text>
          <Text style={styles.helperText}>{message || "This entry could not be found on this device."}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.replace("/(tabs)/journal")} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Return to Journal</Text>
          </Pressable>
        </View>
      ) : null}

      {!loading && !loadError && entry ? (
        <>
          <Eyebrow>{editing ? "Edit your note" : categoryLabel(entry.category)}</Eyebrow>
          {editing ? (
            <>
              <Text accessibilityRole="header" style={styles.title}>Edit entry</Text>
              {reflection ? (
                <View style={styles.reflectionCard}>
                  <View style={styles.reflectionHeading}>
                    <View style={styles.reflectionTitleGroup}>
                      <Text style={styles.reflectionEyebrow}>Question attached</Text>
                      <Text accessibilityRole="header" style={styles.reflectionTitle}>{reflection.title}</Text>
                    </View>
                    <Pressable accessibilityRole="button" onPress={() => setReflection(null)} style={styles.smallButton}>
                      <Text style={styles.smallButtonText}>Remove</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.reflectionPrompt}>{reflection.prompt}</Text>
                  <Text style={styles.helperText}>This question is separate from your writing.</Text>
                </View>
              ) : (
                <Pressable accessibilityRole="button" onPress={() => {
                  const today = reflectionForToday();
                  setReflection({ id: today.id, title: today.title, prompt: today.prompt });
                  setMessage("Question attached. It will be saved separately from your writing.");
                }} style={styles.addQuestionButton}>
                  <Text style={styles.addQuestionTitle}>Add today&apos;s reflection question</Text>
                  <Text style={styles.helperText}>Optional. It will appear above the entry text.</Text>
                </Pressable>
              )}
              <View style={styles.editorCard}>
                <Text style={styles.fieldLabel}>Title <Text style={styles.optional}>(optional)</Text></Text>
                <TextInput accessibilityLabel="Journal entry title, optional" value={title} onChangeText={setTitle} editable={!saving} maxLength={JOURNAL_TITLE_LIMIT} placeholder="Give this entry a name" returnKeyType="next" onSubmitEditing={() => bodyInputRef.current?.focus()} style={styles.titleInput} />
                <Text style={styles.fieldLabel}>Your writing</Text>
                <TextInput ref={bodyInputRef} accessibilityLabel="Journal entry writing" value={body} onChangeText={(value) => { setBody(value); setMessage(""); }} editable={!saving} maxLength={JOURNAL_BODY_LIMIT} placeholder="Write in your own words…" multiline submitBehavior="newline" textAlignVertical="top" style={styles.bodyInput} />
                <Text style={styles.characterCount}>{body.length.toLocaleString()} / {JOURNAL_BODY_LIMIT.toLocaleString()}</Text>
                <Text style={styles.fieldLabel}>Label <Text style={styles.optional}>(optional)</Text></Text>
                <View accessibilityRole="radiogroup" accessibilityLabel="Journal entry label" style={styles.categoryList}>
                  {categories.map((item) => {
                    const selected = category === item.id;
                    return (
                      <Pressable key={item.id} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => setCategory(item.id)} style={[styles.categoryChoice, selected && styles.categoryChoiceSelected]}>
                        <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{item.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {category === "samayika" ? <Text style={styles.helperText}>Follow the guidance of your own Jain tradition.</Text> : null}
              </View>
              <View style={styles.editActions}>
                <Pressable accessibilityRole="button" onPress={cancelEdit} disabled={saving} style={styles.outlineButton}>
                  <Text style={styles.outlineButtonText}>Cancel edit</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityState={{ busy: saving }} onPress={() => { void saveChanges(); }} disabled={saving} style={[styles.primaryButton, saving && styles.disabled]}>
                  <Text style={styles.primaryButtonText}>{saving ? "Saving…" : "Save changes"}</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text accessibilityRole="header" style={styles.title}>{entry.title.trim() || "Untitled entry"}</Text>
              <Text style={styles.dateLine}>Written {formatDate(entry.createdAt, entry.createdLocalDate)}</Text>
              {entry.updatedAt > entry.createdAt + 60_000 ? <Text style={styles.updatedLine}>Last edited {formatDate(entry.updatedAt)}</Text> : null}
              {reflectionFromEntry(entry) ? (
                <View style={styles.reflectionCard}>
                  <Text style={styles.reflectionEyebrow}>Reflection question</Text>
                  <Text accessibilityRole="header" style={styles.reflectionTitle}>{entry.reflectionTitle}</Text>
                  <Text style={styles.reflectionPrompt}>{entry.reflectionPrompt}</Text>
                </View>
              ) : null}
              <View style={styles.bodyCard}>
                <Text selectable style={styles.bodyText}>{entry.body}</Text>
              </View>
              {message ? <Text accessibilityRole="status" style={styles.status}>{message}</Text> : null}
              <View style={styles.viewActions}>
                <Pressable accessibilityRole="button" onPress={beginEdit} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Edit entry</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={confirmDelete} style={styles.deleteButton}>
                  <Text style={styles.deleteButtonText}>Delete entry</Text>
                </Pressable>
              </View>
            </>
          )}
          {editing && message ? <Text accessibilityRole="status" style={styles.status}>{message}</Text> : null}
          {!editing ? <Text style={styles.localNote}>Saved in this app on this device.</Text> : null}
        </>
      ) : null}
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    backButton: { minHeight: MIN_TOUCH_TARGET_SIZE, alignSelf: "flex-start", justifyContent: "center", paddingRight: 10 },
    backButtonText: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 30, lineHeight: 38, marginBottom: 8 },
    helperText: { color: palette.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 6 },
    dateLine: { color: palette.textSecondary, fontSize: 13, lineHeight: 20 },
    updatedLine: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 2 },
    reflectionCard: { borderColor: palette.divider, borderWidth: 1, borderLeftWidth: 4, borderLeftColor: palette.accent, borderRadius: 13, backgroundColor: palette.surface, marginTop: spacing.section, padding: 15 },
    reflectionHeading: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
    reflectionTitleGroup: { flex: 1 },
    reflectionEyebrow: { color: palette.accent, fontSize: 11, fontWeight: "700", letterSpacing: 0.3, textTransform: "uppercase" },
    reflectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 19, lineHeight: 25, marginTop: 5 },
    reflectionPrompt: { color: palette.textSecondary, fontSize: 15, lineHeight: 23, marginTop: 8 },
    smallButton: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingHorizontal: 4 },
    smallButtonText: { color: palette.accent, fontSize: 12, fontWeight: "700" },
    addQuestionButton: { minHeight: 68, justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 13, backgroundColor: palette.surface, marginTop: spacing.section, padding: 14 },
    addQuestionTitle: { color: palette.accent, fontSize: 14, fontWeight: "700" },
    bodyCard: { borderRadius: 14, backgroundColor: palette.surfaceMuted, marginTop: spacing.section, padding: 17 },
    bodyText: { color: palette.textPrimary, fontSize: 16, lineHeight: 27 },
    viewActions: { gap: 10, marginTop: 18 },
    primaryButton: { minHeight: 50, flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: palette.accent, borderRadius: 11, paddingHorizontal: 15 },
    primaryButtonText: { color: palette.accentText, fontSize: 14, fontWeight: "700" },
    deleteButton: { minHeight: MIN_TOUCH_TARGET_SIZE, alignItems: "center", justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 11 },
    deleteButtonText: { color: palette.destructive, fontSize: 13, fontWeight: "700" },
    editActions: { flexDirection: "row", gap: 9, marginTop: 16 },
    outlineButton: { minHeight: 50, flex: 1, alignItems: "center", justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 11, backgroundColor: palette.surface, paddingHorizontal: 12 },
    outlineButtonText: { color: palette.textPrimary, fontSize: 13, fontWeight: "700" },
    disabled: { opacity: 0.55 },
    editorCard: { borderRadius: 14, backgroundColor: palette.surfaceMuted, marginTop: 14, padding: 15 },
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
    status: { color: palette.textPrimary, fontSize: 13, lineHeight: 19, marginTop: 12 },
    localNote: { color: palette.textSecondary, fontSize: 12, textAlign: "center", marginTop: 15 },
    emptyCard: { borderRadius: 14, backgroundColor: palette.surfaceMuted, marginTop: 18, padding: 16 },
  });
}
