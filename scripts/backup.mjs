#!/usr/bin/env node
// Sauvegarde à chaud de la base (cohérente même pendant que le site tourne).
// Usage : node scripts/backup.mjs [dossier] [nombre de sauvegardes conservées]
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readdirSync, unlinkSync, statSync } from "node:fs";
import path from "node:path";

const DB = process.env.TANGOUIRA_DB ?? path.join(process.cwd(), "data", "tangouira.db");
const dir = process.argv[2] ?? path.join(process.cwd(), "data", "backups");
const keep = Math.max(1, Number(process.argv[3] ?? 14));

mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 16);
const target = path.join(dir, `tangouira-${stamp}.db`);

const db = new DatabaseSync(DB, { readOnly: true });
db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
db.close();

// Rotation : ne supprime que les anciennes sauvegardes nommées tangouira-AAAA-MM-JJ-HH-MM.db de ce dossier.
const files = readdirSync(dir).filter((f) => /^tangouira-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}\.db$/.test(f)).sort();
for (const f of files.slice(0, Math.max(0, files.length - keep))) unlinkSync(path.join(dir, f));
console.log(`Sauvegarde : ${target} (${Math.round(statSync(target).size / 1024)} Ko), ${Math.min(files.length, keep)} conservée(s)`);
