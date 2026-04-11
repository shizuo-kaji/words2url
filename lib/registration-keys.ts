import { randomBytes, randomUUID } from "node:crypto";

import { type Row } from "@libsql/client";

import { ensureSchema, getDatabase } from "./database";

export type RegistrationKey = {
  id: string;
  label: string;
  token: string;
  notes: string;
  isActive: boolean;
  routeCount: number;
  createdAt: string;
  updatedAt: string;
};

export type RegistrationKeyInput = {
  label: string;
  notes?: string;
  isActive?: boolean;
};

function generateToken() {
  return `wordir_${randomBytes(9).toString("base64url")}`;
}

function rowToRegistrationKey(row: Row): RegistrationKey {
  return {
    id: String(row.id),
    label: String(row.label),
    token: String(row.token),
    notes: String(row.notes ?? ""),
    isActive: Number(row.is_active) === 1,
    routeCount: Number(row.route_count ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function normalizePayload(input: RegistrationKeyInput) {
  const label = String(input.label ?? "").trim();

  if (!label) {
    throw new Error("Registration key label is required.");
  }

  return {
    label,
    notes: input.notes?.trim() ?? "",
    isActive: input.isActive ?? true
  };
}

export async function listRegistrationKeys() {
  await ensureSchema();
  const db = getDatabase();
  const result = await db.execute(`
    SELECT
      rk.id,
      rk.label,
      rk.token,
      rk.notes,
      rk.is_active,
      rk.created_at,
      rk.updated_at,
      COUNT(wl.id) AS route_count
    FROM registration_keys rk
    LEFT JOIN word_links wl ON wl.registration_key_id = rk.id
    GROUP BY rk.id
    ORDER BY rk.updated_at DESC, rk.created_at DESC
  `);

  return result.rows.map(rowToRegistrationKey);
}

export async function getRegistrationKeyByToken(token: string) {
  await ensureSchema();
  const db = getDatabase();
  const result = await db.execute({
    sql: `
      SELECT
        rk.id,
        rk.label,
        rk.token,
        rk.notes,
        rk.is_active,
        rk.created_at,
        rk.updated_at,
        COUNT(wl.id) AS route_count
      FROM registration_keys rk
      LEFT JOIN word_links wl ON wl.registration_key_id = rk.id
      WHERE rk.token = ?
      GROUP BY rk.id
      LIMIT 1
    `,
    args: [token.trim()]
  });

  const row = result.rows[0];
  return row ? rowToRegistrationKey(row) : null;
}

export async function createRegistrationKey(input: RegistrationKeyInput) {
  await ensureSchema();
  const db = getDatabase();
  const payload = normalizePayload(input);

  await db.execute({
    sql: `
      INSERT INTO registration_keys (
        id,
        label,
        token,
        notes,
        is_active
      ) VALUES (?, ?, ?, ?, ?)
    `,
    args: [randomUUID(), payload.label, generateToken(), payload.notes, payload.isActive ? 1 : 0]
  });
}

export async function updateRegistrationKey(id: string, input: RegistrationKeyInput) {
  await ensureSchema();
  const db = getDatabase();
  const payload = normalizePayload(input);

  await db.execute({
    sql: `
      UPDATE registration_keys
      SET
        label = ?,
        notes = ?,
        is_active = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    args: [payload.label, payload.notes, payload.isActive ? 1 : 0, id]
  });
}
