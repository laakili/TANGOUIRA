import { getDestinations, getActivities, getRestaurants, getAccommodations, getTours } from "./repo";
import type { Destination, Accommodation, ActivityItem, Restaurant, VirtualTour } from "../types";

/**
 * Moteur de planification TANGOUIRA.
 * Construit un programme jour par jour à partir du catalogue réel :
 * choix des étapes selon les centres d'intérêt, ordre géographique,
 * hébergements adaptés au budget, activités, restaurants et visites 360°.
 */

export type Budget = "economique" | "moyen" | "premium" | "luxe";

export interface PlanItem { time: string; label: string; type: "culture" | "food" | "hotel" | "transport" | "activity" | "360" | "free"; href?: string; price?: number }
export interface PlanDay { day: number; city: string; title: string; items: PlanItem[]; stay?: { id: string; name: string; price: number } }
export interface Plan {
  title: string;
  description: string;
  days: number;
  budget: Budget;
  interests: string[];
  destinations: string[];
  highlights: string[];
  image: string;
  program: PlanDay[];
  estimate: { perPerson: number; total: number; travelers: number; breakdown: Record<string, number> };
  engine: "tangouira" | "claude";
}

export interface PlanInput {
  days: number;
  budget: Budget;
  interests: string[];
  group?: string;
  travelers?: number;
  startCity?: string;
  destinations?: string[]; // étapes imposées (circuits du catalogue)
  title?: string;
}

const INTEREST_TAGS: Record<string, string[]> = {
  culture: ["culture", "histoire", "archeologie", "cinema"],
  aventure: ["aventure", "randonnee", "montagne", "camping"],
  plage: ["balneaire", "surf"],
  gastronomie: ["gastronomie", "culture"],
  artisanat: ["artisanat", "culture", "shopping"],
  nature: ["nature", "randonnee", "montagne"],
  spiritualite: ["spiritualite", "histoire"],
  sport: ["surf", "aventure"],
  photo: ["photographie", "nature", "culture"],
  desert: ["desert", "aventure", "camping"],
  musique: ["musique", "culture"],
  wellness: ["luxe", "balneaire"],
  football: ["cdm2030", "urbain"],
  famille: ["nature", "balneaire"],
};
const ACTIVITY_CATS: Record<string, string[]> = {
  culture: ["Culture"], aventure: ["Aventure", "Désert"], plage: ["Sport"], gastronomie: ["Gastronomie"],
  artisanat: ["Artisanat"], nature: ["Aventure"], sport: ["Sport", "Aventure"], desert: ["Désert"],
  wellness: ["Bien-être"], photo: ["Culture"], musique: ["Culture"], spiritualite: ["Culture"],
};
const PRICE_BAND: Record<Budget, [number, number]> = { economique: [0, 600], moyen: [400, 1300], premium: [900, 3000], luxe: [1800, 99999] };
const DAILY_EXTRAS: Record<Budget, { food: number; transport: number }> = {
  economique: { food: 180, transport: 120 }, moyen: { food: 350, transport: 250 }, premium: { food: 650, transport: 450 }, luxe: { food: 1200, transport: 900 },
};

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  casablanca: { lat: 33.5731, lng: -7.5898 }, marrakech: { lat: 31.6295, lng: -7.9811 }, fes: { lat: 34.0331, lng: -5.0003 },
  rabat: { lat: 34.0209, lng: -6.8416 }, agadir: { lat: 30.4278, lng: -9.5981 }, tanger: { lat: 35.7595, lng: -5.834 },
  ouarzazate: { lat: 30.9189, lng: -6.8934 },
};

function matchDestination(name: string, all: Destination[]) {
  const n = norm(name);
  return all.find((d) => norm(d.name) === n || norm(d.slug) === n) ?? all.find((d) => norm(d.name).includes(n) || n.includes(norm(d.name).split(" ")[0]));
}

function pickStay(dest: Destination, budget: Budget, stays: Accommodation[]) {
  const [lo, hi] = PRICE_BAND[budget];
  const here = stays.filter((s) => s.destinationId === dest.id);
  if (!here.length) return undefined;
  const inBand = here.filter((s) => s.pricePerNight >= lo && s.pricePerNight <= hi);
  const pool = inBand.length ? inBand : here;
  const mid = (lo + Math.min(hi, 6000)) / 2;
  return [...pool].sort((a, b) => Math.abs(a.pricePerNight - mid) - Math.abs(b.pricePerNight - mid) || b.rating - a.rating)[0];
}

