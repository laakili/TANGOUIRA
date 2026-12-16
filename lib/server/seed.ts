import type { DatabaseSync } from "node:sqlite";
import {
  destinations, virtualTours, products, itineraries, accommodations, podcasts,
  testimonials, fanExperience2030,
} from "../data";
import { defaultHeroSlides } from "../heroData";
import {
  extraDestinations, extraTours, panoramaTours, artisans, extraProducts, extraItineraries,
  extraAccommodations, activities, restaurants, transports, routes, posts, partners,
  extraTestimonials, extraPodcasts, img,
} from "./seed-content";
import { hashPassword } from "./password";
import { DATA_MODE } from "./mode";
import { randomBytes } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import type {
  User, Reservation, Order, Review, Subscriber, ContactMessage, AnalyticsDay,
  SiteSettings, ReservationStatus, OrderStatus, LogEntry,
} from "../types";

// Générateur pseudo-aléatoire déterministe (mulberry32) : même base à chaque réinitialisation.
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const R = rng(2030);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(R() * arr.length)];
const int = (min: number, max: number) => Math.floor(R() * (max - min + 1)) + min;
const weighted = <T,>(pairs: [T, number][]): T => {
  const total = pairs.reduce((s, [, w]) => s + w, 0);
  let x = R() * total;
  for (const [v, w] of pairs) { if ((x -= w) <= 0) return v; }
  return pairs[0][0];
};

const DAY = 86_400_000;
const TODAY = new Date(Date.UTC(2026, 11, 15));
const iso = (d: Date) => d.toISOString();
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);

// ─── Profils voyageurs ─────────────────────────────────────────────────────

const PEOPLE: [string, string, string][] = [
  ["Sophie", "Martin", "France"], ["Jean-Paul", "Lefèvre", "France"], ["Yuki", "Tanaka", "Japon"],
  ["María", "García", "Espagne"], ["Lena", "Dubois", "Belgique"], ["Karim", "Benali", "Maroc"],
  ["James", "Thompson", "Royaume-Uni"], ["Amélie", "Fontaine", "France"], ["Carlos", "Rodríguez", "Espagne"],
  ["Sophie", "Müller", "Allemagne"], ["Luca", "Rossi", "Italie"], ["Emma", "Johnson", "États-Unis"],
  ["Noah", "Williams", "Canada"], ["Fatima", "Zahra", "Maroc"], ["Omar", "Haddad", "Émirats arabes unis"],
  ["Hannah", "Schmidt", "Allemagne"], ["Pedro", "Almeida", "Portugal"], ["Chloé", "Bernard", "France"],
  ["Lucas", "Moreau", "Suisse"], ["Aya", "Nakamura", "Japon"], ["Sven", "Larsen", "Danemark"],
  ["Inès", "Haddou", "Maroc"], ["Mehdi", "Alaoui", "Maroc"], ["Olivia", "Brown", "Royaume-Uni"],
  ["Matteo", "Bianchi", "Italie"], ["Zoé", "Lambert", "Belgique"], ["Ahmed", "El Idrissi", "Maroc"],
  ["Isabella", "Silva", "Brésil"], ["Daniel", "Kim", "Corée du Sud"], ["Nora", "Jensen", "Norvège"],
  ["Thomas", "Girard", "France"], ["Salma", "Bennani", "Maroc"], ["Ethan", "Miller", "États-Unis"],
  ["Clara", "Weber", "Autriche"], ["Youssef", "Tazi", "Maroc"], ["Léa", "Rousseau", "Canada"],
  ["Hugo", "Petit", "France"], ["Mia", "Fischer", "Allemagne"], ["Ali", "Hassan", "Arabie saoudite"],
  ["Elena", "Popescu", "Roumanie"], ["Julien", "Blanc", "France"], ["Nadia", "Cherkaoui", "Maroc"],
  ["Ryan", "O'Connor", "Irlande"], ["Sofia", "Lopez", "Mexique"], ["Victor", "Dupont", "France"],
  ["Hiba", "Lahlou", "Maroc"], ["Anna", "Kowalska", "Pologne"], ["Felix", "Wagner", "Allemagne"],
  ["Camille", "Faure", "France"], ["Liam", "Smith", "Australie"], ["Rania", "Saidi", "Tunisie"],
  ["Gabriel", "Martins", "Portugal"], ["Eva", "Novak", "Tchéquie"], ["Samir", "Ouali", "Algérie"],
  ["Julia", "Andersson", "Suède"], ["Antoine", "Mercier", "France"], ["Lina", "Berrada", "Maroc"],
  ["Marco", "Ferrari", "Italie"], ["Grace", "Lee", "Singapour"], ["Paul", "Durand", "France"],
  ["Laila", "Fassi", "Maroc"], ["Oscar", "Nilsson", "Suède"], ["Aurore", "Leroy", "France"],
  ["Diego", "Torres", "Argentine"], ["Meryem", "Amrani", "Maroc"], ["Ben", "Taylor", "Royaume-Uni"],
  ["Charlotte", "Roux", "Suisse"], ["Hamza", "Kettani", "Maroc"], ["Ingrid", "Berg", "Norvège"],
  ["Nathan", "Fournier", "France"], ["Yasmine", "Chraibi", "Maroc"], ["Kenji", "Sato", "Japon"],
  ["Alice", "Girard", "Belgique"], ["Rafael", "Costa", "Brésil"], ["Ella", "Murphy", "Irlande"],
  ["Adam", "Zemmouri", "Maroc"], ["Louise", "Chevalier", "France"], ["Tom", "Becker", "Allemagne"],
  ["Sara", "Jabri", "Maroc"], ["Jack", "Wilson", "Nouvelle-Zélande"],
];

