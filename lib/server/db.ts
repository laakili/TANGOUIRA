import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { seedDatabase } from "./seed";

/**
 * TANGOUIRA — base de données SQLite (module natif node:sqlite).
 *
 * Chaque collection est une table « document » : colonnes indexées + JSON complet.
 * Le fichier vit dans data/tangouira.db et se peuple automatiquement au premier accès.
 */

export const COLLECTIONS = [
  "destinations",
  "tours",
  "products",
  "artisans",
  "itineraries",
  "accommodations",
  "activities",
  "restaurants",
  "transports",
  "routes",
  "podcasts",
  "posts",
  "partners",
  "testimonials",
  "hero_slides",
  "host_cities",
  "fan_packs",
  "fan_events",
  "users",
  "reservations",
  "orders",
  "reviews",
  "subscribers",
  "messages",
  "favorites",
  "analytics_daily",
  "settings",
  "activity_log",
] as const;

export type CollectionName = (typeof COLLECTIONS)[number];

export type Doc = { id: string; createdAt: string; updatedAt: string; [k: string]: unknown };

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = process.env.TANGOUIRA_DB ?? path.join(DB_DIR, "tangouira.db");

type G = typeof globalThis & { __tngDb?: DatabaseSync; __tngSeeding?: boolean };
const g = globalThis as G;

function open(): DatabaseSync {
  if (!existsSync(DB_DIR)) mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_FILE);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;");
  for (const name of COLLECTIONS) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS ${name} (
        id         TEXT PRIMARY KEY,
        data       TEXT NOT NULL CHECK (json_valid(data)),
        position   INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_${name}_created ON ${name}(created_at);
    `);
  }
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(json_extract(data,'$.status'));
    CREATE INDEX IF NOT EXISTS idx_reservations_email  ON reservations(json_extract(data,'$.email'));
    CREATE INDEX IF NOT EXISTS idx_orders_email        ON orders(json_extract(data,'$.email'));
    CREATE INDEX IF NOT EXISTS idx_reviews_target      ON reviews(json_extract(data,'$.targetType'), json_extract(data,'$.targetId'));
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email  ON users(json_extract(data,'$.email'));
    CREATE UNIQUE INDEX IF NOT EXISTS idx_subs_email   ON subscribers(json_extract(data,'$.email'));
  `);
  return db;
}

export function db(): DatabaseSync {
  if (!g.__tngDb) {
    if (process.env.NODE_ENV === "production" && process.env.TANGOUIRA_DATA_MODE === "demo") {
      console.warn("[tangouira] ATTENTION : mode démo actif en production (TANGOUIRA_DATA_MODE=demo). Retirez cette variable avant d'ouvrir le site au public.");
    }
    g.__tngDb = open();
    ensureSeeded(g.__tngDb);
  }
  return g.__tngDb;
}

