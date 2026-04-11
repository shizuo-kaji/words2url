import { randomUUID } from "node:crypto";

import { type Row } from "@libsql/client";

import { ensureSchema, getDatabase } from "./database";
import { buildTriplet, normalizeTripletLookup, validateTargetUrl } from "./words";

export type WordLink = {
  id: string;
  word1: string;
  word2: string;
  word3: string;
  tripletKey: string;
  tripletSlug: string;
  targetUrl: string;
  notes: string;
  isActive: boolean;
  registrationKeyId: string | null;
  registrationKeyLabel: string | null;
  validFrom: string | null;
  validUntil: string | null;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
};

export type WordLinkInput = {
  word1: string;
  word2: string;
  word3: string;
  targetUrl: string;
  notes?: string;
  isActive?: boolean;
  registrationKeyId?: string;
  validFrom?: string;
  validUntil?: string;
};

function normalizeDateField(input: string | undefined, label: string) {
  const value = input?.trim() ?? "";
  if (!value) {
    return null;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${label} must use YYYY-MM-DD.`);
  }

  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`${label} is not a valid date.`);
  }

  return value;
}

function todayInAppTimezone() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: process.env.APP_TIME_ZONE ?? "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function rowToWordLink(row: Row): WordLink {
  return {
    id: String(row.id),
    word1: String(row.word1),
    word2: String(row.word2),
    word3: String(row.word3),
    tripletKey: String(row.triplet_key),
    tripletSlug: String(row.triplet_slug),
    targetUrl: String(row.target_url),
    notes: String(row.notes ?? ""),
    isActive: Number(row.is_active) === 1,
    registrationKeyId: row.registration_key_id ? String(row.registration_key_id) : null,
    registrationKeyLabel: row.registration_key_label ? String(row.registration_key_label) : null,
    validFrom: row.valid_from ? String(row.valid_from) : null,
    validUntil: row.valid_until ? String(row.valid_until) : null,
    clickCount: Number(row.click_count ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function normalizePayload(input: WordLinkInput) {
  const triplet = buildTriplet(input.word1, input.word2, input.word3);
  const validFrom = normalizeDateField(input.validFrom, "Valid from");
  const validUntil = normalizeDateField(input.validUntil, "Valid until");

  if (validFrom && validUntil && validFrom > validUntil) {
    throw new Error("Valid until must be on or after valid from.");
  }

  return {
    ...triplet,
    targetUrl: validateTargetUrl(input.targetUrl),
    notes: input.notes?.trim() ?? "",
    isActive: input.isActive ?? true,
    registrationKeyId: input.registrationKeyId?.trim() || null,
    validFrom,
    validUntil
  };
}

function toUserFacingError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown error";
  if (message.includes("UNIQUE constraint failed")) {
    return new Error("That three-word URL is already registered.");
  }

  return error instanceof Error ? error : new Error("Unexpected database error.");
}

export async function listWordLinks(options?: { registrationKeyId?: string | null; query?: string }) {
  await ensureSchema();
  const db = getDatabase();
  const hasRegistrationKeyFilter = options?.registrationKeyId !== undefined;
  const queryTerm = options?.query?.trim();
  const hasQuery = !!queryTerm;
  const like = hasQuery ? `%${queryTerm}%` : null;

  const result = await db.execute({
    sql: `
      SELECT
        wl.id,
        wl.word1,
        wl.word2,
        wl.word3,
        wl.triplet_key,
        wl.triplet_slug,
        wl.target_url,
        wl.notes,
        wl.is_active,
        wl.registration_key_id,
        rk.label AS registration_key_label,
        wl.valid_from,
        wl.valid_until,
        wl.click_count,
        wl.created_at,
        wl.updated_at
      FROM word_links wl
      LEFT JOIN registration_keys rk ON rk.id = wl.registration_key_id
      WHERE 1=1
      ${hasRegistrationKeyFilter ? "AND wl.registration_key_id = ?" : ""}
      ${hasQuery ? "AND (wl.triplet_key LIKE ? OR wl.target_url LIKE ? OR wl.notes LIKE ?)" : ""}
      ORDER BY wl.updated_at DESC, wl.created_at DESC
    `,
    args: [
      ...(hasRegistrationKeyFilter ? [options?.registrationKeyId ?? null] : []),
      ...(hasQuery ? [like, like, like] : [])
    ]
  });

  return result.rows.map(rowToWordLink);
}

export async function createWordLink(input: WordLinkInput) {
  await ensureSchema();
  const db = getDatabase();
  const payload = normalizePayload(input);
  const id = randomUUID();

  try {
    await db.execute({
      sql: `
        INSERT INTO word_links (
          id,
          word1,
          word2,
          word3,
          triplet_key,
          triplet_slug,
          target_url,
          notes,
          is_active,
          registration_key_id,
          valid_from,
          valid_until
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        payload.word1,
        payload.word2,
        payload.word3,
        payload.tripletKey,
        payload.tripletSlug,
        payload.targetUrl,
        payload.notes,
        payload.isActive ? 1 : 0,
        payload.registrationKeyId,
        payload.validFrom,
        payload.validUntil
      ]
    });
  } catch (error) {
    throw toUserFacingError(error);
  }
}

