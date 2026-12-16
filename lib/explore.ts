// Outils partagés (client et serveur) pour explorer les destinations.

export const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Catégories affichées, chacune regroupant plusieurs étiquettes des fiches. */
export const CATEGORY_DEFS: { label: string; emoji: string; tags: string[] }[] = [
  { label: "Culture", emoji: "🏛", tags: ["culture", "histoire", "archeologie"] },
  { label: "Désert", emoji: "🐪", tags: ["desert"] },
  { label: "Balnéaire", emoji: "🌊", tags: ["balneaire", "surf"] },
  { label: "Nature", emoji: "🌲", tags: ["nature", "montagne", "randonnee", "camping"] },
  { label: "Aventure", emoji: "🧗", tags: ["aventure"] },
  { label: "Gastronomie", emoji: "🍲", tags: ["gastronomie"] },
  { label: "Artisanat", emoji: "🏺", tags: ["artisanat", "shopping"] },
  { label: "Spiritualité", emoji: "🕌", tags: ["spiritualite"] },
  { label: "Musique", emoji: "🎶", tags: ["musique"] },
  { label: "Cinéma", emoji: "🎬", tags: ["cinema"] },
  { label: "Photographie", emoji: "📷", tags: ["photographie"] },
  { label: "Luxe", emoji: "✨", tags: ["luxe"] },
  { label: "Ville", emoji: "🏙", tags: ["urbain"] },
  { label: "Coupe du Monde 2030", emoji: "⚽", tags: ["cdm2030"] },
];

export function matchesCategory(categories: string[], label: string) {
  const def = CATEGORY_DEFS.find((c) => norm(c.label) === norm(label));
  const tags = def ? def.tags : [norm(label)];
  return categories.some((c) => tags.includes(norm(c)));
}

// ── Saisons ───────────────────────────────────────────────────────────────
export const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
export const MONTHS_SHORT = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

const MONTH_TOKENS: [RegExp, number][] = [
  [/^jan/, 1], [/^fev/, 2], [/^mar/, 3], [/^avr/, 4], [/^mai/, 5], [/^juin/, 6],
  [/^juil/, 7], [/^aou/, 8], [/^sep/, 9], [/^oct/, 10], [/^nov/, 11], [/^dec/, 12],
];
const monthOf = (word: string) => MONTH_TOKENS.find(([re]) => re.test(norm(word)))?.[1];

/** « Mars – Mai, Septembre – Novembre » → [3,4,5,9,10,11] ; « Toute l'année » → 1…12. */
export function seasonMonths(bestSeason: string): number[] {
  const s = norm(bestSeason);
  if (!s || s.includes("toute")) return MONTHS.map((_, i) => i + 1);
  const out = new Set<number>();
  for (const part of s.split(/[,;/]| et /)) {
    const [a, b] = part.split(/[-–—]| a /).map((x) => monthOf(x.trim())).filter((x): x is number => !!x);
    if (!a) continue;
    const end = b ?? a;
    for (let m = a, guard = 0; guard < 12; guard++) { out.add(m); if (m === end) break; m = (m % 12) + 1; }
  }
  return out.size ? [...out].sort((x, y) => x - y) : MONTHS.map((_, i) => i + 1);
}

// ── Distances ─────────────────────────────────────────────────────────────
export const ARRIVAL_CITIES: { name: string; airport: string; lat: number; lng: number }[] = [
  { name: "Casablanca", airport: "Aéroport Mohammed V", lat: 33.3675, lng: -7.5898 },
  { name: "Marrakech", airport: "Aéroport Menara", lat: 31.6069, lng: -8.0363 },
  { name: "Fès", airport: "Aéroport Fès-Saïss", lat: 33.9273, lng: -4.9779 },
  { name: "Tanger", airport: "Aéroport Ibn Battouta", lat: 35.7269, lng: -5.9169 },
  { name: "Rabat", airport: "Aéroport Rabat-Salé", lat: 34.0515, lng: -6.7515 },
  { name: "Agadir", airport: "Aéroport Al Massira", lat: 30.325, lng: -9.4131 },
  { name: "Ouarzazate", airport: "Aéroport de Ouarzazate", lat: 30.9391, lng: -6.9094 },
];

export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Distance routière estimée (vol d'oiseau × 1,3) et durée à 75 km/h de moyenne. */
export function roadEstimate(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const road = Math.round(km(a, b) * 1.3);
  const hours = road / 75;
  return { km: road, label: road < 15 ? "sur place" : `≈ ${road} km · ${hours < 1 ? `${Math.round(hours * 60)} min` : `${Math.round(hours * 2) / 2} h`.replace(".", ",")}` };
}
