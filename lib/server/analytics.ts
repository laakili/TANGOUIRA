import { repo } from "./repo";
import type { AnalyticsDay } from "../types";

type Counters = AnalyticsDay & { _singlePage?: number; _durTotal?: number; _durCount?: number };

const today = () => new Date().toISOString().slice(0, 10);

function emptyDay(date: string): Omit<Counters, "id"> {
  return {
    date, visits: 0, uniqueVisitors: 0, pageViews: 0, tours360: 0, aiItineraries: 0, signups: 0,
    bounceRate: 0, avgSessionSec: 0, sources: {}, countries: {}, devices: {}, _singlePage: 0, _durTotal: 0, _durCount: 0,
  };
}

/** Met à jour le compteur du jour (lecture-modification-écriture synchrone : atomique dans le processus). */
export function bumpDay(mutate: (d: Counters) => void) {
  const id = today();
  const col = repo.analytics();
  const cur = (col.get(id) as Counters | null) ?? (col.create({ ...emptyDay(id) } as Partial<AnalyticsDay> & Record<string, unknown>, { id }) as Counters);
  const next = structuredClone(cur);
  mutate(next);
  next.bounceRate = next.visits ? Math.round(((next._singlePage ?? 0) / next.visits) * 1000) / 10 : 0;
  next.avgSessionSec = next._durCount ? Math.round((next._durTotal ?? 0) / next._durCount) : 0;
  col.update(id, next as Partial<AnalyticsDay> & Record<string, unknown>);
}

const inc = (o: Record<string, number>, k: string, by = 1) => { o[k] = (o[k] ?? 0) + by; };

const COUNTRY: Record<string, string> = {
  MA: "Maroc", FR: "France", ES: "Espagne", DE: "Allemagne", GB: "Royaume-Uni", US: "États-Unis", BE: "Belgique",
  IT: "Italie", CA: "Canada", CH: "Suisse", NL: "Pays-Bas", PT: "Portugal", DZ: "Algérie", TN: "Tunisie", SA: "Arabie saoudite", AE: "Émirats arabes unis",
};

/** Pays approximé par la région de langue du navigateur (aucune géolocalisation IP). */
export function countryFrom(acceptLanguage: string | null) {
  const m = acceptLanguage?.match(/^[a-z]{2,3}-([A-Z]{2})/i);
  const code = m?.[1]?.toUpperCase();
  return (code && COUNTRY[code]) || "Autres";
}

export function deviceFrom(ua: string) {
  if (/ipad|tablet/i.test(ua)) return "Tablette";
  if (/mobi|android|iphone/i.test(ua)) return "Mobile";
  return "Desktop";
}

export function sourceFrom(referrer: string, host: string) {
  if (!referrer) return "Direct";
  let h = "";
  try { h = new URL(referrer).hostname; } catch { return "Direct"; }
  if (h === host || h.endsWith(`.${host}`)) return "Direct";
  if (/google|bing|duckduckgo|yahoo|ecosia|qwant/.test(h)) return "Organique";
  if (/facebook|instagram|t\.co|twitter|x\.com|tiktok|linkedin|youtube|pinterest|whatsapp/.test(h)) return "Réseaux sociaux";
  if (/mail|outlook/.test(h)) return "Email";
  return "Partenaires";
}

export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor/i.test(ua);

export { inc };
