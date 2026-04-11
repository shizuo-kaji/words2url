import { createClient, type Client } from "@libsql/client";

let client: Client | undefined;
let schemaPromise: Promise<void> | undefined;

function getDatabaseUrl() {
  return process.env.DATABASE_URL?.trim() || "file:wordir.local.db";
}

export function getDatabase() {
  if (!client) {
    client = createClient({
      url: getDatabaseUrl(),
      authToken: process.env.DATABASE_AUTH_TOKEN?.trim() || undefined
    });
  }

  return client;
}

export async function ensureSchema() {
  if (!schemaPromise) {
    const db = getDatabase();
    schemaPromise = (async () => {
      await db.batch(
        [
          `CREATE TABLE IF NOT EXISTS registration_keys (
            id TEXT PRIMARY KEY,
            label TEXT NOT NULL,
            token TEXT NOT NULL UNIQUE,
            notes TEXT NOT NULL DEFAULT '',
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
          )`,
          `CREATE TABLE IF NOT EXISTS word_links (
            id TEXT PRIMARY KEY,
            word1 TEXT NOT NULL,
            word2 TEXT NOT NULL,
            word3 TEXT NOT NULL DEFAULT '',
            triplet_key TEXT NOT NULL UNIQUE,
            triplet_slug TEXT NOT NULL UNIQUE,
            target_url TEXT NOT NULL,
            notes TEXT NOT NULL DEFAULT '',
            is_active INTEGER NOT NULL DEFAULT 1,
            click_count INTEGER NOT NULL DEFAULT 0,
            registration_key_id TEXT,
            valid_from TEXT,
            valid_until TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
          )`
        ],
        "write"
      );

      const columns = await db.execute("PRAGMA table_info(word_links)");
      const hasValidUntil = columns.rows.some((row) => String(row.name) === "valid_until");
      const hasValidFrom = columns.rows.some((row) => String(row.name) === "valid_from");
      const hasRegistrationKeyId = columns.rows.some((row) => String(row.name) === "registration_key_id");

      if (!hasValidUntil) {
        await db.execute("ALTER TABLE word_links ADD COLUMN valid_until TEXT");
      }

      if (!hasValidFrom) {
        await db.execute("ALTER TABLE word_links ADD COLUMN valid_from TEXT");
      }

      if (!hasRegistrationKeyId) {
        await db.execute("ALTER TABLE word_links ADD COLUMN registration_key_id TEXT");
      }

      await db.batch(
        [
          "CREATE INDEX IF NOT EXISTS registration_keys_token_idx ON registration_keys (token)",
          "CREATE INDEX IF NOT EXISTS word_links_triplet_idx ON word_links (triplet_slug)",
          "CREATE INDEX IF NOT EXISTS word_links_active_idx ON word_links (is_active)",
          "CREATE INDEX IF NOT EXISTS word_links_registration_key_idx ON word_links (registration_key_id)"
        ],
        "write"
      );
    })();
  }

  return schemaPromise;
}
