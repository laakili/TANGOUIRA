import { HttpError } from "./auth";

type Bucket = { count: number; reset: number };
const g = globalThis as typeof globalThis & { __tngRate?: Map<string, Bucket> };
const buckets = (g.__tngRate ??= new Map());

export function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim();
}

/** Limite simple en mémoire (un seul processus) : `max` requêtes par fenêtre de `windowMs`. */
export function rateLimit(req: Request, scope: string, max: number, windowMs: number, extraKey = "") {
  const key = `${scope}:${clientIp(req)}:${extraKey}`;
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 20_000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return;
  }
  b.count++;
  if (b.count > max) {
    const wait = Math.ceil((b.reset - now) / 60_000);
    throw new HttpError(429, `Trop de tentatives. Réessayez dans ${wait} minute${wait > 1 ? "s" : ""}.`);
  }
}
