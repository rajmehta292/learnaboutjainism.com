import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import Eyebrow from "../../../components/Eyebrow";
import JournalHiddenView from "../../../components/journal/JournalHiddenView";
import Page from "../../../components/Page";
import { MIN_TOUCH_TARGET_SIZE } from "../../../components/touch-target.mjs";
import {
  groupJournalMonths,
  journalMonthLabel,
  nextJournalArchiveCursor,
} from "../../../lib/journal-archive-model.mjs";
import {
  createJournalExportFile,
  deleteAllJournalEntries,
  JOURNAL_PAGE_SIZE,
  listJournalEntrySummaries,
  listJournalMonthSummaries,
  type JournalCategory,
  type JournalEntrySummary,
} from "../../../lib/journal-store";
import { useJournalForeground } from "../../../lib/use-journal-foreground";
import { useThemedStyles, spacing, type AppPalette } from "../../../lib/theme";

const categories: { id: JournalCategory | null; label: string }[] = [
  { id: null, label: "All" },
  { id: "reflection", label: "Reflection" },
  { id: "samayika", label: "Sāmāyika / Samayik" },
  { id: "study", label: "Study" },
  { id: "other", label: "Other" },
];

type JournalYearSummary = {
  year: number;
  count: number;
  months: { year: number; month: number; count: number }[];
};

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
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function JournalArchiveScreen() {
  const styles = useThemedStyles(createStyles);
  const foreground = useJournalForeground();
  const { reflectionId } = useLocalSearchParams<{ reflectionId?: string }>();
  const [years, setYears] = useState<JournalYearSummary[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<{ year: number; month: number } | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<JournalCategory | null>(null);
  const [entries, setEntries] = useState<JournalEntrySummary[]>([]);
  const [cursor, setCursor] = useState<{ createdAt: number; id: number } | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingYears, setLoadingYears] = useState(true);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [yearsError, setYearsError] = useState(false);
  const [entriesError, setEntriesError] = useState(false);
  const [message, setMessage] = useState("");
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const requestVersion = useRef(0);
  const loadingMoreRef = useRef(false);

  function resetEntryResults(showLoading: boolean) {
    requestVersion.current += 1;
    setEntries([]);
    setCursor(null);
    setHasMore(false);
    setEntriesError(false);
    setLoadingEntries(showLoading);
  }

  const refresh = useCallback(() => {
    setRefreshVersion((current) => current + 1);
  }, []);

  useFocusEffect(useCallback(() => {
    refresh();
  }, [refresh]));

  useEffect(() => {
    if (typeof reflectionId !== "string") return;
    router.setParams({ reflectionId: undefined });
    router.push({ pathname: "/(tabs)/journal/new", params: { reflectionId } });
  }, [reflectionId]);

  useEffect(() => {
    let active = true;
    void listJournalMonthSummaries().then((rows) => {
      if (active) {
        setYears(groupJournalMonths(rows));
        setYearsError(false);
      }
    }).catch(() => {
      if (active) {
        setYearsError(true);
        setMessage("Your journal could not be opened. Saved entries have not been changed.");
      }
    }).finally(() => {
      if (active) setLoadingYears(false);
    });
    return () => { active = false; };
  }, [refreshVersion]);

  useEffect(() => {
    const hasSearch = Boolean(search.trim());
    const month = hasSearch ? null : selectedMonth;
    if (!hasSearch && !month) {
      requestVersion.current += 1;
      return;
    }

    const currentRequest = ++requestVersion.current;
    let active = true;
    const timer = setTimeout(() => {
      setLoadingEntries(true);
      setEntriesError(false);
      void listJournalEntrySummaries({ month, search, category }).then((page) => {
        if (!active || currentRequest !== requestVersion.current) return;
        setEntries(page);
        setCursor(nextJournalArchiveCursor(page));
        setHasMore(page.length === JOURNAL_PAGE_SIZE);
      }).catch(() => {
        if (!active || currentRequest !== requestVersion.current) return;
        setEntriesError(true);
        setMessage("These entries could not be opened. Your saved writing has not been changed.");
      }).finally(() => {
        if (active && currentRequest === requestVersion.current) setLoadingEntries(false);
      });
    }, hasSearch ? 220 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, refreshVersion, search, selectedMonth]);

  async function loadOlderEntries() {
    if (loadingMoreRef.current || !cursor) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    const currentRequest = requestVersion.current;
    try {
      const page = await listJournalEntrySummaries({
        month: search.trim() ? null : selectedMonth,
        search,
        category,
        cursor,
      });
      if (currentRequest !== requestVersion.current) return;
      setEntries((current) => [...current, ...page]);
      setCursor(nextJournalArchiveCursor(page));
      setHasMore(page.length === JOURNAL_PAGE_SIZE);
    } catch {
      if (currentRequest === requestVersion.current) {
        setMessage("Older entries could not be loaded. The entries already on screen are still available.");
      }
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }

  async function exportJournal() {
    if (exporting || loadingEntries || loadingMore) return;
    setExporting(true);
    setExportProgress(0);
    setMessage("");
    let file: Awaited<ReturnType<typeof createJournalExportFile>>["file"] | null = null;
    try {
      if (!await Sharing.isAvailableAsync()) {
        setMessage("Sharing is not available on this device. Your entries remain saved here.");
        return;
      }
      const result = await createJournalExportFile((count) => setExportProgress(count));
      file = result.file;
      if (result.count === 0) {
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
      setMessage("The journal export could not be prepared. Your saved entries are still on this device.");
    } finally {
      try {
        file?.delete();
      } catch {
        setMessage("The temporary export could not be cleared. Your saved entries are still on this device.");
      }
      setExporting(false);
    }
  }

  function confirmDeleteAll() {
    Alert.alert(
      "Delete all journal entries?",
      "This permanently removes every journal entry saved by this app on this device. This cannot be undone.",
      [
        { text: "Keep entries", style: "cancel" },
        {
          text: "Delete all",
          style: "destructive",
          onPress: () => {
            void deleteAllJournalEntries().then(() => {
              setSelectedYear(null);
              setSelectedMonth(null);
              setSearch("");
              setCategory(null);
              setMessage("All journal entries were deleted from this device.");
              refresh();
            }).catch(() => {
              setMessage("The journal could not be cleared. Saved entries have not been changed.");
            });
          },
        },
      ],
    );
  }

  function openEntry(entry: JournalEntrySummary) {
    router.push({
      pathname: "/(tabs)/journal/[entryId]",
      params: { entryId: String(entry.id) },
    });
  }

  function startNewEntry() {
    router.push("/(tabs)/journal/new");
  }

  const selectedYearSummary = selectedYear === null ? null : years.find((item) => item.year === selectedYear) ?? null;
  const showSearchResults = Boolean(search.trim());
  const showEntryList = showSearchResults || selectedMonth !== null;
  const entryHeading = showSearchResults
    ? "Matches"
    : selectedMonth
      ? `${journalMonthLabel(selectedMonth.year, selectedMonth.month)} ${selectedMonth.year}`
      : "";

  if (!foreground) return <JournalHiddenView />;

  return (
    <Page keyboardAware>
      <Eyebrow>Your personal notes</Eyebrow>
      <Text accessibilityRole="header" style={styles.title}>Journal</Text>
      <Text style={styles.intro}>A place for thoughts you may want to return to. Browse by year and month, search what you have written, or start a new entry.</Text>

      <View style={styles.topActions}>
        <Pressable accessibilityRole="button" onPress={startNewEntry} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
          <Text style={styles.primaryButtonText}>New entry</Text>
        </Pressable>
        {years.length > 0 ? (
          <Pressable accessibilityRole="button" accessibilityState={{ busy: exporting, disabled: exporting }} onPress={() => { void exportJournal(); }} disabled={exporting} style={[styles.outlineButton, exporting && styles.disabled]}>
            <Text style={styles.outlineButtonText}>{exporting ? exportProgress ? `Preparing ${exportProgress}…` : "Preparing…" : "Export"}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          accessibilityLabel="Search journal entries"
          accessibilityHint="Searches saved entry titles and writing on this device."
          value={search}
          onChangeText={(value) => {
            setSearch(value);
            resetEntryResults(Boolean(value.trim() || selectedMonth));
            setMessage("");
          }}
          placeholder="Search your entries"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.searchInput}
        />
        {search ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear journal search" onPress={() => {
            setSearch("");
            resetEntryResults(Boolean(selectedMonth));
            setMessage("");
          }} style={styles.clearSearch}>
            <Text style={styles.clearSearchText}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      {showEntryList ? (
        <View style={styles.filterWrap}>
          <Text style={styles.fieldLabel}>Filter by label</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="Filter journal entries by label" style={styles.filters}>
            {categories.map((item) => {
              const selected = category === item.id;
              return (
                <Pressable
                  key={item.label}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => { setCategory(item.id); resetEntryResults(true); setMessage(""); }}
                  style={[styles.filterChip, selected && styles.filterChipSelected]}
                >
                  <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {message ? <Text accessibilityRole="status" style={styles.status}>{message}</Text> : null}

      {showEntryList ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderCopy}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>{entryHeading}</Text>
              {selectedMonth && !showSearchResults ? <Text style={styles.helperText}>Entries are grouped by the date you wrote them.</Text> : null}
            </View>
            {!showSearchResults && selectedMonth ? (
              <Pressable accessibilityRole="button" onPress={() => { setSelectedMonth(null); resetEntryResults(false); }} style={styles.backButton}>
                <Text style={styles.backButtonText}>Back to months</Text>
              </Pressable>
            ) : null}
          </View>
          {loadingEntries ? <Text accessibilityRole="status" style={styles.helperText}>Opening entries…</Text> : null}
          {entriesError ? (
            <Pressable accessibilityRole="button" onPress={refresh} style={styles.outlineButton}>
              <Text style={styles.outlineButtonText}>Try again</Text>
            </Pressable>
          ) : null}
          {!loadingEntries && !entriesError && entries.length === 0 ? (
            <Text style={styles.emptyText}>{showSearchResults ? "No entries match that search. Try a different word or clear the search." : category ? "There are no entries with this label in this month. Choose All to see every entry." : "There are no entries in this month yet."}</Text>
          ) : null}
          <View style={styles.entryList}>
            {entries.map((entry) => (
              <Pressable
                key={entry.id}
                accessibilityRole="button"
                accessibilityLabel={`Open ${entry.title.trim() || categoryLabel(entry.category) + " entry"}, ${formatDate(entry.createdAt, entry.createdLocalDate)}`}
                accessibilityHint="Opens this saved journal entry."
                onPress={() => openEntry(entry)}
                style={({ pressed }) => [styles.entryCard, pressed && styles.pressedCard]}
              >
                <View style={styles.entryMetaRow}>
                  <Text style={styles.entryMeta}>{categoryLabel(entry.category)}</Text>
                  <Text style={styles.entryDate}>{formatDate(entry.createdAt, entry.createdLocalDate)}</Text>
                </View>
                <Text style={styles.entryTitle}>{entry.title.trim() || "Untitled entry"}</Text>
                <Text numberOfLines={4} style={styles.entryExcerpt}>{entry.excerpt.trim()}</Text>
                <Text style={styles.openEntryHint}>Open entry  ›</Text>
              </Pressable>
            ))}
          </View>
          {hasMore ? (
            <Pressable accessibilityRole="button" accessibilityState={{ busy: loadingMore }} onPress={() => { void loadOlderEntries(); }} disabled={loadingMore} style={[styles.outlineButton, styles.loadMore, loadingMore && styles.disabled]}>
              <Text style={styles.outlineButtonText}>{loadingMore ? "Loading…" : "Load older entries"}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : selectedYearSummary ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderCopy}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>{selectedYearSummary.year}</Text>
              <Text style={styles.helperText}>{selectedYearSummary.count} {selectedYearSummary.count === 1 ? "entry" : "entries"} across {selectedYearSummary.months.length} {selectedYearSummary.months.length === 1 ? "month" : "months"}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => setSelectedYear(null)} style={styles.backButton}>
              <Text style={styles.backButtonText}>All years</Text>
            </Pressable>
          </View>
          <View style={styles.monthGrid}>
            {selectedYearSummary.months.map((month) => (
              <Pressable
                key={`${month.year}-${month.month}`}
                accessibilityRole="button"
                accessibilityLabel={`${journalMonthLabel(month.year, month.month)} ${month.year}, ${month.count} ${month.count === 1 ? "entry" : "entries"}`}
                accessibilityHint="Opens entries written in this month."
                onPress={() => { setSelectedMonth({ year: month.year, month: month.month }); resetEntryResults(true); setMessage(""); }}
                style={({ pressed }) => [styles.monthCard, pressed && styles.pressedCard]}
              >
                <Text style={styles.monthName}>{journalMonthLabel(month.year, month.month)}</Text>
                <Text style={styles.monthCount}>{month.count} {month.count === 1 ? "entry" : "entries"}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderCopy}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Browse by year</Text>
              <Text style={styles.helperText}>Choose a year, then a month, to find an entry.</Text>
            </View>
          </View>
          {loadingYears ? <Text accessibilityRole="status" style={styles.helperText}>Opening your journal…</Text> : null}
          {yearsError && years.length === 0 ? (
            <Pressable accessibilityRole="button" onPress={refresh} style={styles.outlineButton}>
              <Text style={styles.outlineButtonText}>Try again</Text>
            </Pressable>
          ) : null}
          {!loadingYears && !yearsError && years.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Start with a moment worth keeping</Text>
              <Text style={styles.emptyText}>Write in your own words. There are no streaks or daily targets, and you can return to your notes whenever you choose.</Text>
              <Pressable accessibilityRole="button" onPress={startNewEntry} style={[styles.primaryButton, styles.emptyAction]}>
                <Text style={styles.primaryButtonText}>Write your first entry</Text>
              </Pressable>
            </View>
          ) : null}
          <View style={styles.yearList}>
            {years.map((year) => (
              <Pressable
                key={year.year}
                accessibilityRole="button"
                accessibilityLabel={`${year.year}, ${year.count} ${year.count === 1 ? "entry" : "entries"} across ${year.months.length} ${year.months.length === 1 ? "month" : "months"}`}
                accessibilityHint="Opens this year's month overview."
                onPress={() => setSelectedYear(year.year)}
                style={({ pressed }) => [styles.yearCard, pressed && styles.pressedCard]}
              >
                <View style={styles.yearCardCopy}>
                  <Text style={styles.yearNumber}>{year.year}</Text>
                  <Text style={styles.yearSummary}>{year.count} {year.count === 1 ? "entry" : "entries"} · {year.months.length} {year.months.length === 1 ? "month" : "months"}</Text>
                </View>
                <Text accessibilityElementsHidden style={styles.chevron}>›</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View style={styles.storageCard}>
        <View style={styles.storageHeadline}>
          <Text style={styles.storageTitle}>On this device · No app account sync</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showPrivacy }}
            onPress={() => {
              setShowPrivacy((current) => !current);
            }}
            style={styles.privacyButton}
          >
            <Text style={styles.privacyButtonText}>{showPrivacy ? "Hide details" : "Privacy & storage"}</Text>
          </Pressable>
        </View>
        {showPrivacy ? (
          <Text style={styles.storageText}>Entries stay in this app&apos;s local database; the app does not send them to the website or include them in reminders. This app does not add a journal passcode or database encryption. Anyone who can unlock your device may be able to read them. Device backup settings may include app data, and restoring a device backup may restore that data. An export is a separate plain-text file that the destination you choose may keep.</Text>
        ) : (
          <Text style={styles.storageText}>Your entries are saved by this app on this device. Device backup settings may include app data.</Text>
        )}
      </View>

      {years.length > 0 ? (
        <Pressable accessibilityRole="button" onPress={confirmDeleteAll} style={styles.deleteAllButton}>
          <Text style={styles.deleteAllText}>Delete all journal entries from this device</Text>
        </Pressable>
      ) : null}
    </Page>
  );
}

function createStyles(palette: AppPalette) {
  return StyleSheet.create({
    title: { color: palette.textPrimary, fontFamily: "serif", fontSize: 34, lineHeight: 42, marginBottom: 8 },
    intro: { color: palette.textSecondary, fontSize: 15, lineHeight: 23 },
    topActions: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 18 },
    primaryButton: { minHeight: 50, flexGrow: 1, alignItems: "center", justifyContent: "center", backgroundColor: palette.accent, borderRadius: 12, paddingHorizontal: 16 },
    primaryButtonText: { color: palette.accentText, fontSize: 15, fontWeight: "700" },
    outlineButton: { minHeight: 48, alignItems: "center", justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 11, backgroundColor: palette.surface, paddingHorizontal: 15 },
    outlineButtonText: { color: palette.textPrimary, fontSize: 14, fontWeight: "700" },
    pressed: { opacity: 0.82 },
    pressedCard: { opacity: 0.82, transform: [{ scale: 0.995 }] },
    disabled: { opacity: 0.55 },
    searchWrap: { minHeight: 52, flexDirection: "row", alignItems: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 12, backgroundColor: palette.surface, marginTop: 18, paddingHorizontal: 13 },
    searchInput: { flex: 1, minHeight: 50, color: palette.textPrimary, fontSize: 15 },
    clearSearch: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingHorizontal: 7 },
    clearSearchText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    filterWrap: { marginTop: 14 },
    fieldLabel: { color: palette.textSecondary, fontSize: 12, fontWeight: "700", marginBottom: 7 },
    filters: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
    filterChip: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 22, backgroundColor: palette.surface, paddingHorizontal: 12 },
    filterChipSelected: { backgroundColor: palette.accent, borderColor: palette.accent },
    filterText: { color: palette.textSecondary, fontSize: 12, fontWeight: "600" },
    filterTextSelected: { color: palette.accentText },
    section: { marginTop: spacing.section },
    sectionHeader: { minHeight: 50, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 },
    sectionHeaderCopy: { flex: 1 },
    sectionTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 24, lineHeight: 31 },
    helperText: { color: palette.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 4 },
    backButton: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingHorizontal: 7 },
    backButtonText: { color: palette.accent, fontSize: 13, fontWeight: "700" },
    yearList: { gap: 9 },
    yearCard: { minHeight: 76, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderColor: palette.divider, borderWidth: 1, borderRadius: 13, backgroundColor: palette.surface, paddingHorizontal: 16 },
    yearCardCopy: { flex: 1 },
    yearNumber: { color: palette.textPrimary, fontFamily: "serif", fontSize: 25, lineHeight: 31 },
    yearSummary: { color: palette.textSecondary, fontSize: 12, marginTop: 2 },
    chevron: { color: palette.accent, fontSize: 29, paddingLeft: 12 },
    monthGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
    monthCard: { flexBasis: "30%", flexGrow: 1, minHeight: 82, justifyContent: "center", borderColor: palette.divider, borderWidth: 1, borderRadius: 12, backgroundColor: palette.surface, paddingHorizontal: 11, paddingVertical: 10 },
    monthName: { color: palette.textPrimary, fontSize: 14, fontWeight: "700" },
    monthCount: { color: palette.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 5 },
    emptyCard: { borderRadius: 14, backgroundColor: palette.surfaceMuted, padding: 17 },
    emptyTitle: { color: palette.textPrimary, fontSize: 17, fontWeight: "700" },
    emptyText: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 6 },
    emptyAction: { marginTop: 15 },
    entryList: { gap: 10, marginTop: 4 },
    entryCard: { borderColor: palette.divider, borderWidth: 1, borderRadius: 13, backgroundColor: palette.surface, padding: 14 },
    entryMetaRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
    entryMeta: { color: palette.accent, fontSize: 11, fontWeight: "700" },
    entryDate: { color: palette.textSecondary, fontSize: 11 },
    entryTitle: { color: palette.textPrimary, fontFamily: "serif", fontSize: 18, lineHeight: 24, marginTop: 8 },
    entryExcerpt: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 6 },
    openEntryHint: { color: palette.accent, fontSize: 12, fontWeight: "700", marginTop: 12 },
    loadMore: { marginTop: 12 },
    status: { color: palette.textPrimary, fontSize: 13, lineHeight: 19, marginTop: 12 },
    storageCard: { borderRadius: 13, backgroundColor: palette.surfaceMuted, marginTop: spacing.section, padding: 14 },
    storageHeadline: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
    storageTitle: { flex: 1, color: palette.textPrimary, fontSize: 13, fontWeight: "700" },
    privacyButton: { minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", paddingHorizontal: 5 },
    privacyButtonText: { color: palette.accent, fontSize: 12, fontWeight: "700" },
    storageText: { color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 6 },
    deleteAllButton: { alignSelf: "flex-start", minHeight: MIN_TOUCH_TARGET_SIZE, justifyContent: "center", marginTop: 8, paddingHorizontal: 4 },
    deleteAllText: { color: palette.destructive, fontSize: 12, fontWeight: "600" },
  });
}
