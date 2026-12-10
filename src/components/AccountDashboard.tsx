"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/routing";
import { useSiteLocale } from "@/i18n/LocaleProvider";
import { getMessages } from "@/i18n/messages";
import type { SiteLocale } from "@/i18n/locale";

type User = { id: string; email: string; name: string; role: "reader" | "librarian" };
type Progress = { topicId: string; completed: number; lastAccessed: string };
type SavedTopic = { topicId: string; savedAt: string };
type NotePreview = { topicId: string; excerpt: string; updatedAt: string };
type DashboardSection = "progress" | "completed" | "saved" | "notes";
type DashboardCursor = { sortValue: string; topicId: string };
type DashboardPageMeta = { hasMore: boolean; nextCursor: DashboardCursor | null };
type DashboardData = {
  user: User;
  counts: Record<DashboardSection, number>;
  pages: Record<DashboardSection, DashboardPageMeta>;
  progress: Progress[];
  completed: Progress[];
  saved: SavedTopic[];
  notes: NotePreview[];
};
type ParsedSectionPage =
  | { section: "progress" | "completed"; items: Progress[]; page: DashboardPageMeta }
  | { section: "saved"; items: SavedTopic[]; page: DashboardPageMeta }
  | { section: "notes"; items: NotePreview[]; page: DashboardPageMeta };
