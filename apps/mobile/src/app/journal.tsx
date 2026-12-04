import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  AppState,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import Eyebrow from "../components/Eyebrow";
import Page from "../components/Page";
import { MIN_TOUCH_TARGET_SIZE } from "../components/touch-target.mjs";
import { dailyReflections, reflectionForToday } from "../data/reflections";
import { appendReflectionPrompt, selectJournalReflection } from "../lib/journal-reflection-model.mjs";
import { loadNextJournalPage, nextJournalCursor } from "../lib/journal-page-model.mjs";
import {
  createJournalEntry,
  deleteAllJournalEntries,
  deleteJournalEntry,
  createJournalExportFile,
  JOURNAL_BODY_LIMIT,
  JOURNAL_PAGE_SIZE,
  JOURNAL_TITLE_LIMIT,
  listJournalEntries,
  updateJournalEntry,
  type JournalCategory,
  type JournalEntry,
} from "../lib/journal-store";
import { useThemedStyles, spacing, type AppPalette } from "../lib/theme";

const categories: { id: JournalCategory; label: string }[] = [
  { id: "reflection", label: "Reflection" },
  { id: "samayika", label: "Sāmāyika / Samayik" },
  { id: "study", label: "Study" },
  { id: "other", label: "Other" },
];

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function categoryLabel(category: JournalCategory) {
  return categories.find((item) => item.id === category)?.label ?? "Journal";
}