export async function updateWordLink(id: string, input: WordLinkInput) {
  await ensureSchema();
  const db = getDatabase();
  const payload = normalizePayload(input);

  try {
    await db.execute({
      sql: `
        UPDATE word_links
        SET
          word1 = ?,
          word2 = ?,
          word3 = ?,
          triplet_key = ?,
          triplet_slug = ?,
          target_url = ?,
          notes = ?,
          is_active = ?,
          registration_key_id = ?,
          valid_from = ?,
          valid_until = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      args: [
        payload.word1,
        payload.word2,
        payload.word3,
        payload.tripletKey,
        payload.tripletSlug,
        payload.targetUrl,
        payload.notes,
        payload.isActive ? 1 : 0,
        payload.registrationKeyId,
        payload.validFrom,
        payload.validUntil,
        id
      ]
    });
  } catch (error) {
    throw toUserFacingError(error);
  }
}

export async function deleteWordLink(id: string) {
  await ensureSchema();
  const db = getDatabase();
  await db.execute({
    sql: "DELETE FROM word_links WHERE id = ?",
    args: [id]
  });
}

export async function updateWordLinkForRegistrationKey(id: string, registrationKeyId: string, input: WordLinkInput) {
  await ensureSchema();
  const db = getDatabase();
  const payload = normalizePayload({
    ...input,
    registrationKeyId
  });
  const result = await db.execute({
    sql: `
      UPDATE word_links
      SET
        word1 = ?,
        word2 = ?,
        word3 = ?,
        triplet_key = ?,
        triplet_slug = ?,
        target_url = ?,
        notes = ?,
        is_active = ?,
        valid_from = ?,
        valid_until = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND registration_key_id = ?
    `,
    args: [
      payload.word1,
      payload.word2,
      payload.word3,
      payload.tripletKey,
      payload.tripletSlug,
      payload.targetUrl,
      payload.notes,
      payload.isActive ? 1 : 0,
      payload.validFrom,
      payload.validUntil,
      id,
      registrationKeyId
    ]
  });

  if (result.rowsAffected === 0) {
    throw new Error("That route does not belong to this registration key.");
  }
}

export async function deleteWordLinkForRegistrationKey(id: string, registrationKeyId: string) {
  await ensureSchema();
  const db = getDatabase();
  const result = await db.execute({
    sql: "DELETE FROM word_links WHERE id = ? AND registration_key_id = ?",
    args: [id, registrationKeyId]
  });

  if (result.rowsAffected === 0) {
    throw new Error("That route does not belong to this registration key.");
  }
}

export async function resolveWordLink(triplet: string) {
  await ensureSchema();
  const db = getDatabase();
  const slug = normalizeTripletLookup(triplet);
  const result = await db.execute({
    sql: `
      SELECT
        wl.id,
        wl.word1,
        wl.word2,
        wl.word3,
        wl.triplet_key,
        wl.triplet_slug,
        wl.target_url,
        wl.notes,
        wl.is_active,
        wl.registration_key_id,
        rk.label AS registration_key_label,
        wl.valid_from,
        wl.valid_until,
        wl.click_count,
        wl.created_at,
        wl.updated_at
      FROM word_links wl
      LEFT JOIN registration_keys rk ON rk.id = wl.registration_key_id
      WHERE wl.triplet_slug = ?
      LIMIT 1
    `,
    args: [slug]
  });

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  const link = rowToWordLink(row);
  if (!link.isActive) {
    return null;
  }

  if (link.validFrom && link.validFrom > todayInAppTimezone()) {
    return null;
  }

  if (link.validUntil && link.validUntil < todayInAppTimezone()) {
    return null;
  }

  await db.execute({
    sql: "UPDATE word_links SET click_count = click_count + 1 WHERE id = ?",
    args: [link.id]
  });

  return link;
}
