"use client";
import { useEffect, useSyncExternalStore } from "react";
import { api } from "./api";
import type { User } from "../types";

export type SessionUser = Omit<User, "passwordHash">;

type State = { user: SessionUser | null; loaded: boolean };
let state: State = { user: null, loaded: false };
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function refreshSession(): Promise<void> {
  inflight ??= api<SessionUser | null>("/api/auth/me")
    .then((user) => set({ user, loaded: true }))
    .catch(() => set({ user: null, loaded: true }))
    .finally(() => { inflight = null; });
  return inflight;
}

export async function loginUser(email: string, password: string) {
  const user = await api<SessionUser>("/api/auth/login", { body: { email, password } });
  set({ user, loaded: true });
  return user;
}

export async function registerUser(data: { name: string; email: string; password: string; country?: string; newsletter?: boolean }) {
  const user = await api<SessionUser>("/api/auth/register", { body: data });
  set({ user, loaded: true });
  return user;
}

export async function logoutUser() {
  await api("/api/auth/logout", { method: "POST" }).catch(() => {});
  set({ user: null });
}

export function setSessionUser(user: SessionUser | null) { set({ user }); }

/** Demande d'ouverture de la fenêtre de connexion depuis n'importe quel composant. */
export function requestLogin(tab: "login" | "register" = "login") {
  window.dispatchEvent(new CustomEvent("tgr:auth", { detail: tab }));
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const SERVER: State = { user: null, loaded: false };

export function useSession() {
  const s = useSyncExternalStore(subscribe, () => state, () => SERVER);
  useEffect(() => { if (!state.loaded) refreshSession(); }, []);
  return s;
}
