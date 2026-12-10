import { json, topicIdFrom } from "../../_shared/admin.js";
import { hasCompleteEditorialReview, sanitizeReaderFacingTopic } from "../../../src/lib/reader-content.mjs";

export async function onRequestGet(context) {
  const topicId = topicIdFrom(context);
  if (!topicId) return json({ error: "Topic not found." }, 404);
  if (!context.env.LIBRARY_DB) return json({ publishedContent: null });
  const row = await context.env.LIBRARY_DB
    .prepare("SELECT published_content FROM review_tasks WHERE topic_id = ?")
    .bind(topicId)
    .first();
  if (!row?.published_content) return json({ publishedContent: null });
  try {
    const publishedContent = JSON.parse(row.published_content);
    if (!publishedContent || typeof publishedContent !== "object" || Array.isArray(publishedContent)) {
      return json({ error: "Published content could not be read." }, 500);
    }
    const reviewed = hasCompleteEditorialReview(publishedContent.editorial_review);
    return json({ publishedContent: sanitizeReaderFacingTopic(publishedContent, reviewed) });
  } catch {
    return json({ error: "Published content could not be read." }, 500);
  }
}
