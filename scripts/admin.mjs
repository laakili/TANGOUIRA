#!/usr/bin/env node
// Crée un compte administrateur ou réinitialise son mot de passe.
// Usage : node scripts/admin.mjs <email> <mot-de-passe> ["Nom affiché"] [super_admin|admin|moderator]
import { DatabaseSync } from "node:sqlite";
import { scryptSync, randomBytes, randomUUID } from "node:crypto";
import path from "node:path";

const [email, password, name = "Administrateur", role = "super_admin"] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage : node scripts/admin.mjs <email> <mot-de-passe> ["Nom"] [super_admin|admin|moderator]');
  process.exit(1);
}
if (password.length < 12) { console.error("Le mot de passe doit contenir au moins 12 caractères."); process.exit(1); }
if (!["super_admin", "admin", "moderator"].includes(role)) { console.error("Rôle invalide."); process.exit(1); }

const salt = randomBytes(16).toString("hex");
const passwordHash = `scrypt$${salt}$${scryptSync(password, salt, 32).toString("hex")}`;
const db = new DatabaseSync(process.env.TANGOUIRA_DB ?? path.join(process.cwd(), "data", "tangouira.db"));
const mail = email.toLowerCase().trim();
const now = new Date().toISOString();
const row = db.prepare("SELECT id, data FROM users WHERE json_extract(data,'$.email') = ?").get(mail);

if (row) {
  const data = { ...JSON.parse(row.data), passwordHash, role, status: "actif" };
  db.prepare("UPDATE users SET data = ?, updated_at = ? WHERE id = ?").run(JSON.stringify(data), now, row.id);
  console.log(`Compte mis à jour : ${mail} (${role})`);
} else {
  const avatar = name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  const pos = db.prepare("SELECT COALESCE(MAX(position),0)+1 AS p FROM users").get().p;
  db.prepare("INSERT INTO users (id, data, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?)")
    .run(randomUUID().replace(/-/g, "").slice(0, 12), JSON.stringify({ name, email: mail, role, status: "actif", country: "Maroc", avatar, passwordHash }), pos, now, now);
  console.log(`Compte créé : ${mail} (${role})`);
}
db.close();
