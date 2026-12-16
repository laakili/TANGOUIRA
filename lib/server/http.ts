import { HttpError } from "./auth";

export { HttpError };

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

/** Enveloppe une route : convertit les erreurs en réponses JSON propres. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response> | Response) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error("[api]", e);
      return json({ error: "Erreur interne du serveur" }, 500);
    }
  };
}

export async function body<T = Record<string, unknown>>(req: Request): Promise<T> {
  try { return (await req.json()) as T; } catch { throw new HttpError(400, "Corps JSON invalide"); }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function str(v: unknown, field: string, { min = 1, max = 2000, optional = false } = {}): string {
  if (v === undefined || v === null || v === "") {
    if (optional) return "";
    throw new HttpError(422, `Le champ « ${field} » est requis`);
  }
  const s = String(v).trim();
  if (s.length < min) throw new HttpError(422, `Le champ « ${field} » est trop court`);
  if (s.length > max) throw new HttpError(422, `Le champ « ${field} » est trop long`);
  return s;
}

export function email(v: unknown): string {
  const s = str(v, "email", { max: 160 }).toLowerCase();
  if (!EMAIL.test(s)) throw new HttpError(422, "Adresse email invalide");
  return s;
}

export function num(v: unknown, field: string, { min = -Infinity, max = Infinity, int = false } = {}): number {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new HttpError(422, `Le champ « ${field} » doit être un nombre`);
  if (int && !Number.isInteger(n)) throw new HttpError(422, `Le champ « ${field} » doit être un entier`);
  if (n < min || n > max) throw new HttpError(422, `Le champ « ${field} » est hors limites`);
  return n;
}

export function dateStr(v: unknown, field: string, { notPast = false } = {}): string {
  const s = str(v, field, { max: 10 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s))) throw new HttpError(422, `Date « ${field} » invalide`);
  if (notPast && s < new Date().toISOString().slice(0, 10)) throw new HttpError(422, `La date « ${field} » est passée`);
  return s;
}