const FLAGS: Record<string, string> = {
  France: "🇫🇷", Japon: "🇯🇵", "Pays-Bas": "🇳🇱", Espagne: "🇪🇸", Belgique: "🇧🇪", Maroc: "🇲🇦", "Royaume-Uni": "🇬🇧",
  Allemagne: "🇩🇪", Italie: "🇮🇹", "États-Unis": "🇺🇸", Canada: "🇨🇦", "Émirats arabes unis": "🇦🇪",
  Portugal: "🇵🇹", Suisse: "🇨🇭", Danemark: "🇩🇰", Brésil: "🇧🇷", "Corée du Sud": "🇰🇷", Norvège: "🇳🇴",
  Autriche: "🇦🇹", "Arabie saoudite": "🇸🇦", Roumanie: "🇷🇴", Irlande: "🇮🇪", Mexique: "🇲🇽",
  Pologne: "🇵🇱", Australie: "🇦🇺", Tunisie: "🇹🇳", Tchéquie: "🇨🇿", Algérie: "🇩🇿", Suède: "🇸🇪",
  Singapour: "🇸🇬", Argentine: "🇦🇷", "Nouvelle-Zélande": "🇳🇿",
};
export const countryFlag = (c?: string) => (c && FLAGS[c]) || "🌍";

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");

const REVIEW_TEXTS: Record<string, string[]> = {
  destination: [
    "Une ville fascinante, on y reviendra sans hésiter. Prévoir de bonnes chaussures !",
    "Magnifique, surtout tôt le matin avant l'arrivée des groupes.",
    "Le guide recommandé par TANGOUIRA était passionnant, il a rendu la visite vivante.",
    "Ambiance incroyable et habitants très accueillants. Un coup de cœur.",
    "Très beau mais un peu trop touristique en plein mois d'août.",
  ],
  product: [
    "Qualité exceptionnelle, encore plus beau qu'en photo. Emballage très soigné.",
    "Livraison rapide en France, l'artisan a même glissé un petit mot. Merci !",
    "Conforme à la description, les finitions sont superbes.",
    "Un peu long à arriver mais la pièce est magnifique.",
    "Parfait pour offrir, tout le monde me demande d'où il vient.",
  ],
  accommodation: [
    "Riad splendide, personnel aux petits soins et petit-déjeuner copieux sur la terrasse.",
    "Chambre impeccable, emplacement idéal pour visiter la médina à pied.",
    "Le hammam du riad est un vrai plus après une journée de visite.",
    "Très bon rapport qualité-prix, je recommande.",
    "Accueil chaleureux, mais la chambre côté rue était un peu bruyante.",
  ],
  activity: [
    "Expérience inoubliable, le guide parlait parfaitement français.",
    "Bien organisé du début à la fin, horaires respectés.",
    "Moment magique, les enfants ont adoré.",
    "Un peu cher mais ça vaut vraiment le coup.",
    "Le meilleur moment de notre séjour au Maroc !",
  ],
  restaurant: [
    "La pastilla était divine, service attentionné.",
    "Cadre magnifique et cuisine authentique. Réservation indispensable.",
    "Très bon tajine, portions généreuses.",
    "Belle découverte, musique live le soir.",
  ],
};

/** Crée le premier super administrateur à partir de ADMIN_EMAIL / ADMIN_PASSWORD (ou d'un mot de passe aléatoire). */
function createInitialAdmin(insert: (id: string, data: Record<string, unknown>) => void) {
  const email = (process.env.ADMIN_EMAIL ?? "admin@tangouira.com").toLowerCase().trim();
  let password = process.env.ADMIN_PASSWORD ?? "";
  let generated = false;
  if (password.length < 12) {
    password = randomBytes(12).toString("base64url");
    generated = true;
  }
  const name = process.env.ADMIN_NAME ?? "Administrateur";
  insert("u-admin", {
    name, email, role: "super_admin", country: "Maroc", status: "actif",
    avatar: name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase(),
    passwordHash: hashPassword(password),
  });
  if (generated) {
    const dir = path.join(process.cwd(), "data");
    mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "MOT-DE-PASSE-ADMIN.txt");
    writeFileSync(file, `Compte administrateur initial\nEmail : ${email}\nMot de passe : ${password}\n\nConnectez-vous sur /admin, changez ce mot de passe dans Paramètres > Mon compte, puis supprimez ce fichier.\n`, { mode: 0o600 });
    console.warn(`[tangouira] Compte admin créé : ${email}. Mot de passe généré dans ${file}`);
  } else {
    console.warn(`[tangouira] Compte admin créé : ${email}`);
  }
}

