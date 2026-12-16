"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T = unknown>(url: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(url, {
    method: opts.method ?? (opts.body !== undefined ? "POST" : "GET"),
    headers: opts.body !== undefined ? { "content-type": "application/json" } : undefined,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error ?? `Erreur ${res.status}`);
  return data as T;
}

// ─── Toasts ────────────────────────────────────────────────────────────────

export type ToastTone = "success" | "error" | "info";
export interface ToastMsg { id: number; tone: ToastTone; text: string }
type Listener = (t: ToastMsg) => void;
const listeners = new Set<Listener>();
let seq = 0;

function emit(tone: ToastTone, text: string) {
  const t = { id: ++seq, tone, text };
  listeners.forEach((l) => l(t));
}

export const toast = {
  success: (text: string) => emit("success", text),
  error: (text: string) => emit("error", text),
  info: (text: string) => emit("info", text),
  subscribe(l: Listener) { listeners.add(l); return () => { listeners.delete(l); }; },
};

// ─── Hook collection admin ─────────────────────────────────────────────────

export function useAdminCollection<T extends { id: string }>(name: string, { order = "position" as "position" | "recent" } = {}) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const base = `/api/admin/c/${name}`;
  const alive = useRef(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api<T[]>(`${base}${order === "recent" ? "?order=recent" : ""}`);
      if (alive.current) { setRows(data); setError(null); }
    } catch (e) {
      if (alive.current) setError((e as Error).message);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [base, order]);

  useEffect(() => { alive.current = true; reload(); return () => { alive.current = false; }; }, [reload]);

  const create = useCallback(async (data: Partial<T>, msg = "Élément créé") => {
    try {
      const row = await api<T>(base, { body: data });
      setRows((r) => (order === "recent" ? [row, ...r] : [...r, row]));
      toast.success(msg);
      return row;
    } catch (e) { toast.error((e as Error).message); throw e; }
  }, [base, order]);

  const update = useCallback(async (id: string, patch: Partial<T>, msg: string | false = "Modifications enregistrées") => {
    try {
      const row = await api<T>(`${base}/${id}`, { method: "PATCH", body: patch });
      setRows((r) => r.map((x) => (x.id === id ? row : x)));
      if (msg) toast.success(msg);
      return row;
    } catch (e) { toast.error((e as Error).message); throw e; }
  }, [base]);

  const remove = useCallback(async (id: string, msg = "Élément supprimé") => {
    try {
      await api(`${base}/${id}`, { method: "DELETE" });
      setRows((r) => r.filter((x) => x.id !== id));
      toast.success(msg);
    } catch (e) { toast.error((e as Error).message); throw e; }
  }, [base]);

  const move = useCallback(async (id: string, direction: "up" | "down") => {
    setRows((r) => {
      const i = r.findIndex((x) => x.id === id);
      const j = direction === "up" ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= r.length) return r;
      const copy = [...r];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
    try { await api(`${base}/${id}/move`, { body: { direction } }); } catch (e) { toast.error((e as Error).message); reload(); }
  }, [base, reload]);

  return { rows, setRows, loading, error, reload, create, update, remove, move };
}

// ─── Formats ───────────────────────────────────────────────────────────────

export const fmtMAD = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} MAD`;
export const fmtNum = (n: number) => n.toLocaleString("fr-FR");
export const fmtCompact = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(".", ",")} M` : n >= 10_000 ? `${Math.round(n / 1000)} k` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(".", ",")} k` : String(n));
export const fmtDate = (s?: string, withTime = false) => {
  if (!s) return "—";
  const d = new Date(s.length === 10 ? `${s}T12:00:00` : s);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
};
export const timeAgo = (s?: string) => {
  if (!s) return "";
  const diff = (Date.now() - Date.parse(s)) / 1000;
  if (diff < 60) return "à l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 86400 * 30) return `il y a ${Math.floor(diff / 86400)} j`;
  return fmtDate(s);
};

export function downloadCsv(collection: string) {
  window.location.href = `/api/admin/export?collection=${encodeURIComponent(collection)}`;
}