type TopicEntry = { topicId: string; title: string };
type ReadingPath = { id: string; title: string; description: string; questions: string[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isDashboardCursor(value: unknown): value is DashboardCursor {
  return isRecord(value) && typeof value.sortValue === "string" && typeof value.topicId === "string";
}

function isDashboardPageMeta(value: unknown): value is DashboardPageMeta {
  return isRecord(value) && typeof value.hasMore === "boolean" &&
    (value.nextCursor === null || isDashboardCursor(value.nextCursor)) &&
    value.hasMore === Boolean(value.nextCursor);
}

function recentPageMeta(items: Array<{ topicId: string }>, count: number, sortValue: string | null): DashboardPageMeta {
  const hasMore = count > items.length;
  const lastItem = items.at(-1);
  return {
    hasMore,
    nextCursor: hasMore && lastItem && sortValue ? { sortValue, topicId: lastItem.topicId } : null,
  };
}

function hasUniqueTopicIds(items: unknown[]): boolean {
  const ids = items.map((item) => (isRecord(item) ? item.topicId : null));
  return ids.every((id) => typeof id === "string") && new Set(ids).size === ids.length;
}

function isProgress(value: unknown): value is Progress {
  return isRecord(value) && typeof value.topicId === "string" &&
    (value.completed === 0 || value.completed === 1) && typeof value.lastAccessed === "string";
}

function isSavedTopic(value: unknown): value is SavedTopic {
  return isRecord(value) && typeof value.topicId === "string" && typeof value.savedAt === "string";
}

function isNotePreview(value: unknown): value is NotePreview {
  return isRecord(value) && typeof value.topicId === "string" &&
    typeof value.excerpt === "string" && typeof value.updatedAt === "string";
}

function isDashboardData(value: unknown): value is DashboardData {
  if (!isRecord(value) || !isRecord(value.user) || !isRecord(value.counts) || !isRecord(value.pages)) return false;
  const user = value.user;
  const counts = value.counts;
  const pages = value.pages;
  if (
    typeof user.id !== "string" || typeof user.email !== "string" || typeof user.name !== "string" ||
    (user.role !== "reader" && user.role !== "librarian")
  ) return false;

  const sections: DashboardSection[] = ["progress", "completed", "saved", "notes"];
  const arrays: Record<DashboardSection, unknown> = {
    progress: value.progress,
    completed: value.completed,
    saved: value.saved,
    notes: value.notes,
  };
  const validators: Record<DashboardSection, (item: unknown) => boolean> = {
    progress: isProgress,
    completed: isProgress,
    saved: isSavedTopic,
    notes: isNotePreview,
  };
  return sections.every((section) => {
    const itemsValue = arrays[section];
    const countValue = counts[section];
    const pageValue = pages[section];
    if (!Array.isArray(itemsValue) || typeof countValue !== "number" || !Number.isSafeInteger(countValue) || countValue < 0 || !isDashboardPageMeta(pageValue)) return false;
    const items: unknown[] = itemsValue;
    const count = countValue;
    const page = pageValue;
    const lastItem = items.at(-1);
    const lastTopicId = isRecord(lastItem) ? lastItem.topicId : null;
    return Array.isArray(items) && items.length <= 12 && items.every(validators[section]) &&
      hasUniqueTopicIds(items) && count >= items.length &&
      page.hasMore === (count > items.length) &&
      (!page.hasMore || (items.length === 12 && page.nextCursor?.topicId === lastTopicId));
  });
}

function parseSectionPage(value: unknown, expected: DashboardSection): ParsedSectionPage | null {
  if (!isRecord(value) || value.section !== expected) return null;
  const itemsValue = value.items;
  if (!Array.isArray(itemsValue) || !isDashboardPageMeta(value)) return null;
  const items: unknown[] = itemsValue;
  if (items.length > 12 || !hasUniqueTopicIds(items)) return null;
  const page = { hasMore: value.hasMore, nextCursor: value.nextCursor };
  const lastItem = items.at(-1);
  const lastSortValue = lastItem && isRecord(lastItem)
    ? expected === "progress" || expected === "completed"
      ? lastItem.lastAccessed
      : expected === "saved"
        ? lastItem.savedAt
        : lastItem.updatedAt
    : null;
  if (page.hasMore && (!lastItem || !page.nextCursor || page.nextCursor.topicId !== (lastItem as { topicId?: unknown }).topicId || page.nextCursor.sortValue !== lastSortValue)) return null;
  if (!page.hasMore && page.nextCursor !== null) return null;
  if (expected === "progress" || expected === "completed") {
    return items.every(isProgress) ? { section: expected, items, page } : null;
  }
  if (expected === "saved") return items.every(isSavedTopic) ? { section: expected, items, page } : null;
  return items.every(isNotePreview) ? { section: expected, items, page } : null;
}

export default function AccountDashboard() {
  const locale = useSiteLocale();
  const copy = getMessages(locale).Account;
  const [data, setData] = useState<DashboardData | null>(null);
  const [titleById, setTitleById] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const [expanded, setExpanded] = useState<Partial<Record<DashboardSection, boolean>>>({});
  const [loadingMore, setLoadingMore] = useState<Partial<Record<DashboardSection, boolean>>>({});
  const [pageErrors, setPageErrors] = useState<Partial<Record<DashboardSection, string>>>({});
  const [pathIds, setPathIds] = useState<string[]>([]);
  const [draftPathIds, setDraftPathIds] = useState<string[]>([]);
  const [preferencesUnavailable, setPreferencesUnavailable] = useState(false);
  const [preferencesStatus, setPreferencesStatus] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const sessionResponse = await fetch("/api/auth/session", { cache: "no-store" });
        const session = await sessionResponse.json();
        if (!sessionResponse.ok) throw new Error(copy.genericError);
        if (!session.user) {
          if (active) {
            setData(null);
            setPathIds([]);
            setDraftPathIds([]);
          }
          return;
        }
        const [dashboardResult, topicResult, preferencesResult] = await Promise.allSettled([
          fetch("/api/account/dashboard", { cache: "no-store" }),
          fetch("/content-review-index.json", { cache: "force-cache" }),
          fetch("/api/account/preferences", { cache: "no-store" }),
        ]);
        if (dashboardResult.status === "rejected") throw dashboardResult.reason;
        const dashboardResponse = dashboardResult.value;
        const dashboard: unknown = await dashboardResponse.json();
        if (!dashboardResponse.ok) throw new Error(copy.genericError);
        if (!isDashboardData(dashboard)) throw new Error(copy.genericError);
        if (!active) return;
        setData(dashboard);
        if (preferencesResult.status === "fulfilled" && preferencesResult.value.ok) {
          let preferences: unknown;
          try {
            preferences = await preferencesResult.value.json();
          } catch {
            preferences = null;
          }
          if (preferences && typeof preferences === "object" && !Array.isArray(preferences) && Array.isArray((preferences as { pathIds?: unknown }).pathIds)) {
            const options = getMessages(locale).Start.paths as ReadingPath[];
            const allowed = new Set(options.map((path) => path.id));
            const selected = [...new Set((preferences as { pathIds: unknown[] }).pathIds.filter((pathId): pathId is string => typeof pathId === "string" && allowed.has(pathId)))].slice(0, 3);
            setPathIds(selected);
            setDraftPathIds(selected);
            setPreferencesUnavailable(false);
            setPreferencesStatus("");
          } else {
            setPathIds([]);
            setDraftPathIds([]);
            setPreferencesUnavailable(true);
            setPreferencesStatus(copy.personalizationLoadError);
          }
        } else {
          setPathIds([]);
          setDraftPathIds([]);
          setPreferencesUnavailable(true);
          setPreferencesStatus(copy.personalizationLoadError);
        }
        if (!active) return;
        if (topicResult.status === "fulfilled" && topicResult.value.ok) {
          try {
            const manifest = await topicResult.value.json();
            const entries = Array.isArray(manifest.topics) ? manifest.topics as TopicEntry[] : [];
            setTitleById(Object.fromEntries(entries.map((item) => [item.topicId, item.title])));
          } catch {
            setTitleById({});
          }
        }
      } catch {
        if (!active) return;
        setError(copy.genericError);
        setData(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [copy, locale]);

  const signInHref = "/" + locale + "/sign-in?return_to=" + encodeURIComponent("/" + locale + "/account");
  const articleHref = (topicId: string) => "/en/ontology/" + encodeURIComponent(topicId);
  const topicTitle = (topicId: string) => titleById[topicId] || topicId;
  const visibleItems = <T,>(key: DashboardSection, items: T[]) => expanded[key] ? items : items.slice(0, 12);

  async function loadMore(section: DashboardSection) {
    if (!data || loadingMore[section]) return;
    const page = data.pages[section];
    if (!page.hasMore || !page.nextCursor) return;

    setLoadingMore((current) => ({ ...current, [section]: true }));
    setPageErrors((current) => ({ ...current, [section]: "" }));
    try {
      const query = new URLSearchParams({ section, cursor: JSON.stringify(page.nextCursor) });
      const response = await fetch(`/api/account/dashboard?${query}`, { cache: "no-store" });
      const value: unknown = await response.json();
      if (!response.ok) throw new Error();
      const nextPage = parseSectionPage(value, section);
      if (!nextPage) throw new Error();

      setData((current) => {
        if (!current) return current;
        const pages = { ...current.pages, [section]: nextPage.page };
        switch (nextPage.section) {
          case "progress":
            return { ...current, progress: [...current.progress, ...nextPage.items], pages };
          case "completed":
            return { ...current, completed: [...current.completed, ...nextPage.items], pages };
          case "saved":
            return { ...current, saved: [...current.saved, ...nextPage.items], pages };
          case "notes":
            return { ...current, notes: [...current.notes, ...nextPage.items], pages };
        }
      });
      setExpanded((current) => ({ ...current, [section]: true }));
    } catch {
      setPageErrors((current) => ({ ...current, [section]: copy.paginationError }));
    } finally {
      setLoadingMore((current) => ({ ...current, [section]: false }));
    }
  }

  function showRecent(section: DashboardSection) {
    setData((current) => {
      if (!current) return current;
      switch (section) {
        case "progress": {
          const progress = current.progress.slice(0, 12);
          const meta = recentPageMeta(progress, current.counts.progress, progress.at(-1)?.lastAccessed ?? null);
          return { ...current, progress, pages: { ...current.pages, progress: meta } };
        }
        case "completed": {
          const completed = current.completed.slice(0, 12);
          const meta = recentPageMeta(completed, current.counts.completed, completed.at(-1)?.lastAccessed ?? null);
          return { ...current, completed, pages: { ...current.pages, completed: meta } };
        }
        case "saved": {
          const saved = current.saved.slice(0, 12);
          const meta = recentPageMeta(saved, current.counts.saved, saved.at(-1)?.savedAt ?? null);
          return { ...current, saved, pages: { ...current.pages, saved: meta } };
        }
        case "notes": {
          const notes = current.notes.slice(0, 12);
          const meta = recentPageMeta(notes, current.counts.notes, notes.at(-1)?.updatedAt ?? null);
          return { ...current, notes, pages: { ...current.pages, notes: meta } };
        }
      }
    });
    setExpanded((current) => ({ ...current, [section]: false }));
    setPageErrors((current) => ({ ...current, [section]: "" }));
  }

  function sectionControls(section: DashboardSection) {
    const count = data?.counts[section] ?? 0;
    const page = data?.pages[section];
    return (
      <>
        {page?.hasMore && page.nextCursor ? (
          <button
            className="account-expand"
            type="button"
            disabled={loadingMore[section]}
            aria-busy={Boolean(loadingMore[section])}
            onClick={() => void loadMore(section)}
          >
            {loadingMore[section] ? copy.loadingMore : copy.loadMore}
          </button>
        ) : null}
        {expanded[section] && count > 12 ? (
          <button className="account-expand" type="button" onClick={() => showRecent(section)}>{copy.showRecent}</button>
        ) : null}
        {pageErrors[section] ? <p className="account-alert" role="alert">{pageErrors[section]}</p> : null}
      </>
    );
  }
  const dateLabel = (date: string) => {
    const value = new Date(date);
    return Number.isNaN(value.getTime()) ? "" : new Intl.DateTimeFormat(locale as SiteLocale, { dateStyle: "medium" }).format(value);
  };

  async function signOut() {
    setWorking(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error();
      setData(null);
      setPathIds([]);
      setDraftPathIds([]);
      setError("");
    } catch {
      setError(copy.genericError);
    } finally {
      setWorking(false);
    }
  }

  async function deleteAccount() {
    if (!window.confirm(copy.deleteConfirm)) return;
    setWorking(true);
    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      if (!response.ok) throw new Error(copy.deleteError);
      setData(null);
      setPathIds([]);
      setDraftPathIds([]);
    } catch {
      setError(copy.deleteError);
    } finally {
      setWorking(false);
    }
  }

  const pathOptions = getMessages(locale).Start.paths as ReadingPath[];

  function togglePath(pathId: string) {
    if (draftPathIds.includes(pathId)) {
      setDraftPathIds(draftPathIds.filter((item) => item !== pathId));
      setPreferencesStatus("");
      return;
    }
    if (draftPathIds.length >= 3) {
      setPreferencesStatus(copy.personalizationLimit);
      return;
    }
    setDraftPathIds([...draftPathIds, pathId]);
    setPreferencesStatus("");
  }

  async function savePathPreferences() {
    if (working || preferencesUnavailable) return;
    setWorking(true);
    setPreferencesStatus("");
    try {
      const response = await fetch("/api/account/preferences", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pathIds: draftPathIds }),
      });
      if (!response.ok) throw new Error(copy.personalizationSaveError);
      const value: unknown = await response.json();
      if (!value || typeof value !== "object" || Array.isArray(value) || !Array.isArray((value as { pathIds?: unknown }).pathIds)) {
        throw new Error(copy.personalizationSaveError);
      }
      const allowed = new Set(pathOptions.map((path) => path.id));
      const savedIds = [...new Set((value as { pathIds: unknown[] }).pathIds.filter((pathId): pathId is string => typeof pathId === "string" && allowed.has(pathId)))].slice(0, 3);
      setPathIds(savedIds);
      setDraftPathIds(savedIds);
      setPreferencesStatus(copy.personalizationSaved);
    } catch {
      setPreferencesStatus(copy.personalizationSaveError);
    } finally {
      setWorking(false);
    }
  }

  async function clearPathPreferences() {
    if (working || preferencesUnavailable) return;
    setWorking(true);
    setPreferencesStatus("");
    try {
      const response = await fetch("/api/account/preferences", { method: "DELETE" });
      if (!response.ok) throw new Error(copy.personalizationSaveError);
      setPathIds([]);
      setDraftPathIds([]);
      setPreferencesStatus(copy.personalizationCleared);
    } catch {
      setPreferencesStatus(copy.personalizationSaveError);
    } finally {
      setWorking(false);
    }
  }

  return (
    <main className="account-page" id="main-content">
      <div className="account-wrap">
        <header className="account-heading">
          <div>
            <p className="eyebrow">{copy.metadataTitle}</p>
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
          </div>
          {data?.user && (
            <div className="account-user">
              <span aria-hidden="true">{(data.user.name || data.user.email).slice(0, 1).toUpperCase()}</span>
              <div><strong>{data.user.name || data.user.email}</strong><small>{data.user.email}</small></div>
            </div>
          )}
        </header>

        {loading ? <p className="account-empty" role="status">{copy.loading}</p> : null}
        {error ? <p className="account-alert" role="alert">{error}</p> : null}
        {!loading && !data ? (
          <section className="account-signin-card account-signin-card--inline">
            <p>{copy.signedOut}</p>
            <a className="button button--primary" href={signInHref}>{copy.googleButton}</a>
            <p className="account-privacy">{copy.googlePrivacy}</p>
          </section>
        ) : null}

        {data ? (
          <>
            <p className="account-subtitle">{copy.dashboardIntro}</p>
            <div className="account-stats">
              <article><span>{copy.totalRead}</span><strong>{data.counts.progress}</strong></article>
              <article><span>{copy.completed}</span><strong>{data.counts.completed}</strong></article>
              <article><span>{copy.savedCount}</span><strong>{data.counts.saved}</strong></article>
              <article><span>{copy.noteCount}</span><strong>{data.counts.notes}</strong></article>
            </div>

            <div className="account-grid account-grid--preferences">
              <section className="account-panel account-preferences">
                <h2>{copy.personalizationTitle}</h2>
                <p className="account-preferences__intro">{copy.personalizationIntro}</p>
                <p className="account-preferences__privacy">{copy.personalizationPrivacy}</p>
                <fieldset className="account-path-choices" disabled={working || preferencesUnavailable}>
                  <legend>{copy.personalizationLimit}</legend>
                  {pathOptions.map((path) => (
                    <label className="account-path-choice" key={path.id}>
                      <input
                        type="checkbox"
                        checked={draftPathIds.includes(path.id)}
                        onChange={() => togglePath(path.id)}
                      />
                      <span><strong>{path.title}</strong><small>{path.description}</small></span>
                    </label>
                  ))}
                </fieldset>
                <div className="account-preferences__actions">
                  <button className="button button--primary" type="button" disabled={working || preferencesUnavailable} onClick={() => void savePathPreferences()}>
                    {working ? copy.personalizationSaving : copy.personalizationSave}
                  </button>
                  <button className="button button--quiet" type="button" disabled={working || preferencesUnavailable || pathIds.length === 0} onClick={() => void clearPathPreferences()}>
                    {copy.personalizationClear}
                  </button>
                </div>
                {preferencesStatus ? <p className="account-preferences__status" role="status">{preferencesStatus}</p> : null}
              </section>
              <section className="account-panel">
                <h2>{copy.personalizationSelectedTitle}</h2>
                {preferencesUnavailable ? <p className="account-empty" role="status">{copy.personalizationLoadError}</p> : pathIds.length ? (
                  <ul className="account-list account-path-list">
                    {pathOptions.filter((path) => pathIds.includes(path.id)).map((path) => (
                      <li key={path.id}><div><Link href={`/start-here#${path.id}`}>{path.title}</Link><p>{path.description}</p></div></li>
                    ))}
                  </ul>
                ) : <p className="account-empty">{copy.personalizationEmpty}</p>}
              </section>
            </div>

            <div className="account-grid">
              <section className="account-panel">
                <h2>{copy.continueTitle}</h2>
                {data.counts.progress ? <ul className="account-list">{visibleItems("progress", data.progress).map((item) => (
                  <li key={item.topicId}>
                    <div><Link href={articleHref(item.topicId)}>{topicTitle(item.topicId)}</Link><small>{dateLabel(item.lastAccessed)}</small></div>
                    {item.completed === 1 && <span className="account-tag">{copy.completed}</span>}
                  </li>
                ))}</ul> : <p className="account-empty">{copy.noProgress}</p>}
                {sectionControls("progress")}
              </section>
              <section className="account-panel">
                <h2>{copy.savedTitle}</h2>
                {data.counts.saved ? <ul className="account-list">{visibleItems("saved", data.saved).map((item) => (
                  <li key={item.topicId}><div><Link href={articleHref(item.topicId)}>{topicTitle(item.topicId)}</Link><small>{dateLabel(item.savedAt)}</small></div></li>
                ))}</ul> : <p className="account-empty">{copy.noSaved}</p>}
                {sectionControls("saved")}
              </section>
              <section className="account-panel">
                <h2>{copy.completedTitle}</h2>
                {data.counts.completed
                  ? <ul className="account-list">{visibleItems("completed", data.completed).map((item) => (
                    <li key={item.topicId}><div><Link href={articleHref(item.topicId)}>{topicTitle(item.topicId)}</Link><small>{dateLabel(item.lastAccessed)}</small></div></li>
                  ))}</ul>
                  : <p className="account-empty">{copy.noCompleted}</p>}
                {sectionControls("completed")}
              </section>
              <section className="account-panel">
                <h2>{copy.notesTitle}</h2>
                {data.counts.notes ? <ul className="account-list account-note-list">{visibleItems("notes", data.notes).map((item) => (
                  <li key={item.topicId}>
                    <div><Link href={articleHref(item.topicId)}>{topicTitle(item.topicId)}</Link><p>{item.excerpt}</p><small>{dateLabel(item.updatedAt)}</small></div>
                  </li>
                ))}</ul> : <p className="account-empty">{copy.noNotes}</p>}
                {sectionControls("notes")}
              </section>
            </div>
            <div className="account-actions">
              <button className="button button--quiet" type="button" disabled={working} onClick={() => void signOut()}>{copy.signOut}</button>
              <button className="account-delete" type="button" disabled={working} onClick={() => void deleteAccount()}>{copy.deleteAccount}</button>
            </div>
          </>
        ) : null}
        <p className="account-librarian-hint">{copy.librarianHint}</p>
      </div>
    </main>
  );
}
