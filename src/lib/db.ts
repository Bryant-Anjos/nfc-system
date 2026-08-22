import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { generateToken, hashToken } from "./tokens";
import type { ManageUpdate, TagMode, TagRecord } from "./schema";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  label TEXT NOT NULL UNIQUE,
  public_token TEXT NOT NULL UNIQUE,
  private_token_hash TEXT NOT NULL UNIQUE,
  active INTEGER NOT NULL DEFAULT 1,
  mode TEXT NOT NULL DEFAULT 'profile',
  redirect_url TEXT,
  is_lost INTEGER NOT NULL DEFAULT 0,
  pet_name TEXT,
  species TEXT,
  breed TEXT,
  sex TEXT,
  birth_date TEXT,
  photo_url TEXT,
  description TEXT,
  characteristics TEXT,
  owner_name TEXT,
  owner_phone TEXT,
  owner_whatsapp TEXT,
  owner_email TEXT,
  owner_address TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

const LABEL_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

let _db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (_db) return _db;
  const dbPath = process.env.PETTAG_DB_PATH || "./data/pettag.db";
  if (dbPath !== ":memory:") {
    mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  _db = new DatabaseSync(dbPath);
  _db.exec("PRAGMA journal_mode = WAL;");
  _db.exec(SCHEMA_SQL);
  return _db;
}

function randomLabel(): string {
  let label = "";
  for (let i = 0; i < 6; i++) {
    const bytes = new Uint8Array(1);
    crypto.getRandomValues(bytes);
    label += LABEL_ALPHABET[bytes[0] % LABEL_ALPHABET.length];
  }
  return label;
}

function rowToTag(row: Record<string, unknown>): TagRecord {
  return {
    id: Number(row.id),
    label: String(row.label),
    active: Number(row.active) === 1,
    mode: row.mode as TagMode,
    redirect_url: (row.redirect_url as string | null) ?? null,
    is_lost: Number(row.is_lost) === 1,
    pet_name: (row.pet_name as string | null) ?? null,
    species: (row.species as string | null) ?? null,
    breed: (row.breed as string | null) ?? null,
    sex: (row.sex as TagRecord["sex"]) ?? null,
    birth_date: (row.birth_date as string | null) ?? null,
    photo_url: (row.photo_url as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    characteristics: (row.characteristics as string | null) ?? null,
    owner_name: (row.owner_name as string | null) ?? null,
    owner_phone: (row.owner_phone as string | null) ?? null,
    owner_whatsapp: (row.owner_whatsapp as string | null) ?? null,
    owner_email: (row.owner_email as string | null) ?? null,
    owner_address: (row.owner_address as string | null) ?? null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    ...(row.public_token !== undefined
      ? { public_token: String(row.public_token) }
      : {}),
  };
}

const TAG_COLUMNS = `id, label, active, mode, redirect_url, is_lost, pet_name,
  species, breed, sex, birth_date, photo_url, description, characteristics,
  owner_name, owner_phone, owner_whatsapp, owner_email, owner_address,
  created_at, updated_at, public_token`;

export interface CreatedTag {
  id: number;
  label: string;
  publicToken: string;
  privateToken: string;
}

export function createTag(): CreatedTag {
  const db = getDb();
  for (let attempt = 0; attempt < 10; attempt++) {
    const label = randomLabel();
    const publicToken = generateToken(20);
    const privateToken = generateToken(48);
    try {
      const result = db
        .prepare(
          `INSERT INTO tags (label, public_token, private_token_hash)
           VALUES (?, ?, ?)`,
        )
        .run(label, publicToken, hashToken(privateToken));
      return {
        id: Number(result.lastInsertRowid),
        label,
        publicToken,
        privateToken,
      };
    } catch {
      // label/token colisão improvável — tenta de novo
    }
  }
  throw new Error("Não foi possível gerar uma tag única após 10 tentativas");
}

type SqlParam = string | number | bigint | Uint8Array | null;

function queryOne(sql: string, ...params: SqlParam[]): TagRecord | null {
  const row = getDb().prepare(sql).get(...params) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToTag(row) : null;
}

export function getTagByPublicToken(token: string): TagRecord | null {
  return queryOne(
    `SELECT ${TAG_COLUMNS} FROM tags WHERE public_token = ?`,
    token,
  );
}

export function getTagByPrivateToken(token: string): TagRecord | null {
  return queryOne(
    `SELECT ${TAG_COLUMNS} FROM tags WHERE private_token_hash = ?`,
    hashToken(token),
  );
}

export function getTagById(id: number): TagRecord | null {
  return queryOne(`SELECT ${TAG_COLUMNS} FROM tags WHERE id = ?`, id);
}

export interface AdminTagRow {
  id: number;
  label: string;
  active: boolean;
  mode: TagMode;
  is_lost: boolean;
  pet_name: string | null;
  public_token: string;
  created_at: string;
  updated_at: string;
}

export function listTags(): AdminTagRow[] {
  const rows = getDb()
    .prepare(
      `SELECT id, label, active, mode, is_lost, pet_name, public_token,
              created_at, updated_at
       FROM tags ORDER BY created_at DESC, id DESC`,
    )
    .all() as Record<string, unknown>[];
  return rows.map((row) => ({
    id: Number(row.id),
    label: String(row.label),
    active: Number(row.active) === 1,
    mode: row.mode as TagMode,
    is_lost: Number(row.is_lost) === 1,
    pet_name: (row.pet_name as string | null) ?? null,
    public_token: String(row.public_token),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }));
}

const MANAGEABLE_COLUMNS = [
  "mode",
  "redirect_url",
  "is_lost",
  "pet_name",
  "species",
  "breed",
  "sex",
  "birth_date",
  "photo_url",
  "description",
  "characteristics",
  "owner_name",
  "owner_phone",
  "owner_whatsapp",
  "owner_email",
  "owner_address",
] as const;

export function updateTagById(id: number, patch: ManageUpdate): void {
  const sets: string[] = [];
  const values: SqlParam[] = [];

  for (const column of MANAGEABLE_COLUMNS) {
    if (!(column in patch)) continue;
    const raw = patch[column as keyof ManageUpdate];
    let value: SqlParam;
    if (typeof raw === "boolean") {
      value = raw ? 1 : 0;
    } else if (column === "sex" && raw === "") {
      value = null;
    } else {
      value = (raw ?? null) as SqlParam;
    }
    sets.push(`${column} = ?`);
    values.push(value);
  }

  if (sets.length === 0) return;

  sets.push("updated_at = datetime('now')");
  values.push(id);

  getDb()
    .prepare(`UPDATE tags SET ${sets.join(", ")} WHERE id = ?`)
    .run(...values);
}

export function regeneratePrivateToken(id: number): string {
  const privateToken = generateToken(48);
  const updated = getDb()
    .prepare(
      `UPDATE tags SET private_token_hash = ?, updated_at = datetime('now')
       WHERE id = ?`,
    )
    .run(hashToken(privateToken), id);
  if (Number(updated.changes) === 0) {
    throw new Error(`Tag ${id} não encontrada`);
  }
  return privateToken;
}

export function setTagActive(id: number, active: boolean): void {
  getDb()
    .prepare(
      `UPDATE tags SET active = ?, updated_at = datetime('now') WHERE id = ?`,
    )
    .run(active ? 1 : 0, id);
}
