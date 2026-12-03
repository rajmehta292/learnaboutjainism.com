import {
  json,
  readJsonBody,
  requestHasSameOrigin,
  requireReader,
} from "../../_shared/reader-auth.js";

const ALLOWED_PATH_IDS = new Set([
  "first-questions",
  "soul-and-karma",
  "cosmos-and-time",
  "nonviolence-and-many-sidedness",
  "stories-and-history",
  "texts-and-communities",
]);
const MAX_PATH_SELECTIONS = 3;

function validPathIds(value) {
  if (!Array.isArray(value) || value.length > MAX_PATH_SELECTIONS) return null;
  const pathIds = [...new Set(value)];
  if (pathIds.some((pathId) => typeof pathId !== "string" || !ALLOWED_PATH_IDS.has(pathId))) return null;
  return pathIds;
}

export async function onRequestGet(context) {
  try {
    const auth = await requireReader(context);
    if (auth.response) return auth.response;
    const row = await auth.db.prepare(
      "SELECT path_ids_json AS pathIds FROM reader_preferences WHERE user_id = ? LIMIT 1",
    ).bind(auth.user.id).first();
    if (!row) return json({ pathIds: [] });

    let stored;
    try {
      stored = JSON.parse(row.pathIds);
    } catch {
      return json({ pathIds: [] });
    }
    return json({ pathIds: validPathIds(stored) ?? [] });
  } catch {
    return json({ error: "Your reading choices could not be loaded right now." }, 503);
  }
}

export async function onRequestPut(context) {
  if (!requestHasSameOrigin(context.request)) return json({ error: "Request origin did not match." }, 403);
  const contentType = String(context.request.headers.get("content-type") || "").split(";", 1)[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return json({ error: "Send your reading choices as JSON." }, 415);
  }

  const auth = await requireReader(context);
  if (auth.response) return auth.response;
  const body = await readJsonBody(context.request, 4_000, "Your reading choices request is too large.");
  if (body.error) return json({ error: body.error }, 400);
  const pathIds = validPathIds(body.value.pathIds);
  if (!pathIds) return json({ error: "Choose no more than three available reading paths." }, 400);

  try {
    await auth.db.prepare(
      "INSERT INTO reader_preferences (user_id, path_ids_json) VALUES (?, ?) " +
      "ON CONFLICT(user_id) DO UPDATE SET path_ids_json = excluded.path_ids_json, updated_at = CURRENT_TIMESTAMP",
    ).bind(auth.user.id, JSON.stringify(pathIds)).run();
    return json({ pathIds });
  } catch {
    return json({ error: "Your reading choices could not be saved right now." }, 503);
  }
}

export async function onRequestDelete(context) {
  if (!requestHasSameOrigin(context.request)) return json({ error: "Request origin did not match." }, 403);
  const auth = await requireReader(context);
  if (auth.response) return auth.response;

  try {
    await auth.db.prepare("DELETE FROM reader_preferences WHERE user_id = ?").bind(auth.user.id).run();
    return json({ pathIds: [] });
  } catch {
    return json({ error: "Your reading choices could not be cleared right now." }, 503);
  }
}
