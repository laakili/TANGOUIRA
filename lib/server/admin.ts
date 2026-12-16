import { collection, COLLECTIONS, type CollectionName } from "./db";
import { HttpError } from "./auth";
import { hashPassword } from "./password";
import { repo } from "./repo";
import type { User } from "../types";

/** Collections exposées à l'API d'administration et rôles autorisés en écriture. */
const WRITE_ROLES: Partial<Record<CollectionName, User["role"][]>> = {
  reviews: ["super_admin", "admin", "moderator"],
  messages: ["super_admin", "admin", "moderator"],
  testimonials: ["super_admin", "admin", "moderator"],
  users: ["super_admin", "admin"],
  settings: ["super_admin"],
};
const DEFAULT_WRITE: User["role"][] = ["super_admin", "admin"];
const HIDDEN: CollectionName[] = ["activity_log"];

export function adminCollection(name: string) {
  if (!(COLLECTIONS as readonly string[]).includes(name) || HIDDEN.includes(name as CollectionName)) {
    throw new HttpError(404, "Collection inconnue");
  }
  return collection<{ id: string } & Record<string, unknown>>(name as CollectionName);
}

export function assertCanWrite(admin: User, name: string) {
  const roles = WRITE_ROLES[name as CollectionName] ?? DEFAULT_WRITE;
  if (!roles.includes(admin.role)) throw new HttpError(403, "Droits insuffisants pour modifier cette collection");
}

/** Nettoie les données entrantes selon la collection (mots de passe, rôles…). */
export function sanitize(admin: User, name: string, data: Record<string, unknown>, existing?: Record<string, unknown>) {
  const out = { ...data };
  delete out.id; delete out.createdAt; delete out.updatedAt;
  if (name === "users") {
    delete out.passwordHash;
    if (typeof out.password === "string" && out.password.length > 0) {
      if (out.password.length < 8) throw new HttpError(422, "Mot de passe : 8 caractères minimum");
      out.passwordHash = hashPassword(out.password);
    }
    delete out.password;
    if (typeof out.email === "string") out.email = out.email.toLowerCase().trim();
    const nextRole = out.role as string | undefined;
    const elevated = ["super_admin", "admin", "moderator"];
    if (admin.role !== "super_admin" && ((nextRole && elevated.includes(nextRole)) || (existing && elevated.includes(existing.role as string)))) {
      throw new HttpError(403, "Seul un super administrateur peut gérer les comptes d'administration");
    }
  }
  if (name === "destinations" && typeof out.name === "string" && !out.slug) {
    out.slug = out.name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  if (name === "posts" && typeof out.title === "string" && !out.slug && !existing?.slug) {
    out.slug = out.title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  }
  return out;
}

export function stripSecrets<T extends Record<string, unknown>>(name: string, row: T): T {
  if (name !== "users") return row;
  const { passwordHash: _p, ...rest } = row;
  void _p;
  return rest as T;
}

const LABEL_FIELDS = ["name", "title", "ref", "itemName", "subject", "email", "city"];
export function labelOf(row: Record<string, unknown>) {
  for (const f of LABEL_FIELDS) if (typeof row[f] === "string") return row[f] as string;
  return String(row.id);
}

const NOUNS: Record<string, string> = {
  destinations: "la destination", tours: "la visite 360°", products: "le produit", itineraries: "l'itinéraire",
  accommodations: "l'hébergement", activities: "l'activité", restaurants: "le restaurant", podcasts: "le podcast",
  posts: "l'article", partners: "le partenaire", testimonials: "le témoignage", hero_slides: "la slide",
  users: "l'utilisateur", reservations: "la réservation", orders: "la commande", reviews: "l'avis",
  messages: "le message", settings: "les paramètres", fan_packs: "le pack", host_cities: "la ville hôte",
  transports: "l'offre transport", routes: "le trajet", artisans: "l'artisan", subscribers: "l'abonné",
};

export function logAction(admin: User, verb: "a créé" | "a modifié" | "a supprimé" | "a déplacé", name: string, row: Record<string, unknown>, detail?: string) {
  repo.log().create({ actor: admin.name, action: `${verb} ${NOUNS[name] ?? name}`, target: labelOf(row), detail });
}
