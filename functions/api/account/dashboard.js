import { json, requireReader } from "../../_shared/reader-auth.js";
import { CATALOG_TOPIC_IDS, isCatalogTopicId } from "../../_shared/topic-catalog.mjs";

const PAGE_SIZE = 12;
const CATALOG_TOPIC_IDS_JSON = JSON.stringify(CATALOG_TOPIC_IDS);

const SECTIONS = Object.freeze({
  progress: {
    table: "reader_progress",
    sortColumn: "last_accessed",
    select: "topic_id AS topicId, completed, last_accessed AS lastAccessed",
    timestampKey: "lastAccessed",
    filter: "",
  },
  completed: {
    table: "reader_progress",
    sortColumn: "last_accessed",
    select: "topic_id AS topicId, completed, last_accessed AS lastAccessed",
    timestampKey: "lastAccessed",
    filter: "AND completed = 1",
  },
  saved: {
    table: "reader_saved_topics",
    sortColumn: "saved_at",
    select: "topic_id AS topicId, saved_at AS savedAt",
    timestampKey: "savedAt",
    filter: "",
  },
  notes: {
    table: "reader_notes",
    sortColumn: "updated_at",
    select: "topic_id AS topicId, substr(body, 1, 240) AS excerpt, updated_at AS updatedAt",
    timestampKey: "updatedAt",
    filter: "",
  },
});

function catalogRows(result) {
  return (Array.isArray(result?.results) ? result.results : [])
    .filter((row) => row && typeof row === "object" && isCatalogTopicId(row.topicId));
}

function countQuery(db, section, userId) {
  const config = SECTIONS[section];
  return db.prepare(
    `SELECT COUNT(*) AS total FROM ${config.table} ` +
    `WHERE user_id = ? AND topic_id IN (SELECT value FROM json_each(?)) ${config.filter}`
  ).bind(userId, CATALOG_TOPIC_IDS_JSON);
}

function pageQuery(db, section, userId, cursor = null) {
  const config = SECTIONS[section];
  const afterCursor = cursor
    ? `AND (${config.sortColumn} < ? OR (${config.sortColumn} = ? AND topic_id < ?))`
    : "";
  const values = [userId, CATALOG_TOPIC_IDS_JSON];
  if (cursor) values.push(cursor.sortValue, cursor.sortValue, cursor.topicId);
  values.push(PAGE_SIZE + 1);

  return db.prepare(
    `SELECT ${config.select} FROM ${config.table} ` +
    `WHERE user_id = ? AND topic_id IN (SELECT value FROM json_each(?)) ${config.filter} ${afterCursor} ` +
    `ORDER BY ${config.sortColumn} DESC, topic_id DESC LIMIT ?`
  ).bind(...values);
}

function parseCursor(value) {
  if (typeof value !== "string" || value.length > 256) return null;
  try {
    const cursor = JSON.parse(value);
    if (
      !cursor || typeof cursor !== "object" || Array.isArray(cursor) ||
      typeof cursor.sortValue !== "string" || cursor.sortValue.length === 0 || cursor.sortValue.length > 40 ||
      /[\u0000-\u001f\u007f]/.test(cursor.sortValue) || !isCatalogTopicId(cursor.topicId)
    ) return null;
    return { sortValue: cursor.sortValue, topicId: cursor.topicId };
  } catch {
    return null;
  }
}

function pageFromResult(result, section) {
  const config = SECTIONS[section];
  const rows = catalogRows(result);
  const hasMore = rows.length > PAGE_SIZE;
  const items = rows.slice(0, PAGE_SIZE);
  const lastItem = items.at(-1);
  return {
    items,
    hasMore,
    nextCursor: hasMore && lastItem
      ? { sortValue: lastItem[config.timestampKey], topicId: lastItem.topicId }
      : null,
  };
}

function countFromResult(result) {
  const total = Number(result?.results?.[0]?.total);
  if (!Number.isSafeInteger(total) || total < 0) throw new Error("Account dashboard count was not available.");
  return total;
}

export async function onRequestGet(context) {
  try {
    const auth = await requireReader(context);
    if (auth.response) return auth.response;

    const url = new URL(context.request.url);
    const section = url.searchParams.get("section");
    const cursorText = url.searchParams.get("cursor");
    if (section !== null || cursorText !== null) {
      if (!section || !Object.hasOwn(SECTIONS, section) || cursorText === null) {
        return json({ error: "Choose a valid account section and continue from its latest item." }, 400);
      }
      const cursor = parseCursor(cursorText);
      if (!cursor) return json({ error: "This account page could not be continued. Please reload your reading account." }, 400);
      const result = await pageQuery(auth.db, section, auth.user.id, cursor).all();
      return json({ section, ...pageFromResult(result, section) });
    }

    const results = await auth.db.batch([
      countQuery(auth.db, "progress", auth.user.id),
      countQuery(auth.db, "completed", auth.user.id),
      countQuery(auth.db, "saved", auth.user.id),
      countQuery(auth.db, "notes", auth.user.id),
      pageQuery(auth.db, "progress", auth.user.id),
      pageQuery(auth.db, "completed", auth.user.id),
      pageQuery(auth.db, "saved", auth.user.id),
      pageQuery(auth.db, "notes", auth.user.id),
    ]);

    const progress = pageFromResult(results[4], "progress");
    const completed = pageFromResult(results[5], "completed");
    const saved = pageFromResult(results[6], "saved");
    const notes = pageFromResult(results[7], "notes");

    return json({
      user: auth.user,
      counts: {
        progress: countFromResult(results[0]),
        completed: countFromResult(results[1]),
        saved: countFromResult(results[2]),
        notes: countFromResult(results[3]),
      },
      progress: progress.items,
      completed: completed.items,
      saved: saved.items,
      notes: notes.items,
      pages: {
        progress: { hasMore: progress.hasMore, nextCursor: progress.nextCursor },
        completed: { hasMore: completed.hasMore, nextCursor: completed.nextCursor },
        saved: { hasMore: saved.hasMore, nextCursor: saved.nextCursor },
        notes: { hasMore: notes.hasMore, nextCursor: notes.nextCursor },
      },
    });
  } catch {
    return json({ error: "Your reading account could not be loaded right now." }, 503);
  }
}
