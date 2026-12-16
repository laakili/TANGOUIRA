"use client";
// Authentification admin côté client : la session réelle est un cookie HttpOnly signé côté serveur.
const CACHE_KEY = "tng_admin_session";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "super_admin" | "admin" | "moderator";
  avatar: string;
}

function cache(user: AdminUser | null) {
  try {
    if (user) sessionStorage.setItem(CACHE_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(CACHE_KEY);
  } catch { /* stockage indisponible */ }
}

export async function login(email: string, password: string): Promise<AdminUser> {
  const res = await fetch("/api/admin/login", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Connexion impossible");
  cache(data);
  return data;
}

export async function logout(): Promise<void> {
  cache(null);
  await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
}

/** Session mise en cache pour un affichage immédiat (non fiable pour la sécurité). */
export function getSession(): AdminUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch { return null; }
}

/** Vérifie la session auprès du serveur. */
export async function fetchSession(): Promise<AdminUser | null> {
  const res = await fetch("/api/admin/me", { cache: "no-store" }).catch(() => null);
  if (!res || !res.ok) { cache(null); return null; }
  const user = (await res.json()) as AdminUser;
  cache(user);
  return user;
}