export default function JournalScreen() {
  const styles = useThemedStyles(createStyles);
  const { reflectionId } = useLocalSearchParams<{ reflectionId?: string }>();
  const bodyInputRef = useRef<TextInputInstance>(null);
  const loadingMoreRef = useRef(false);
  const linkedReflection = typeof reflectionId === "string"
    ? dailyReflections.find((reflection) => reflection.id === reflectionId) ?? null
    : null;
  const selectedReflection = selectJournalReflection(reflectionId, dailyReflections, reflectionForToday());
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<JournalCategory>("reflection");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialLoadFailed, setInitialLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [message, setMessage] = useState("");
  const [foreground, setForeground] = useState(() =>
    Platform.OS === "web" || AppState.currentState === null || AppState.currentState === "active",
  );

  const loadFirstPage = useCallback(async (failureMessage = "The journal could not be opened. Your saved entries have not been changed. Try again.") => {
    setLoading(true);
    setMessage("");
    try {
      const page = await listJournalEntries();
      setEntries(page);
      setHasMore(page.length === JOURNAL_PAGE_SIZE);
      setInitialLoadFailed(false);
      return true;
    } catch {
      setInitialLoadFailed(true);
      setMessage(failureMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void listJournalEntries().then((page) => {
      if (!active) return;
      setEntries(page);
      setHasMore(page.length === JOURNAL_PAGE_SIZE);
      setInitialLoadFailed(false);
    }).catch(() => {
      if (active) {
        setInitialLoadFailed(true);
        setMessage("The journal could not be opened. Your saved entries have not been changed. Try again.");
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") return;
    const subscription = AppState.addEventListener("change", (state) => {
      setForeground(state === "active");
    });
    return () => subscription.remove();
  }, []);

  const draftIsDirty = useCallback(() => {
    if (editingId === null) return Boolean(title.trim() || body.trim());
    const original = entries.find((entry) => entry.id === editingId);
    return !original || title !== original.title || body !== original.body || category !== original.category;
  }, [body, category, editingId, entries, title]);

  const clearDraft = useCallback(() => {
    setTitle("");
    setBody("");
    setCategory("reflection");
    setEditingId(null);
    setMessage("");
  }, []);

  function discardDraftThen(action: () => void) {
    if (!draftIsDirty()) {
      action();
      return;
    }
    Alert.alert("Discard this unsaved note?", "Your saved entries will stay as they are.", [
      { text: "Keep writing", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: action },
    ]);
  }

  function openEntry(entry: JournalEntry) {
    discardDraftThen(() => {
      setTitle(entry.title);
      setBody(entry.body);
      setCategory(entry.category);
      setEditingId(entry.id);
      setMessage("");
    });
  }

  async function saveEntry() {
    if (saving || loadingMore || exporting) return;
    const trimmedBody = body.trim();
    if (!trimmedBody) {
      setMessage("Write a few words before saving this entry.");
      return;
    }
    if (trimmedBody.length > JOURNAL_BODY_LIMIT || title.trim().length > JOURNAL_TITLE_LIMIT) {
      setMessage("This entry is longer than the journal allows. Shorten it and try again.");
      return;
    }

    const wasEditing = editingId !== null;
    setSaving(true);
    setMessage("");
    try {
      if (editingId === null) {
        await createJournalEntry({ title, body: trimmedBody, category });
      } else {
        const updated = await updateJournalEntry(editingId, { title, body: trimmedBody, category });
        if (!updated) {
          setMessage("This entry is no longer on this device. Save your note as a new entry if you want to keep it.");
          setEditingId(null);
          return;
        }
      }
      clearDraft();
      const refreshed = await loadFirstPage("Your entry was saved on this device, but the list could not be refreshed. Try again to see the latest entries.");
      if (refreshed) setMessage(wasEditing ? "Your changes are saved on this device." : "Your entry is saved on this device.");
    } catch {
      setMessage("Your entry could not be saved. Please try again; its text is still in the editor.");
    } finally {
      setSaving(false);
    }
  }

  function confirmDeleteEntry(entry: JournalEntry) {
    Alert.alert("Delete this entry?", "This permanently removes the saved entry from this device.", [
      { text: "Keep entry", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => { void (async () => {
          try {
            await deleteJournalEntry(entry.id);
            if (editingId === entry.id) clearDraft();
            setEntries((current) => current.filter((item) => item.id !== entry.id));
            setHasMore(false);
            const refreshed = await loadFirstPage("The entry was deleted from this device, but the list could not be refreshed. Try again.");
            if (refreshed) setMessage("The entry was deleted from this device.");
          } catch {
            setMessage("The entry could not be deleted. Please try again.");
          }
        })(); },
      },
    ]);
  }

  function confirmDeleteAll() {
    Alert.alert("Delete all journal entries?", "This permanently deletes every saved journal entry on this device and clears the note currently open in the editor.", [
      { text: "Keep entries", style: "cancel" },
      {
        text: "Delete all",
        style: "destructive",
        onPress: () => { void (async () => {
          try {
            await deleteAllJournalEntries();
            clearDraft();
            setEntries([]);
            setHasMore(false);
            setMessage("All journal entries were deleted from this device.");
          } catch {
            setMessage("The journal could not be cleared. Your saved entries have not been changed.");
          }
        })(); },
      },
    ]);
  }

  async function loadOlderEntries() {
    if (loadingMoreRef.current || loadingMore || saving || exporting) return;
    const cursor = nextJournalCursor(entries);
    if (!cursor) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const result = await loadNextJournalPage(entries, cursor, listJournalEntries, JOURNAL_PAGE_SIZE);
      setEntries(result.entries);
      setHasMore(result.hasMore);
    } catch {
      setMessage("Older entries could not be loaded. Your current list is still available.");
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }

  async function shareJournal() {
    if (saving || loadingMore || exporting) return;
    setExporting(true);
    setExportProgress(0);
    setMessage("");
    let exportFile: Awaited<ReturnType<typeof createJournalExportFile>>["file"] | null = null;
    try {
      if (!await Sharing.isAvailableAsync()) {
        setMessage("Sharing is not available on this device. Your journal entries are still saved here.");
        return;
      }
      const result = await createJournalExportFile((count) => setExportProgress(count));
      exportFile = result.file;
      if (!result.count) {
        setMessage("There are no entries to export yet.");
        return;
      }
      await Sharing.shareAsync(result.file.uri, {
        dialogTitle: "Export your journal",
        mimeType: "text/plain",
        UTI: "public.plain-text",
      });
      setMessage("The export was ready in the share sheet. A destination you choose may keep its own copy.");
    } catch {
      setMessage("The journal export could not be prepared or shared. Your saved entries are still on this device; try again.");
    } finally {
      try {
        exportFile?.delete();
      } catch {
        setMessage("The temporary export could not be cleared. Your saved journal entries are still on this device.");
      }
      setExporting(false);
    }
  }

  function addTodayPrompt() {
    const result = appendReflectionPrompt(body, selectedReflection.prompt);
    if (!result.added) {
      setMessage("This reflection is already in your note.");
      return;
    }
    setBody(result.body);
    setCategory("reflection");
    setMessage("");
  }

  return (
    <Page keyboardAware>
      {!foreground ? (
        <View style={styles.hiddenNotice}>
          <Eyebrow>Journal privacy</Eyebrow>
          <Text accessibilityRole="header" style={styles.title}>Your journal is hidden</Text>
          <Text style={styles.bodyText}>Your writing is hidden while the app is in the background. Return to the app to continue.</Text>
        </View>
      ) : (
        <>
          <Eyebrow>Your notes</Eyebrow>
          <Text accessibilityRole="header" style={styles.title}>Journal</Text>
          <Text style={styles.bodyText}>Write a few lines about a teaching, a practice, or an ordinary moment you want to remember.</Text>

          <View style={styles.privacyCard}>
            <Text style={styles.privacyTitle}>Saved on this device</Text>
            <Text style={styles.privacyText}>Your entries stay in this app and are not sent to the website or included in reminders. Anyone who can unlock your device may be able to read them, and device backups may include app data. Export makes a temporary text file and opens your device&apos;s share sheet. When the sheet closes, the app attempts to remove its temporary copy and tells you if it could not. A destination you choose may keep a separate copy. There is no separate app passcode.</Text>
          </View>

          {linkedReflection ? (
            <View style={styles.promptContext}>
              <Text style={styles.promptContextEyebrow}>Reflection you opened</Text>
              <Text style={styles.promptContextTitle}>{linkedReflection.title}</Text>
              <Text style={styles.promptContextBody}>{linkedReflection.prompt}</Text>
            </View>
          ) : null}

          <View style={styles.editorHeading}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>{editingId === null ? "New entry" : "Edit entry"}</Text>
            {editingId !== null ? (
              <Pressable accessibilityRole="button" onPress={() => discardDraftThen(clearDraft)} disabled={saving} style={[styles.textButton, saving && styles.disabled]}>
                <Text style={styles.textButtonLabel}>Cancel edit</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.editorCard}>
            <Text style={styles.fieldLabel}>A title (optional)</Text>
            <TextInput
              accessibilityLabel="Journal entry title, optional"
              accessibilityHint="Press Next to move into the journal entry."
              value={title}
              onChangeText={setTitle}
              editable={!saving}
              placeholder="Give this note a name"
              maxLength={JOURNAL_TITLE_LIMIT}
              returnKeyType="next"
              onSubmitEditing={() => bodyInputRef.current?.focus()}
              style={styles.titleInput}
            />

            <Text style={styles.fieldLabel}>What would you like to remember?</Text>
            <TextInput
              ref={bodyInputRef}
              accessibilityLabel="Journal entry"
              value={body}
              onChangeText={setBody}
              editable={!saving}
              placeholder="Write in your own words…"
              maxLength={JOURNAL_BODY_LIMIT}
              multiline
              submitBehavior="newline"
              textAlignVertical="top"
              style={styles.bodyInput}
            />
            <Text style={styles.characterCount}>{body.length.toLocaleString()} / {JOURNAL_BODY_LIMIT.toLocaleString()}</Text>

            <Text style={styles.fieldLabel}>Add a label (optional)</Text>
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
                    style={[styles.categoryChoice, selected && styles.categoryChoiceSelected, saving && styles.disabled]}
                  >
                    <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            {category === "samayika" ? (
              <Text style={styles.helperText}>Sāmāyika is practiced in different ways. Use the form and guidance you follow in your own Jain tradition.</Text>
            ) : null}
          </View>

          <View style={styles.editorActions}>
            <Text accessibilityRole="header" style={styles.actionsTitle}>Save when you’re ready</Text>
            <Text style={styles.actionsDescription}>You can include a reflection prompt if it is helpful.</Text>
            <Pressable accessibilityRole="button" onPress={addTodayPrompt} disabled={saving} style={[styles.promptButton, saving && styles.disabled]}>
              <Text style={styles.promptButtonText}>{linkedReflection ? "Add this reflection to your entry" : "Add today’s reflection prompt"}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityState={{ busy: saving, disabled: saving || loadingMore || exporting }} onPress={() => { void saveEntry(); }} disabled={saving || loadingMore || exporting} style={({ pressed }) => [styles.saveButton, pressed && styles.pressed, (saving || loadingMore || exporting) && styles.disabled]}>
              <Text style={styles.saveButtonText}>{saving ? "Saving…" : editingId === null ? "Save entry" : "Save changes"}</Text>
            </Pressable>
          </View>
          {message ? <Text accessibilityRole="status" style={styles.status}>{message}</Text> : null}

          <View style={styles.entriesHeading}>
            <View style={styles.entriesTitleBlock}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Your entries</Text>
              <Text style={styles.helperText}>Saved in this app on this device.</Text>
            </View>
            {entries.length > 0 ? (
              <Pressable accessibilityRole="button" accessibilityState={{ busy: exporting, disabled: saving || loadingMore || exporting }} onPress={() => { void shareJournal(); }} disabled={saving || loadingMore || exporting} style={[styles.textButton, (saving || loadingMore || exporting) && styles.disabled]}>
                <Text style={styles.textButtonLabel}>{exporting ? exportProgress ? `Preparing ${exportProgress} entries…` : "Preparing export…" : "Export"}</Text>
              </Pressable>
            ) : null}
          </View>

          {loading ? <Text accessibilityRole="status" style={styles.emptyText}>Opening your journal…</Text> : null}
          {!loading && initialLoadFailed ? (
            <Pressable accessibilityRole="button" onPress={() => { void loadFirstPage(); }} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Try again</Text>
            </Pressable>
          ) : null}
          {!loading && !initialLoadFailed && entries.length === 0 ? <Text style={styles.emptyText}>Your saved entries will appear here.</Text> : null}
          <View style={styles.entryList}>
            {entries.map((entry) => {
              const excerpt = entry.body.length > 260 ? `${entry.body.slice(0, 260).trimEnd()}…` : entry.body;
              return (
                <View key={entry.id} style={styles.entryCard}>
                  <Text style={styles.entryMeta}>{categoryLabel(entry.category)} · {formatDate(entry.updatedAt)}</Text>
                  {entry.title.trim() ? <Text style={styles.entryTitle}>{entry.title}</Text> : null}
                  <Text style={styles.entryBody}>{excerpt}</Text>
                  <View style={styles.entryActions}>
                    <Pressable accessibilityRole="button" accessibilityLabel={`Open entry ${entry.title || formatDate(entry.createdAt)}`} onPress={() => openEntry(entry)} disabled={saving || loadingMore || exporting} style={[styles.textButton, (saving || loadingMore || exporting) && styles.disabled]}>
                      <Text style={styles.textButtonLabel}>Open</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" accessibilityLabel={`Delete entry ${entry.title || formatDate(entry.createdAt)}`} onPress={() => confirmDeleteEntry(entry)} disabled={exporting || saving || loadingMore} style={[styles.textButton, (exporting || saving || loadingMore) && styles.disabled]}>
                      <Text style={styles.deleteButtonLabel}>Delete</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>

          {hasMore ? (
            <Pressable accessibilityRole="button" onPress={() => { void loadOlderEntries(); }} disabled={loadingMore || saving || exporting} style={[styles.secondaryButton, (loadingMore || saving || exporting) && styles.disabled]}>
              <Text style={styles.secondaryButtonText}>{loadingMore ? "Loading…" : "Load older entries"}</Text>
            </Pressable>
          ) : null}
          {entries.length > 0 ? (
            <Pressable accessibilityRole="button" onPress={confirmDeleteAll} disabled={saving || loadingMore || exporting} style={[styles.clearButton, (saving || loadingMore || exporting) && styles.disabled]}>
              <Text style={styles.deleteButtonLabel}>Delete all entries</Text>
            </Pressable>
          ) : null}
        </>
      )}
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 34, lineHeight: 42, marginBottom: 8 },
    bodyText: { color: palette.textSecondary, fontSize: 15, lineHeight: 23 },
    hiddenNotice: { minHeight: 280, justifyContent: "center" },
    privacyCard: { backgroundColor: palette.surfaceMuted, borderRadius: 12, marginTop: spacing.section, padding: 15 },
    privacyTitle: { color: palette.textPrimary, fontSize: 14, fontWeight: "700", marginBottom: 6 },
    privacyText: { color: palette.textSecondary, fontSize: 12, lineHeight: 18 },
    promptContext: { backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 12, marginTop: 14, padding: 14 },
    promptContextEyebrow: { color: palette.accent, fontSize: 11, fontWeight: "700", letterSpacing: 0.3, textTransform: "uppercase" },
    promptContextTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 19, lineHeight: 25, marginTop: 6 },
    promptContextBody: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 6 },
    editorHeading: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginTop: spacing.section, marginBottom: 12 },
    editorCard: { backgroundColor: palette.surfaceMuted, borderRadius: 14, padding: 15 },
    editorActions: { backgroundColor: palette.surfaceMuted, borderRadius: 14, marginTop: 12, padding: 15 },
    actionsTitle: { color: palette.textPrimary, fontSize: 15, fontWeight: "700" },
    actionsDescription: { color: palette.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 4 },
    sectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 24, lineHeight: 31 },
    fieldLabel: { color: palette.textPrimary, fontSize: 14, fontWeight: "700", marginTop: 14, marginBottom: 7 },
    titleInput: { backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 10, color: palette.textPrimary, minHeight: 48, paddingHorizontal: 13, fontSize: 15 },
    bodyInput: { backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 10, color: palette.textPrimary, minHeight: 160, padding: 13, fontSize: 15, lineHeight: 23 },
    characterCount: { color: palette.textSecondary, fontSize: 11, textAlign: "right", marginTop: 5 },
    categoryList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    categoryChoice: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 22, backgroundColor: palette.surface, paddingHorizontal: 13 },
    categoryChoiceSelected: { backgroundColor: palette.accent, borderColor: palette.accent },
    categoryText: { color: palette.textSecondary, fontSize: 12, fontWeight: "600" },
    categoryTextSelected: { color: palette.accentText },
    helperText: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 7 },
    promptButton: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginTop: 7, paddingHorizontal: 4 },
    promptButtonText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    saveButton: { minHeight: 50, alignItems: "center", justifyContent: "center", backgroundColor: palette.accent, borderRadius: 11, marginTop: 10, paddingHorizontal: 16 },
    saveButtonText: { color: palette.accentText, fontSize: 15, fontWeight: "700" },
    pressed: { opacity: 0.8 },
    disabled: { opacity: 0.55 },
    status: { color: palette.textPrimary, fontSize: 13, lineHeight: 19, marginTop: 9 },
    entriesHeading: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 12, marginTop: spacing.section, marginBottom: 12 },
    entriesTitleBlock: { flex: 1 },
    emptyText: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 4 },
    entryList: { gap: 10 },
    entryCard: { backgroundColor: palette.surface, borderColor: palette.divider, borderWidth: 1, borderRadius: 12, padding: 14 },
    entryMeta: { color: palette.accent, fontSize: 11, fontWeight: "700" },
    entryTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 20, lineHeight: 26, marginTop: 7 },
    entryBody: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 7 },
    entryActions: { borderTopWidth: 1, borderTopColor: palette.divider, flexDirection: "row", gap: 20, marginTop: 10, paddingTop: 5 },
    textButton: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingHorizontal: 5 },
    textButtonLabel: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    deleteButtonLabel: { color: palette.statusDraft, fontSize: 13, fontWeight: "700" },
    secondaryButton: { alignItems: "center", justifyContent: "center", minHeight: MIN_TOUCH_TARGET_SIZE, borderColor: palette.divider, borderWidth: 1, borderRadius: 10, marginTop: 12 },
    secondaryButtonText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    clearButton: { alignSelf: "center", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginTop: 9, paddingHorizontal: 12 },
  });
}
