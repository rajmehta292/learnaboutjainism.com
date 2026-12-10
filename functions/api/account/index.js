import {
  clearSessionCookie,
  json,
  requestHasSameOrigin,
  requireReader,
} from "../../_shared/reader-auth.js";

export async function onRequestDelete(context) {
  if (!requestHasSameOrigin(context.request)) return json({ error: "Request origin did not match." }, 403);
  const auth = await requireReader(context);
  if (auth.response) return auth.response;
  try {
    await auth.db.batch([
      auth.db.prepare("DELETE FROM reader_sessions WHERE user_id = ?").bind(auth.user.id),
      auth.db.prepare("DELETE FROM reader_progress WHERE user_id = ?").bind(auth.user.id),
      auth.db.prepare("DELETE FROM reader_saved_topics WHERE user_id = ?").bind(auth.user.id),
      auth.db.prepare("DELETE FROM reader_notes WHERE user_id = ?").bind(auth.user.id),
      auth.db.prepare("DELETE FROM reader_preferences WHERE user_id = ?").bind(auth.user.id),
      auth.db.prepare("DELETE FROM reader_users WHERE id = ?").bind(auth.user.id),
    ]);
  } catch {
    return json({ error: "Your account could not be deleted right now. Please try again." }, 503);
  }

  const headers = new Headers({ "cache-control": "no-store", "content-type": "application/json; charset=utf-8" });
  clearSessionCookie(headers);
  return new Response(JSON.stringify({ success: true }), { status: 200, headers });
}
