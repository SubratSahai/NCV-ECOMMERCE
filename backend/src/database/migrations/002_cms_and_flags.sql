ALTER TABLE products ADD COLUMN is_best_seller INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN is_new INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN is_trending INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

DELETE FROM inventory
WHERE rowid NOT IN (
  SELECT MIN(rowid)
  FROM inventory
  GROUP BY product_id, COALESCE(variant_id, '')
);
