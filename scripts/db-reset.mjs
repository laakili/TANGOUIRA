#!/usr/bin/env node
// Supprime la base locale ; elle est recréée et alimentée au prochain démarrage.
// Protection : refuse si la base contient des données clients réelles, sauf avec --force.
// Une base de démonstration (reconnaissable à son compte voyageur@tangouira.ma) peut être réinitialisée librement.
import { existsSync, unlinkSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const file = process.env.TANGOUIRA_DB ?? path.join(process.cwd(), "data", "tangouira.db");
const force = process.argv.includes("--force");

if (existsSync(file) && !force) {
  const db = new DatabaseSync(file, { readOnly: true });
  const q = (sql, ...p) => { try { return db.prepare(sql).get(...p)?.n ?? 0; } catch { return 0; } };
  const isDemoDb = q("SELECT COUNT(*) AS n FROM users WHERE json_extract(data,'$.email') = ?", "voyageur@tangouira.ma") > 0;
  const real = q("SELECT COUNT(*) AS n FROM reservations") + q("SELECT COUNT(*) AS n FROM orders") + Math.max(0, q("SELECT COUNT(*) AS n FROM users") - 1);
  db.close();
  if (!isDemoDb && real > 0) {
    console.error(`Refusé : la base contient ${real} enregistrement(s) client. Faites d'abord une sauvegarde (npm run db:backup), puis relancez avec : npm run db:reset -- --force`);
    process.exit(1);
  }
}
for (const f of [file, `${file}-wal`, `${file}-shm`]) if (existsSync(f)) unlinkSync(f);
console.log("Base supprimée : elle sera recréée au prochain démarrage.");