const cityKey = (d: Destination) => norm(d.name.split(/[ &]/)[0]);
const sameCity = (d: Destination, city: string) => {
  const c = norm(city);
  return c.includes(cityKey(d)) || norm(d.name).includes(c) || (d.slug === "sahara" && c.includes("merzouga")) || (d.slug === "ouarzazate" && c.includes("ouarzazate"));
};

/** Ordonne les étapes au plus proche voisin depuis la ville d'arrivée. */
function orderFrom(route: Destination[], startCity?: string) {
  if (route.length < 2) return route;
  let cur = CITY_COORDS[norm(startCity ?? "")] ?? route[0].coordinates;
  const left = [...route];
  const ordered: Destination[] = [];
  while (left.length) {
    left.sort((a, b) => km(cur, a.coordinates) - km(cur, b.coordinates));
    const nxt = left.shift()!;
    ordered.push(nxt);
    cur = nxt.coordinates;
  }
  return ordered;
}

export function buildPlan(input: PlanInput): Omit<Plan, "engine"> {
  const days = Math.max(1, Math.min(21, Math.round(input.days)));
  const budget = input.budget;
  const interests = input.interests.length ? input.interests : ["culture"];
  const travelers = Math.max(1, Math.min(12, input.travelers ?? (input.group === "solo" ? 1 : input.group === "famille" ? 4 : input.group === "amis" ? 4 : 2)));

  const all = getDestinations();
  const acts = getActivities();
  const restos = getRestaurants();
  const stays = getAccommodations();
  const tours = getTours();

  // 1. Choix des étapes
  let route: Destination[] = [];
  if (input.destinations?.length) {
    route = input.destinations.map((n) => matchDestination(n, all)).filter((d): d is Destination => !!d);
    route = route.filter((d, i) => route.findIndex((x) => x.id === d.id) === i);
  }
  if (!route.length) {
    const tags = interests.flatMap((i) => INTEREST_TAGS[i] ?? [i]).map(norm);
    const scored = all
      .map((d) => ({ d, score: d.category.map(norm).filter((c) => tags.includes(c)).length * 10 + d.rating + (d.unesco && interests.includes("culture") ? 3 : 0) }))
      .sort((a, b) => b.score - a.score);
    const stops = Math.max(1, Math.min(6, Math.round(days / 2.4)));
    route = scored.slice(0, stops).map((s) => s.d);

    const startDest = input.startCity ? matchDestination(input.startCity, all) : undefined;
    if (startDest && !route.some((d) => d.id === startDest.id) && route.length < stops + 1 && days >= 3) route.unshift(startDest);
    route = orderFrom(route, input.startCity);
  }
  else if (input.startCity) {
    // étapes choisies par le voyageur : ordre géographique depuis la ville d'arrivée
    route = orderFrom(route, input.startCity);
  }
  if (route.length > days) route = route.slice(0, days);

  // 2. Répartition des jours (plus de jours aux étapes riches)
  const alloc = route.map(() => 1);
  let rest = days - route.length;
  let k = 0;
  while (rest > 0) { alloc[k % route.length]++; rest--; k++; }

  // 3. Programme détaillé
  const program: PlanDay[] = [];
  const usedActs = new Set<string>();
  const usedRestos = new Set<string>();
  const cost = { hebergement: 0, activites: 0, repas: 0, transport: 0 };
  let dayN = 0;

  route.forEach((dest, si) => {
    const cityActs = acts.filter((a) => a.destinationId === dest.id || sameCity(dest, a.destination));
    const preferred = cityActs.filter((a) => interests.some((i) => (ACTIVITY_CATS[i] ?? []).includes(a.category)));
    const actPool = [...preferred, ...cityActs.filter((a) => !preferred.includes(a))];
    const cityRestos = restos.filter((r) => sameCity(dest, r.city));
    const cityTours: VirtualTour[] = tours.filter((t) => t.destinationId === dest.id);
    const stay = pickStay(dest, budget, stays);
    const highlights = [...dest.highlights];

    for (let d = 0; d < alloc[si]; d++) {
      dayN++;
      const items: PlanItem[] = [];
      const first = d === 0;
      if (first && si > 0) {
        const prev = route[si - 1];
        const dist = km(prev.coordinates, dest.coordinates) * 1.3;
        const hours = Math.max(1, Math.round(dist / 75));
        items.push({ time: "08h30", label: `Route ${prev.name.split(" ")[0]} → ${dest.name} (≈ ${Math.round(dist)} km, ${hours} h)`, type: "transport" });
        cost.transport += Math.round(dist * (budget === "economique" ? 0.6 : budget === "moyen" ? 1.4 : 2.6));
      } else if (first) {
        items.push({ time: "10h00", label: `Arrivée à ${dest.name}${stay ? `, installation — ${stay.name}` : ""}`, type: "hotel", href: stay ? `/reserver/hebergements?q=${encodeURIComponent(stay.name)}` : undefined });
      }
      const morningSite = highlights.shift() ?? dest.highlights[d % dest.highlights.length];
      items.push({ time: first && si > 0 ? "13h30" : first ? "11h00" : "09h30", label: `Visite : ${morningSite}`, type: "culture", href: `/explorer/destinations/${dest.slug}` });

      if (first && cityTours[0]) {
        items.push({ time: "18h30", label: `Revivez le lieu en 360° : ${cityTours[0].title}`, type: "360", href: `/360/visites/${cityTours[0].id}` });
      }

      const act = actPool.find((a) => !usedActs.has(a.id) && !(a.duration.includes("jours") && alloc[si] - d < 2));
      if (act) {
        usedActs.add(act.id);
        items.push({ time: first && si > 0 ? "16h00" : "14h30", label: `${act.name} (${act.duration})`, type: "activity", href: `/reserver/activites?q=${encodeURIComponent(act.name)}`, price: act.price });
        cost.activites += act.price;
      } else {
        const aft = highlights.shift();
        items.push({ time: "15h00", label: aft ? `Découverte : ${aft}` : "Temps libre — flânerie dans les souks et pause thé à la menthe", type: aft ? "culture" : "free" });
      }

      const resto = cityRestos.find((r) => !usedRestos.has(r.id));
      if (resto) {
        usedRestos.add(resto.id);
        items.push({ time: "20h00", label: `Dîner chez ${resto.name} — ${resto.speciality}`, type: "food", href: `/reserver/restaurants?q=${encodeURIComponent(resto.name)}`, price: resto.avgPrice });
      } else {
        items.push({ time: "20h00", label: budget === "luxe" || budget === "premium" ? "Dîner gastronomique dans un riad" : "Dîner de spécialités locales", type: "food" });
      }

      cost.hebergement += stay ? Math.round((stay.pricePerNight * Math.ceil(travelers / 2)) / travelers) : 0;
      cost.repas += DAILY_EXTRAS[budget].food;
      cost.transport += Math.round(DAILY_EXTRAS[budget].transport / 3);

      items.sort((a, b) => a.time.localeCompare(b.time));
      program.push({
        day: dayN,
        city: dest.name,
        title: first ? (si === 0 ? `Bienvenue à ${dest.name}` : `Cap sur ${dest.name}`) : `${dest.name} — ${morningSite}`,
        items,
        stay: stay ? { id: stay.id, name: stay.name, price: stay.pricePerNight } : undefined,
      });
    }
  });

  const perPerson = Object.values(cost).reduce((a, b) => a + b, 0);
  const names = route.map((d) => d.name);
  const themeWords: Record<string, string> = { culture: "Culture", gastronomie: "Saveurs", desert: "Désert", plage: "Océan", aventure: "Aventure", nature: "Nature", artisanat: "Artisanat", football: "Football", photo: "Photo", wellness: "Bien-être", musique: "Musique", spiritualite: "Spiritualité", sport: "Sport" };
  const theme = interests.slice(0, 2).map((i) => themeWords[i] ?? i).join(" & ");

  return {
    title: input.title ?? `${days} jour${days > 1 ? "s" : ""} — ${names.slice(0, 3).map((n) => n.split(" ")[0]).join(", ")}${theme ? ` · ${theme}` : ""}`,
    description: `Un voyage de ${days} jour${days > 1 ? "s" : ""} en ${route.length} étape${route.length > 1 ? "s" : ""} (${names.join(" → ")}), pensé pour ${input.group === "famille" ? "une famille" : input.group === "solo" ? "un voyage en solo" : input.group === "amis" ? "un groupe d'amis" : "deux"} avec un budget ${budget}. Hébergements, activités et tables sont sélectionnés dans le catalogue TANGOUIRA et réservables en un clic.`,
    days,
    budget,
    interests,
    destinations: names,
    highlights: route.flatMap((d) => d.highlights.slice(0, 1)).concat(program.flatMap((p) => p.items.filter((i) => i.type === "activity").map((i) => i.label.split(" (")[0]))).slice(0, 6),
    image: route[0]?.image ?? "",
    program,
    estimate: { perPerson, total: perPerson * travelers, travelers, breakdown: cost },
  };
}

export type { ActivityItem, Restaurant };
