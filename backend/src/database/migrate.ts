import fs from 'fs';
import path from 'path';
import { getDb } from '../config/database';

function splitSqlStatements(sql: string): string[] {
  const statements: string[] = [];
  let current = '';
  let beginDepth = 0;

  for (const rawLine of sql.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('--')) continue;

    current += (current ? '\n' : '') + rawLine;

    // Track BEGIN ... END blocks (e.g., CREATE TRIGGER) so internal semicolons don't split the block
    const upper = trimmed.toUpperCase();
    if (/\bBEGIN\b/.test(upper)) {
      beginDepth++;
    }
    if (/\bEND\s*;?\s*$/.test(upper) && beginDepth > 0) {
      beginDepth--;
    }

    if (beginDepth === 0 && trimmed.endsWith(';')) {
      statements.push(current.trim());
      current = '';
    }
  }

  if (current.trim()) {
    statements.push(current.trim());
  }
  return statements;
}

export function runMigrations(): void {
  const db = getDb();
  let migrationsDir = path.join(__dirname, 'migrations');
  if (!fs.existsSync(migrationsDir)) {
    migrationsDir = path.resolve(__dirname, '../../src/database/migrations');
  }
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

  // Track applied migrations
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  for (const file of files) {
    const existing = db.prepare('SELECT id FROM _migrations WHERE name = ?').get(file);
    if (!existing) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      const statements = splitSqlStatements(sql);

      for (const stmt of statements) {
        try {
          db.exec(stmt);
        } catch (err: unknown) {
          // Ignore "duplicate column" errors from ALTER TABLE
          if (err instanceof Error && err.message.includes('duplicate column')) {
            continue;
          }
          throw err;
        }
      }
      db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(file);
      console.log(`[Migration] Applied: ${file}`);
    }
  }
}

if (require.main === module) {
  runMigrations();
}
