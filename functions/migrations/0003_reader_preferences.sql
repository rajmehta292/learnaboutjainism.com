CREATE TABLE IF NOT EXISTS reader_preferences (
  user_id TEXT PRIMARY KEY REFERENCES reader_users(id) ON DELETE CASCADE,
  path_ids_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(path_ids_json)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