function ensureSeeded(conn: DatabaseSync) {
  if (g.__tngSeeding) return;
  const row = conn.prepare("SELECT COUNT(*) AS n FROM destinations").get() as { n: number };
  if (row.n > 0) return;
  g.__tngSeeding = true;
  try {
    seedDatabase(conn);
  } finally {
    g.__tngSeeding = false;
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

type Row = { id: string; data: string; position: number; created_at: string; updated_at: string };

function toDoc<T>(r: Row): T {
  return { ...JSON.parse(r.data), id: r.id, createdAt: r.created_at, updatedAt: r.updated_at } as T;
}

function strip(data: Record<string, unknown>) {
  const { id: _i, createdAt: _c, updatedAt: _u, ...rest } = data;
  void _i; void _c; void _u;
  return rest;
}

export function newId(prefix = ""): string {
  return prefix + randomUUID().replace(/-/g, "").slice(0, 12);
}

export interface ListOptions {
  where?: Record<string, string | number | boolean>;
  orderBy?: "position" | "created_at" | "updated_at";
  dir?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export function collection<T extends { id: string }>(name: CollectionName) {
  const conn = () => db();

  return {
    name,

    list(opts: ListOptions = {}): T[] {
      const params: (string | number)[] = [];
      let sql = `SELECT * FROM ${name}`;
      const keys = Object.keys(opts.where ?? {});
      if (keys.length) {
        sql += " WHERE " + keys.map((k) => {
          const v = opts.where![k];
          params.push(typeof v === "boolean" ? (v ? 1 : 0) : v);
          return `json_extract(data, '$.${k.replace(/[^a-zA-Z0-9_.]/g, "")}') = ?`;
        }).join(" AND ");
      }
      const order = opts.orderBy ?? "position";
      sql += ` ORDER BY ${order} ${opts.dir === "desc" ? "DESC" : "ASC"}, created_at ASC`;
      if (opts.limit) { sql += " LIMIT ?"; params.push(opts.limit); }
      if (opts.offset) { sql += " OFFSET ?"; params.push(opts.offset); }
      return (conn().prepare(sql).all(...params) as Row[]).map((r) => toDoc<T>(r));
    },

    count(where?: ListOptions["where"]): number {
      const params: (string | number)[] = [];
      let sql = `SELECT COUNT(*) AS n FROM ${name}`;
      const keys = Object.keys(where ?? {});
      if (keys.length) {
        sql += " WHERE " + keys.map((k) => {
          const v = where![k];
          params.push(typeof v === "boolean" ? (v ? 1 : 0) : v);
          return `json_extract(data, '$.${k.replace(/[^a-zA-Z0-9_.]/g, "")}') = ?`;
        }).join(" AND ");
      }
      return (conn().prepare(sql).get(...params) as { n: number }).n;
    },

    get(id: string): T | null {
      const r = conn().prepare(`SELECT * FROM ${name} WHERE id = ?`).get(id) as Row | undefined;
      return r ? toDoc<T>(r) : null;
    },

    findBy(field: string, value: string | number): T | null {
      const r = conn()
        .prepare(`SELECT * FROM ${name} WHERE json_extract(data, '$.${field.replace(/[^a-zA-Z0-9_.]/g, "")}') = ? LIMIT 1`)
        .get(value) as Row | undefined;
      return r ? toDoc<T>(r) : null;
    },

    create(data: Partial<T> & Record<string, unknown>, opts: { id?: string; createdAt?: string } = {}): T {
      const id = opts.id ?? (data.id as string | undefined) ?? newId();
      const now = new Date().toISOString();
      const created = opts.createdAt ?? (data.createdAt as string | undefined) ?? now;
      const pos = (conn().prepare(`SELECT COALESCE(MAX(position), 0) + 1 AS p FROM ${name}`).get() as { p: number }).p;
      conn()
        .prepare(`INSERT INTO ${name} (id, data, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
        .run(id, JSON.stringify(strip(data)), pos, created, created > now ? created : now);
      return this.get(id)!;
    },

    update(id: string, patch: Partial<T> & Record<string, unknown>): T | null {
      const current = this.get(id);
      if (!current) return null;
      const merged = { ...strip(current as Record<string, unknown>), ...strip(patch) };
      conn()
        .prepare(`UPDATE ${name} SET data = ?, updated_at = ? WHERE id = ?`)
        .run(JSON.stringify(merged), new Date().toISOString(), id);
      return this.get(id);
    },

    remove(id: string): boolean {
      const r = conn().prepare(`DELETE FROM ${name} WHERE id = ?`).run(id);
      return Number(r.changes) > 0;
    },

    move(id: string, direction: "up" | "down"): void {
      const rows = conn().prepare(`SELECT id, position FROM ${name} ORDER BY position ASC`).all() as { id: string; position: number }[];
      const i = rows.findIndex((r) => r.id === id);
      const j = direction === "up" ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= rows.length) return;
      const upd = conn().prepare(`UPDATE ${name} SET position = ? WHERE id = ?`);
      upd.run(rows[j].position, rows[i].id);
      upd.run(rows[i].position, rows[j].id);
    },
  };
}

export function transaction<R>(fn: () => R): R {
  const c = db();
  c.exec("BEGIN");
  try {
    const r = fn();
    c.exec("COMMIT");
    return r;
  } catch (e) {
    c.exec("ROLLBACK");
    throw e;
  }
}
