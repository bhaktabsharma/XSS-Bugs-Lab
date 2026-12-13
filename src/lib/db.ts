import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import { LABS } from "./labs-data";
import { nanoid } from "nanoid";

// We use Node's built-in `node:sqlite` module instead of better-sqlite3.
// Reason: better-sqlite3 requires a native build step (node-gyp) which needs
// to download Node headers from nodejs.org at install time. In sandboxed /
// offline / restricted-network environments that download can fail, breaking
// `npm install` entirely. node:sqlite ships inside Node itself (stable from
// Node 22.5+), so there is nothing to compile and the app stays truly
// "npm install && npm run dev" with zero native dependencies.

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = path.join(DATA_DIR, "xss-lab.sqlite");

declare global {
  var __xssLabDb: DatabaseSync | undefined;
}

function createConnection(): DatabaseSync {
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  // Without this, concurrent requests (e.g. the lab page's progress-polling
  // combined with hint/flag/reset actions) can hit "database is locked"
  // immediately under load. This makes SQLite retry for up to 5s instead of
  // failing right away.
  db.exec("PRAGMA busy_timeout = 5000;");
  return db;
}

// Reuse a single connection across hot-reloads in dev.
export const db: DatabaseSync = globalThis.__xssLabDb ?? createConnection();
if (process.env.NODE_ENV !== "production") globalThis.__xssLabDb = db;

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      xp INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS labs (
      id TEXT PRIMARY KEY,
      flag TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS progress (
      session_id TEXT NOT NULL,
      lab_id TEXT NOT NULL,
      exploited INTEGER NOT NULL DEFAULT 0,
      completed INTEGER NOT NULL DEFAULT 0,
      hints_used INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      PRIMARY KEY (session_id, lab_id)
    );

    CREATE TABLE IF NOT EXISTS lab_state (
      session_id TEXT NOT NULL,
      lab_id TEXT NOT NULL,
      state_key TEXT NOT NULL,
      state_value TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (session_id, lab_id, state_key, created_at)
    );
  `);

  // Seed one unique flag per lab, per install, on first run.
  const insertLab = db.prepare(
    `INSERT OR IGNORE INTO labs (id, flag) VALUES (?, ?)`
  );
  for (const lab of LABS) {
    const flag = `XSSLAB{${lab.id.toLowerCase()}_${nanoid(12)}}`;
    insertLab.run(lab.id, flag);
  }
}

migrate();

export function ensureSession(sessionId: string) {
  db.prepare(
    `INSERT OR IGNORE INTO sessions (id, created_at, xp) VALUES (?, ?, 0)`
  ).run(sessionId, new Date().toISOString());
}

export function getFlag(labId: string): string | undefined {
  const row = db.prepare(`SELECT flag FROM labs WHERE id = ?`).get(labId) as
    unknown as { flag: string } | undefined;
  return row?.flag;
}

export interface ProgressRow {
  session_id: string;
  lab_id: string;
  exploited: number;
  completed: number;
  hints_used: number;
  completed_at: string | null;
}

// node:sqlite returns rows as null-prototype objects, which React Server
// Components refuse to pass to Client Components ("Only plain objects...
// can be passed"). Spreading into a fresh {} object gives it a normal
// Object.prototype, fixing serialization with no other behavior change.
function toPlain<T extends object>(row: T): T {
  return { ...row };
}

export function getProgress(
  sessionId: string,
  labId: string
): ProgressRow | undefined {
  const row = db
    .prepare(`SELECT * FROM progress WHERE session_id = ? AND lab_id = ?`)
    .get(sessionId, labId) as unknown as ProgressRow | undefined;
  return row ? toPlain(row) : undefined;
}

export function getAllProgress(sessionId: string): ProgressRow[] {
  const rows = db
    .prepare(`SELECT * FROM progress WHERE session_id = ?`)
    .all(sessionId) as unknown as ProgressRow[];
  return rows.map(toPlain);
}

function upsertProgress(sessionId: string, labId: string) {
  db.prepare(
    `INSERT OR IGNORE INTO progress (session_id, lab_id) VALUES (?, ?)`
  ).run(sessionId, labId);
}

export function markExploited(sessionId: string, labId: string) {
  upsertProgress(sessionId, labId);
  db.prepare(
    `UPDATE progress SET exploited = 1 WHERE session_id = ? AND lab_id = ?`
  ).run(sessionId, labId);
}

export function markCompleted(
  sessionId: string,
  labId: string,
  xpAward: number
) {
  upsertProgress(sessionId, labId);
  const already = getProgress(sessionId, labId);
  if (already?.completed) return; // idempotent, no double XP
  db.prepare(
    `UPDATE progress SET completed = 1, completed_at = ? WHERE session_id = ? AND lab_id = ?`
  ).run(new Date().toISOString(), sessionId, labId);
  db.prepare(`UPDATE sessions SET xp = xp + ? WHERE id = ?`).run(
    xpAward,
    sessionId
  );
}

export function incrementHintUsage(sessionId: string, labId: string) {
  upsertProgress(sessionId, labId);
  db.prepare(
    `UPDATE progress SET hints_used = hints_used + 1 WHERE session_id = ? AND lab_id = ?`
  ).run(sessionId, labId);
}

export function resetLab(sessionId: string, labId: string) {
  db.prepare(`DELETE FROM progress WHERE session_id = ? AND lab_id = ?`).run(
    sessionId,
    labId
  );
  db.prepare(`DELETE FROM lab_state WHERE session_id = ? AND lab_id = ?`).run(
    sessionId,
    labId
  );
}

export function getSessionXp(sessionId: string): number {
  const row = db.prepare(`SELECT xp FROM sessions WHERE id = ?`).get(
    sessionId
  ) as unknown as { xp: number } | undefined;
  return row?.xp ?? 0;
}

// --- Stored-XSS style content persistence (comments, bios, tickets, etc.) ---

export function addStoredItem(
  sessionId: string,
  labId: string,
  stateKey: string,
  value: string
) {
  db.prepare(
    `INSERT INTO lab_state (session_id, lab_id, state_key, state_value, created_at) VALUES (?, ?, ?, ?, ?)`
  ).run(sessionId, labId, stateKey, value, new Date().toISOString());
}

export function getStoredItems(
  sessionId: string,
  labId: string,
  stateKey: string
): { value: string; created_at: string }[] {
  const rows = db
    .prepare(
      `SELECT state_value as value, created_at FROM lab_state WHERE session_id = ? AND lab_id = ? AND state_key = ? ORDER BY created_at ASC`
    )
    .all(sessionId, labId, stateKey) as unknown as {
    value: string;
    created_at: string;
  }[];
  return rows.map(toPlain);
}

export function setSingleStoredValue(
  sessionId: string,
  labId: string,
  stateKey: string,
  value: string
) {
  db.prepare(
    `DELETE FROM lab_state WHERE session_id = ? AND lab_id = ? AND state_key = ?`
  ).run(sessionId, labId, stateKey);
  addStoredItem(sessionId, labId, stateKey, value);
}

export interface RequestLogEntry {
  method: string;
  url: string;
  requestHeaders: Record<string, string>;
  requestBody?: string;
  status: number;
  responseNote: string;
  timestamp: string;
}

export function logRequest(
  sessionId: string,
  labId: string,
  entry: RequestLogEntry
) {
  setSingleStoredValue(
    sessionId,
    labId,
    "__request_log",
    JSON.stringify(entry)
  );
}

export function getLastRequestLog(
  sessionId: string,
  labId: string
): RequestLogEntry | undefined {
  const raw = getSingleStoredValue(sessionId, labId, "__request_log");
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as RequestLogEntry;
  } catch {
    return undefined;
  }
}

export function getSingleStoredValue(
  sessionId: string,
  labId: string,
  stateKey: string
): string | undefined {
  const rows = getStoredItems(sessionId, labId, stateKey);
  return rows.at(-1)?.value;
}