export function seedDatabase(db: DatabaseSync, mode: "demo" | "production" = DATA_MODE) {
  const prod = mode === "production";
  const n = (min: number, max: number) => (prod ? 0 : int(min, max));
  const insert = (table: string, id: string, data: Record<string, unknown>, position: number, createdAt: string, updatedAt = createdAt) => {
    const { id: _i, createdAt: _c, updatedAt: _u, ...rest } = data;
    void _i; void _c; void _u;
    db.prepare(`INSERT OR REPLACE INTO ${table} (id, data, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
      .run(id, JSON.stringify(rest), position, createdAt, updatedAt);
  };
  const bulk = (table: string, rows: object[], baseDate = "2025-09-01T09:00:00.000Z") => {
    rows.forEach((row, i) => { const r = row as Record<string, unknown>; insert(table, String(r.id), r, i + 1, (r.createdAt as string) ?? new Date(Date.parse(baseDate) + i * 3_600_000).toISOString()); });
  };

  db.exec("BEGIN");
  try {
    // ── Catalogue ──
    const allDest = [...destinations, ...extraDestinations].map((d) => ({ ...d, status: "publié", ...(prod ? { viewCount: 0, favoriteCount: 0 } : {}) }));
    bulk("destinations", allDest);
    const allTours = [...virtualTours.filter((t) => t.type === "360_video"), ...extraTours, ...panoramaTours].sort((a, b) => Number(a.id) - Number(b.id)).map((t) => ({ ...t, status: "publié", ...(prod ? { viewCount: 0 } : {}) }));
    bulk("tours", allTours);
    bulk("artisans", artisans as unknown as Record<string, unknown>[]);
    const allProducts = [...products, ...extraProducts].map((p) => ({ ...p, status: "publié", sales: n(20, 260) }));
    bulk("products", allProducts);
    const allItin = [...itineraries, ...extraItineraries].map((it) => ({ ...it, status: "publié", bookings: n(12, 180) }));
    bulk("itineraries", allItin);
    const allAcc = [...accommodations, ...extraAccommodations].map((a) => ({ ...a, status: "publié" }));
    bulk("accommodations", allAcc);
    bulk("activities", activities.map((a) => ({ ...a, status: "publié" })));
    bulk("restaurants", restaurants.map((r) => ({ ...r, status: "publié" })));
    bulk("transports", transports as unknown as Record<string, unknown>[]);
    bulk("routes", routes as unknown as Record<string, unknown>[]);
    bulk("podcasts", [...podcasts.map((p) => ({ ...p, host: "Équipe TANGOUIRA" })), ...extraPodcasts].map((p) => ({ ...p, status: "publié", listens: n(1800, 24000) })));
    bulk("posts", posts.map((p) => ({ ...p, views: p.status === "publié" ? n(900, 14000) : 0, createdAt: `${p.publishedAt}T08:00:00.000Z` })));
    bulk("partners", partners as unknown as Record<string, unknown>[]);
    if (!prod) bulk("testimonials", [...testimonials.map((t) => ({ ...t, approved: true })), ...extraTestimonials]);
    bulk("hero_slides", defaultHeroSlides as unknown as Record<string, unknown>[]);
    bulk("host_cities", fanExperience2030.hostCities.map((c, i) => ({ id: `c${i + 1}`, ...c, matches: [14, 8, 8, 6, 6, 8][i], fanZone: ["Corniche Aïn Diab", "Place Jemaa el-Fna", "Esplanade du Bouregreg", "Place Boujloud", "Corniche d'Agadir", "Marina de Tanger"][i] })));
    bulk("fan_packs", fanExperience2030.packs.map((p, i) => ({ id: `fp${i + 1}`, ...p, stock: [5000, 2500, 300][i], sold: prod ? 0 : [1840, 960, 112][i] })));

    bulk("fan_events", [
      { id: "e1", title: "Journée portes ouvertes — Grand Stade de Tanger", city: "Tanger", date: "2030-06-15", capacity: 5000, registered: prod ? 0 : 3820, status: "ouvert", cover: img("stade-tanger", 400), description: "Visite guidée du stade, animations et rencontre avec d'anciens Lions de l'Atlas." },
      { id: "e2", title: "Fan Zone officielle — Place Jemaa el-Fna", city: "Marrakech", date: "2030-07-10", capacity: 20000, registered: prod ? 0 : 18400, status: "ouvert", cover: img("marrakech-jemaa", 400), description: "Écran géant, concerts gnaoua et street food pendant toute la phase de groupes." },
      { id: "e3", title: "Soirée culture marocaine — Médina de Fès", city: "Fès", date: "2030-07-22", capacity: 3000, registered: prod ? 0 : 2100, status: "ouvert", cover: img("fes-medina", 400), description: "Musique andalouse, artisanat et dîner fassi pour les supporters du monde entier." },
      { id: "e4", title: "Excursion supporters — Cascades d'Ouzoud", city: "Azilal", date: "2030-07-28", capacity: 800, registered: prod ? 0 : 800, status: prod ? "ouvert" : "complet", cover: img("ouzoud", 400), description: "Journée nature entre deux matchs, transport depuis Marrakech inclus." },
      { id: "e5", title: "Grande Finale — Fanfare & Concert national", city: "Casablanca", date: "2030-07-21", capacity: 50000, registered: 0, status: "brouillon", cover: img("casablanca-mosquee", 400), description: "Concert de clôture sur la Corniche d'Aïn Diab avant la finale." },
    ]);

    // ── Paramètres ──
    const settings: SiteSettings = {
      id: "site", siteName: "TANGOUIRA", tagline: "Explorez le Maroc autrement",
      contactEmail: "contact@tangouira.ma", phone: "+212 5 35 00 20 30",
      address: "Technopark, Route de Nouaceur, Casablanca", currency: "MAD", defaultLanguage: "fr",
      languages: ["fr", "ar", "en", "es"], maintenance: false, allowSignups: true, commissionRate: 12,
      freeShippingThreshold: 1500,
      socials: { instagram: "https://instagram.com/tangouira", facebook: "https://facebook.com/tangouira", youtube: "https://youtube.com/@tangouira", tiktok: "https://tiktok.com/@tangouira" },
      notifications: { newReservation: true, newOrder: true, newReview: true, newMessage: true, weeklyReport: true },
      seoTitle: "TANGOUIRA — Explorez le Maroc Autrement",
      seoDescription: "Plateforme digitale marocaine tout-en-un : visites virtuelles 360°, itinéraires IA, réservations, marketplace artisanale. Explorez le Maroc authentique avec TANGOUIRA.",
      seoKeywords: ["Maroc", "tourisme", "360°", "virtuel", "artisanat", "itinéraire", "Fès", "Marrakech", "Coupe du Monde 2030"],
      announcement: "🎉 Packs supporters Coupe du Monde 2030 : réservations ouvertes !",
    };
    insert("settings", "site", settings as unknown as Record<string, unknown>, 1, "2025-09-01T09:00:00.000Z");

    // ── Production : un seul compte administrateur, aucune donnée fictive ──
    if (prod) {
      createInitialAdmin((id, data) => insert("users", id, data, 1, new Date().toISOString()));
      db.exec("COMMIT");
      return;
    }

    // ── Utilisateurs ──
    const admins: (User & { artisanId?: string; establishment?: { type: string; id: string } })[] = [
      { id: "u-admin", name: "Admin Principal", email: "admin@tangouira.ma", role: "super_admin", country: "Maroc", city: "Casablanca", status: "actif", avatar: "AP", passwordHash: hashPassword("Tangouira2030!") },
      { id: "u-malika", name: "Malika Tamdy", email: "m.tamdy@tangouira.ma", role: "super_admin", country: "Maroc", city: "Fès", status: "actif", avatar: "MT", passwordHash: hashPassword("Malika2030!") },
      { id: "u-safae", name: "Safae Laakili", email: "s.laakili@tangouira.ma", role: "admin", country: "Maroc", city: "Fès", status: "actif", avatar: "SL", passwordHash: hashPassword("Safae2030!") },
      { id: "u-mod", name: "Youness Kadiri", email: "moderation@tangouira.ma", role: "moderator", country: "Maroc", city: "Rabat", status: "actif", avatar: "YK", passwordHash: hashPassword("Moderation2030!") },
      { id: "u-artisan", name: "Fatima Aït Ali", email: "artisan@tangouira.ma", role: "artisan", artisanId: "a5", country: "Maroc", city: "Taznakht", status: "actif", avatar: "FA", passwordHash: hashPassword("Voyage2030!"), points: 0, bookings: 0, spent: 0 },
      { id: "u-partner", name: "Riad Yasmine (partenaire)", email: "partenaire@tangouira.ma", role: "partenaire", establishment: { type: "hebergement", id: "6" }, country: "Maroc", city: "Marrakech", status: "actif", avatar: "RY", passwordHash: hashPassword("Voyage2030!"), points: 0, bookings: 0, spent: 0 },
    ];
    admins.forEach((u, i) => insert("users", u.id, u as unknown as Record<string, unknown>, i + 1, iso(new Date(Date.UTC(2025, 8, 1 + i)))));

    const demoHash = hashPassword("Voyage2030!");
    const FIRST = PEOPLE.map((p) => p[0]);
    const LAST = PEOPLE.map((p) => p[1]);
    const COUNTRY_W: [string, number][] = [["France", 30], ["Maroc", 18], ["Espagne", 9], ["Allemagne", 8], ["Royaume-Uni", 7], ["États-Unis", 6], ["Belgique", 5], ["Italie", 5], ["Canada", 4], ["Suisse", 3], ["Pays-Bas", 3], ["Japon", 2]];
    const people: [string, string, string][] = [...PEOPLE];
    const seen = new Set(people.map(([f, l]) => `${f} ${l}`));
    while (people.length < 420) {
      const f = pick(FIRST), l = pick(LAST);
      if (seen.has(`${f} ${l}`)) continue;
      seen.add(`${f} ${l}`);
      people.push([f, l, weighted(COUNTRY_W)]);
    }
    // inscriptions croissantes dans le temps (les 80 premiers profils sont répartis, les suivants accélèrent)
    const signupDates = people.map(() => new Date(Date.UTC(2025, 9, 1) + Math.pow(R(), 0.62) * (TODAY.getTime() - Date.UTC(2025, 9, 1)))).sort((a, b) => a.getTime() - b.getTime());
    const travellers: User[] = people.map(([first, last, country], i) => {
      const created = new Date(signupDates[i].getTime() + int(7, 22) * 3_600_000 + int(0, 59) * 60_000);
      return {
        id: `u${String(i + 1).padStart(3, "0")}`,
        name: `${first} ${last}`,
        email: i === 0 ? "voyageur@tangouira.ma" : `${slugify(first)}.${slugify(last)}${i >= PEOPLE.length ? int(1, 99) : ""}@${pick(["gmail.com", "outlook.com", "yahoo.fr", "icloud.com", "proton.me"])}`,
        role: i % 23 === 7 ? "artisan" : i % 31 === 11 ? "partenaire" : "voyageur",
        country, status: i % 37 === 5 ? "suspendu" : i % 29 === 3 ? "en attente" : "actif",
        avatar: `${first[0]}${last[0]}`.toUpperCase(),
        passwordHash: demoHash,
        language: country === "Maroc" ? "ar" : ["Espagne", "Mexique", "Argentine"].includes(country) ? "es" : ["Royaume-Uni", "États-Unis", "Australie", "Irlande", "Canada", "Nouvelle-Zélande", "Singapour"].includes(country) ? "en" : "fr",
        createdAt: iso(created),
        lastLoginAt: iso(addDays(TODAY, -int(0, 40))),
        points: 0, bookings: 0, spent: 0,
      };
    });

    // ── Réservations ──
    type Bookable = { type: Reservation["type"]; id: string; name: string; city: string; price: number; perNight?: boolean };
    const cityOf = (destId: string) => allDest.find((d) => d.id === destId)?.name ?? "Maroc";
    const bookables: Bookable[] = [
      ...allAcc.map((a) => ({ type: "hebergement" as const, id: a.id, name: a.name, city: cityOf(a.destinationId), price: a.pricePerNight, perNight: true })),
      ...activities.map((a) => ({ type: "activite" as const, id: a.id, name: a.name, city: a.destination, price: a.price })),
      ...restaurants.filter((r) => r.reservable).map((r) => ({ type: "restaurant" as const, id: r.id, name: r.name, city: r.city, price: r.avgPrice })),
      ...transports.map((t) => ({ type: "transport" as const, id: t.id, name: t.title, city: pick(["Marrakech", "Casablanca", "Fès", "Agadir", "Tanger"]), price: t.price })),
      ...fanExperience2030.packs.map((p, i) => ({ type: "fan_pack" as const, id: `fp${i + 1}`, name: p.name, city: "Casablanca", price: p.price })),
    ];
    const typeWeights: [Reservation["type"], number][] = [["hebergement", 38], ["activite", 30], ["restaurant", 16], ["transport", 11], ["fan_pack", 5]];

    const reservations: Reservation[] = [];
    const START = Date.UTC(2026, 0, 3);
    const N_RES = 760;
    for (let i = 0; i < N_RES; i++) {
      // croissance : plus de réservations récentes
      const t = Math.pow(R(), 0.72);
      const created = new Date(START + t * (TODAY.getTime() - START - DAY) + int(8, 23) * 3_600_000 + int(0, 59) * 60_000);
      const type = weighted(typeWeights);
      const choices = bookables.filter((b) => b.type === type);
      const item = pick(choices);
      const user = travellers[int(0, travellers.length - 1)];
      const lead = int(3, 75);
      const start = addDays(created, lead);
      const nights = item.perNight ? int(2, 6) : 0;
      const guests = type === "restaurant" ? int(2, 6) : type === "fan_pack" ? int(1, 4) : int(1, 4);
      const units = item.perNight ? nights : type === "transport" ? int(1, 5) : guests;
      const total = Math.round(item.price * units * (type === "hebergement" && guests > 2 ? 1.4 : 1));
      let status: ReservationStatus;
      if (start < TODAY) status = weighted([["terminé", 86], ["annulé", 9], ["confirmé", 5]]);
      else status = weighted([["confirmé", 70], ["en attente", 22], ["annulé", 8]]);
      const paymentStatus = status === "annulé" ? (R() < 0.7 ? "remboursé" : "en attente") : status === "en attente" ? "en attente" : "payé";
      reservations.push({
        id: `res${String(i + 1).padStart(4, "0")}`,
        ref: `TGR-${type.slice(0, 1).toUpperCase()}${String(10240 + i)}`,
        type, itemId: item.id, itemName: item.name, city: item.city,
        userId: user.id, customerName: user.name, email: user.email, country: user.country,
        phone: `+${int(33, 49)} ${int(600, 799)} ${int(100, 999)} ${int(100, 999)}`,
        startDate: ymd(start), endDate: item.perNight ? ymd(addDays(start, nights)) : undefined,
        time: type === "restaurant" ? pick(["12:30", "13:00", "19:30", "20:00", "20:30", "21:00"]) : type === "transport" ? pick(["07:00", "09:30", "14:00", "16:45"]) : undefined,
        guests, unitPrice: item.price, total, currency: "MAD", status, paymentStatus,
        notes: R() < 0.18 ? pick(["Arrivée tardive vers 23h", "Régime végétarien", "Anniversaire de mariage 🎉", "Besoin d'un siège bébé", "Allergie aux fruits à coque", "Chambre au calme svp"]) : undefined,
        createdAt: iso(created),
      });
    }
    reservations.sort((a, b) => a.createdAt!.localeCompare(b.createdAt!));
    reservations.forEach((r, i) => {
      insert("reservations", r.id, r as unknown as Record<string, unknown>, i + 1, r.createdAt!, r.status === "en attente" ? r.createdAt! : iso(new Date(Math.min(Date.parse(r.createdAt!) + 2 * DAY, TODAY.getTime()))));
      const u = travellers.find((x) => x.id === r.userId)!;
      if (r.status !== "annulé") { u.bookings = (u.bookings ?? 0) + 1; u.spent = (u.spent ?? 0) + r.total; u.points = (u.points ?? 0) + Math.round(r.total / 20); }
    });

    // ── Commandes marketplace ──
    const orders: Order[] = [];
    const N_ORD = 400;
    const shipCities: Record<string, string[]> = {
      Maroc: ["Casablanca", "Rabat", "Marrakech", "Tanger", "Fès"], France: ["Paris", "Lyon", "Marseille", "Bordeaux", "Lille"],
      Espagne: ["Madrid", "Barcelone", "Séville"], Allemagne: ["Berlin", "Munich", "Hambourg"], Belgique: ["Bruxelles", "Liège"],
    };
    for (let i = 0; i < N_ORD; i++) {
      const t = Math.pow(R(), 0.7);
      const created = new Date(Date.UTC(2026, 0, 8) + t * (TODAY.getTime() - Date.UTC(2026, 0, 8) - DAY) + int(7, 23) * 3_600_000 + int(0, 59) * 60_000);
      const user = travellers[int(0, travellers.length - 1)];
      const n = weighted([[1, 60], [2, 28], [3, 12]]);
      const items = Array.from({ length: n }, () => {
        const p = pick(allProducts);
        return { productId: p.id, name: p.name, price: p.price, quantity: weighted([[1, 80], [2, 16], [3, 4]]), image: p.images[0] };
      });
      const subtotal = items.reduce((s, l) => s + l.price * l.quantity, 0);
      const country = shipCities[user.country] ? user.country : weighted([["France", 45], ["Maroc", 25], ["Espagne", 12], ["Allemagne", 10], ["Belgique", 8]]);
      const shipping = subtotal >= 1500 ? 0 : country === "Maroc" ? 35 : 120;
      const age = (TODAY.getTime() - created.getTime()) / DAY;
      let status: OrderStatus;
      if (age > 18) status = weighted([["livrée", 92], ["annulée", 8]]);
      else if (age > 6) status = weighted([["expédiée", 55], ["livrée", 40], ["annulée", 5]]);
      else status = weighted([["en préparation", 55], ["en attente", 30], ["expédiée", 15]]);
      orders.push({
        id: `ord${String(i + 1).padStart(4, "0")}`, ref: `CMD-${String(50100 + i)}`, userId: user.id,
        customerName: user.name, email: user.email, address: `${int(1, 180)} ${pick(["rue de la Liberté", "avenue Hassan II", "boulevard Victor Hugo", "calle Mayor", "Hauptstraße", "rue Royale"])}`,
        city: pick(shipCities[country]), country, items, subtotal, shipping, total: subtotal + shipping, currency: "MAD", status,
        paymentMethod: weighted([["carte", 70], ["paypal", 20], ["à la livraison", 10]]),
        trackingNumber: status === "expédiée" || status === "livrée" ? `MA${int(100000000, 999999999)}MA` : undefined,
        createdAt: iso(created),
      });
    }
    orders.sort((a, b) => a.createdAt!.localeCompare(b.createdAt!));
    orders.forEach((o, i) => {
      insert("orders", o.id, o as unknown as Record<string, unknown>, i + 1, o.createdAt!);
      const u = travellers.find((x) => x.id === o.userId)!;
      if (o.status !== "annulée") { u.spent = (u.spent ?? 0) + o.total; u.points = (u.points ?? 0) + Math.round(o.total / 20); }
    });

    travellers.forEach((u, i) => insert("users", u.id, u as unknown as Record<string, unknown>, admins.length + i + 1, u.createdAt!));

    // ── Avis ──
    const targets: { type: Review["targetType"]; id: string; name: string }[] = [
      ...allDest.map((d) => ({ type: "destination" as const, id: d.id, name: d.name })),
      ...allProducts.map((p) => ({ type: "product" as const, id: p.id, name: p.name })),
      ...allAcc.map((a) => ({ type: "accommodation" as const, id: a.id, name: a.name })),
      ...activities.map((a) => ({ type: "activity" as const, id: a.id, name: a.name })),
      ...restaurants.map((r) => ({ type: "restaurant" as const, id: r.id, name: r.name })),
    ];
    for (let i = 0; i < 520; i++) {
      const tg = pick(targets);
      const u = pick(travellers);
      const rating = weighted([[5, 62], [4, 27], [3, 8], [2, 2], [1, 1]]);
      const created = new Date(Date.UTC(2026, 0, 10) + Math.pow(R(), 0.8) * (TODAY.getTime() - Date.UTC(2026, 0, 10) - DAY) + int(7, 23) * 3_600_000);
      const status = created > addDays(TODAY, -6) && R() < 0.7 ? "en attente" : rating <= 1 && R() < 0.5 ? "rejeté" : "publié";
      const review: Review = {
        id: `rev${String(i + 1).padStart(4, "0")}`, targetType: tg.type, targetId: tg.id, targetName: tg.name,
        userId: u.id, author: u.name, country: u.country, rating,
        comment: pick(REVIEW_TEXTS[tg.type] ?? REVIEW_TEXTS.destination), status,
      };
      insert("reviews", review.id, review as unknown as Record<string, unknown>, i + 1, iso(created));
    }

    // ── Newsletter ──
    const sources = ["footer", "popup", "blog", "checkout", "fan-experience"];
    for (let i = 0; i < 640; i++) {
      const created = new Date(Date.UTC(2025, 9, 1) + Math.pow(R(), 0.75) * (TODAY.getTime() - Date.UTC(2025, 9, 1)));
      const [f, l] = pick(PEOPLE);
      const s: Subscriber = { id: `sub${String(i + 1).padStart(4, "0")}`, email: `${slugify(f)}${slugify(l)}${i}@${pick(["gmail.com", "outlook.com", "yahoo.fr", "hotmail.com"])}`, source: pick(sources), language: pick(["fr", "fr", "en", "ar", "es"]), active: R() > 0.06 };
      insert("subscribers", s.id, s as unknown as Record<string, unknown>, i + 1, iso(created));
    }

    // ── Messages de contact ──
    const MSGS: [ContactMessage["kind"], string, string][] = [
      ["contact", "Question sur un itinéraire", "Bonjour, l'itinéraire Villes Impériales est-il adapté à des enfants de 6 et 9 ans ?"],
      ["partenariat", "Proposition de partenariat — Riad à Fès", "Nous gérons un riad de 8 chambres dans la médina et souhaiterions être référencés sur TANGOUIRA."],
      ["support", "Modification de réservation", "Est-il possible de décaler mon arrivée d'un jour ? Merci d'avance."],
      ["presse", "Demande d'interview", "Journaliste pour un magazine de voyage, je souhaiterais échanger avec les fondatrices."],
      ["contact", "Visite 360° de Merzouga", "La vidéo 360° ne se lance pas sur mon iPad, avez-vous une solution ?"],
      ["partenariat", "Coopérative d'argan", "Notre coopérative de femmes souhaite vendre sur la marketplace. Quelles sont les conditions ?"],
      ["support", "Suivi de commande", "Ma commande de tapis n'a pas bougé depuis 5 jours, pouvez-vous vérifier ?"],
      ["contact", "Pack CDM 2030", "Les packs supporters incluent-ils les billets pour la finale ?"],
    ];
    for (let i = 0; i < 34; i++) {
      const [kind, subject, message] = MSGS[i % MSGS.length];
      const u = pick(travellers);
      const created = new Date(addDays(TODAY, -1 - Math.floor(Math.pow(R(), 1.6) * 120)).getTime() + int(7, 23) * 3_600_000 + int(0, 59) * 60_000);
      const age = (TODAY.getTime() - created.getTime()) / DAY;
      const m: ContactMessage = { id: `msg${String(i + 1).padStart(3, "0")}`, name: u.name, email: u.email, subject, message, kind, status: age < 4 ? "nouveau" : age < 15 ? "lu" : "traité", company: kind === "partenariat" ? pick(["Riad Al Andalus", "Coopérative Taitmatine", "Atlas Trek SARL", "Dar Zitoun"]) : undefined };
      insert("messages", m.id, m as unknown as Record<string, unknown>, i + 1, iso(created));
    }

    // ── Favoris ──
    let fav = 0;
    travellers.slice(0, 50).forEach((u) => {
      const n = int(0, 5);
      for (let k = 0; k < n; k++) {
        const tg = pick(targets.filter((t) => t.type === "destination" || t.type === "product"));
        insert("favorites", `fav${++fav}`, { userId: u.id, targetType: tg.type, targetId: tg.id }, fav, iso(addDays(TODAY, -int(1, 200))));
      }
    });

    // ── Analytics quotidiennes (365 jours) ──
    const countries = ["France", "Maroc", "Espagne", "Allemagne", "Royaume-Uni", "États-Unis", "Belgique", "Italie", "Autres"];
    for (let d = 364; d >= 0; d--) {
      const date = addDays(TODAY, -d);
      const progress = (364 - d) / 364;
      const month = date.getUTCMonth();
      const season = [0.8, 0.85, 1.05, 1.15, 1.1, 0.95, 1.2, 1.25, 1.0, 1.1, 0.95, 1.05][month];
      const weekday = [1.12, 0.92, 0.95, 0.97, 1.0, 1.08, 1.18][date.getUTCDay()];
      const base = (260 + 980 * Math.pow(progress, 1.25)) * season * weekday * (0.9 + R() * 0.2);
      const visits = Math.round(base);
      const share = (k: number[]) => { const s = k.reduce((a, b) => a + b, 0); return k.map((x) => Math.round((x / s) * visits)); };
      const cs = share([31, 18, 9, 8, 7, 6, 5, 4, 12].map((x) => x * (0.85 + R() * 0.3)));
      const day: AnalyticsDay = {
        id: ymd(date), date: ymd(date), visits,
        uniqueVisitors: Math.round(visits * (0.68 + R() * 0.06)),
        pageViews: Math.round(visits * (3.6 + R() * 0.9)),
        tours360: Math.round(visits * (0.21 + R() * 0.05)),
        aiItineraries: Math.round(visits * (0.035 + R() * 0.012)),
        signups: Math.round(visits * (0.004 + R() * 0.003)),
        bounceRate: Math.round((38 - progress * 6 + R() * 4) * 10) / 10,
        avgSessionSec: Math.round(190 + progress * 70 + R() * 40),
        sources: Object.fromEntries(["Organique", "Réseaux sociaux", "Direct", "Partenaires", "Email"].map((k, i) => [k, share([41, 24, 18, 10, 7])[i]])),
        countries: Object.fromEntries(countries.map((c, i) => [c, cs[i]])),
        devices: Object.fromEntries(["Mobile", "Desktop", "Tablette"].map((k, i) => [k, share([63, 30, 7])[i]])),
      };
      insert("analytics_daily", day.id, day as unknown as Record<string, unknown>, 365 - d, iso(date));
    }

    // ── Journal d'activité admin ──
    const LOG: [string, string, string][] = [
      ["Malika Tamdy", "a publié l'article", "Itinéraire IA : comment TANGOUIRA crée votre voyage sur mesure"],
      ["Safae Laakili", "a ajouté la destination", "Ifrane & Moyen Atlas"],
      ["Admin Principal", "a mis à jour les paramètres", "Commission marketplace"],
      ["Youness Kadiri", "a modéré 12 avis", "Avis produits"],
      ["Safae Laakili", "a ajouté le produit", "Table basse en zellige — Étoile à 8 branches"],
      ["Malika Tamdy", "a ajouté la visite 360°", "Ksar d'Aït Ben Haddou — Vue du grenier"],
      ["Admin Principal", "a validé le partenaire", "CMI"],
    ];
    LOG.forEach(([actor, action, target], i) => {
      const e: LogEntry = { id: `log${i + 1}`, actor, action, target };
      insert("activity_log", e.id, e as unknown as Record<string, unknown>, i + 1, iso(addDays(TODAY, -(LOG.length - i) * 3)));
    });

    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  void img;
}
