-- Replace date-only indexes with deterministic keyset-pagination indexes.
DROP INDEX IF EXISTS reader_progress_recent;
CREATE INDEX reader_progress_recent
  ON reader_progress(user_id, last_accessed DESC, topic_id DESC);

CREATE INDEX IF NOT EXISTS reader_progress_completed_recent
  ON reader_progress(user_id, completed, last_accessed DESC, topic_id DESC);

DROP INDEX IF EXISTS reader_saved_topics_recent;
CREATE INDEX reader_saved_topics_recent
  ON reader_saved_topics(user_id, saved_at DESC, topic_id DESC);

DROP INDEX IF EXISTS reader_notes_recent;
CREATE INDEX reader_notes_recent
  ON reader_notes(user_id, updated_at DESC, topic_id DESC);
