// Contenu éditorial supplémentaire utilisé pour alimenter la base au premier lancement.
import type { Destination, VirtualTour, Product, Itinerary, Accommodation } from "../data";
import type {
  ActivityItem, Restaurant, TransportOption, TransportRoute, Post, Partner,
  Testimonial, PodcastItem, Artisan,
} from "../types";

import { photo, type PhotoKey } from "../photos";

const U = (id: string, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80`;

// Images Unsplash conservées (vérifiées) : hôtels génériques et portraits des témoignages.
// Toutes les autres photos viennent de la photothèque locale (lib/photos.ts).
export const IMG = {
  hotel: "1571003123894-1f0594d2b5d9",
  pool: "1551882547-ff40c63fe5fa",
  av1: "1507003211169-0a1dd7228f2d",
  av2: "1500648767791-00dcc994a43e",
  av3: "1494790108377-be9c29b29330",
  av4: "1438761681033-6461ffad8d80",
} as const;

export const img = (k: keyof typeof IMG | PhotoKey, w = 800) =>
  k in IMG ? U(IMG[k as keyof typeof IMG], w) : photo(k as PhotoKey, w <= 640 ? 640 : 1280);

// ─── Destinations supplémentaires ───────────────────────────────────────────

export const extraDestinations: Destination[] = [
  {
    id: "7", slug: "rabat", name: "Rabat", nameAr: "الرباط", region: "Rabat-Salé-Kénitra",
    tagline: "Capitale lumineuse au bord de l'océan",
    description: "Capitale administrative du Royaume, Rabat marie patrimoine almohade et modernité. La Kasbah des Oudayas, la Tour Hassan et le Mausolée Mohammed V dominent l'estuaire du Bouregreg, tandis que la ville moderne, classée UNESCO, déploie ses avenues arborées et son tramway.",
    image: img("rabat-tour-hassan", 1200), images: [img("rabat-oudayas"), img("chellah"), img("rabat-bouregreg")],
    unesco: true, rating: 4.6, reviewCount: 1840, viewCount: 61200, favoriteCount: 7400,
    coordinates: { lat: 34.0209, lng: -6.8416 }, bestSeason: "Avril – Octobre",
    highlights: ["Kasbah des Oudayas", "Tour Hassan", "Mausolée Mohammed V", "Chellah", "Marina du Bouregreg"],
    practicalInfo: { entryFee: "Gratuit à 70 MAD", hours: "8h – 18h", bestTime: "Printemps et automne", transport: "Tramway, train Al Boraq" },
    weather: { temp: 21, condition: "Doux & ensoleillé" }, category: ["culture", "histoire", "balnéaire"],
  },
  {
    id: "8", slug: "tanger", name: "Tanger", nameAr: "طنجة", region: "Tanger-Tétouan-Al Hoceïma",
    tagline: "Porte de l'Afrique sur le détroit",
    description: "Ville mythique des artistes et écrivains, Tanger regarde l'Europe depuis ses terrasses. Sa médina, le Grand Socco, les grottes d'Hercule et le Cap Spartel composent un décor cosmopolite unique, aujourd'hui relié à Casablanca par le TGV Al Boraq.",
    image: img("cap-spartel", 1200), images: [img("tanger-baie"), img("asilah"), img("al-boraq")],
    unesco: false, rating: 4.5, reviewCount: 1520, viewCount: 54800, favoriteCount: 6100,
    coordinates: { lat: 35.7595, lng: -5.834 }, bestSeason: "Mai – Octobre",
    highlights: ["Grottes d'Hercule", "Cap Spartel", "Kasbah de Tanger", "Café Hafa", "Grand Socco"],
    practicalInfo: { entryFee: "Gratuit à 60 MAD", hours: "Toute la journée", bestTime: "Fin de printemps", transport: "TGV Al Boraq, ferry" },
    weather: { temp: 19, condition: "Brise marine" }, category: ["culture", "balnéaire", "histoire"],
  },
  {
    id: "9", slug: "agadir", name: "Agadir", nameAr: "أكادير", region: "Souss-Massa",
    tagline: "300 jours de soleil par an",
    description: "Station balnéaire phare du Maroc, Agadir offre une baie de 10 km de sable fin, une corniche animée et un accès privilégié à la vallée du Paradis, au parc national de Souss-Massa et aux villages de surf de Taghazout.",
    image: img("agadir", 1200), images: [img("taghazout"), img("paradise-valley"), img("agadir")],
    unesco: false, rating: 4.4, reviewCount: 2310, viewCount: 70500, favoriteCount: 8900,
    coordinates: { lat: 30.4278, lng: -9.5981 }, bestSeason: "Toute l'année",
    highlights: ["Plage d'Agadir", "Kasbah Agadir Oufella", "Souk El Had", "Vallée du Paradis", "Taghazout"],
    practicalInfo: { entryFee: "Gratuit", hours: "Toute la journée", bestTime: "Octobre – Mai", transport: "Aéroport Al Massira, bus" },
    weather: { temp: 24, condition: "Ensoleillé" }, category: ["balnéaire", "surf", "nature"],
  },
  {
    id: "10", slug: "ouarzazate", name: "Ouarzazate & Aït Ben Haddou", nameAr: "ورزازات", region: "Drâa-Tafilalet",
    tagline: "Le Hollywood du désert",
    description: "Porte du désert, Ouarzazate abrite les studios Atlas et la Kasbah Taourirt. À 30 km, le ksar d'Aït Ben Haddou, classé UNESCO, a servi de décor à Gladiator et Game of Thrones. Point de départ idéal vers la vallée du Drâa et les gorges du Dadès.",
    image: img("ait-ben-haddou", 1200), images: [img("ouarzazate-kasbah"), img("dades"), img("todgha")],
    unesco: true, rating: 4.7, reviewCount: 1980, viewCount: 66300, favoriteCount: 8200,
    coordinates: { lat: 30.9189, lng: -6.8934 }, bestSeason: "Octobre – Avril",
    highlights: ["Ksar Aït Ben Haddou", "Atlas Film Studios", "Kasbah Taourirt", "Vallée des Roses", "Gorges du Dadès"],
    practicalInfo: { entryFee: "20 à 80 MAD", hours: "8h – 18h", bestTime: "Automne", transport: "Route du Tichka, vols" },
    weather: { temp: 26, condition: "Sec & lumineux" }, category: ["désert", "cinéma", "histoire", "aventure"],
  },
  {
    id: "11", slug: "casablanca", name: "Casablanca", nameAr: "الدار البيضاء", region: "Casablanca-Settat",
    tagline: "Métropole Art déco et cœur économique",
    description: "Première ville du Maroc, Casablanca impressionne par la Mosquée Hassan II posée sur l'Atlantique, ses façades Art déco, la Corniche d'Aïn Diab et le futur Grand Stade Hassan II qui accueillera la finale de la Coupe du Monde 2030.",
    image: img("casablanca-mosquee", 1200), images: [img("casablanca-mosquee"), img("el-jadida"), img("stade-rabat")],
    unesco: false, rating: 4.3, reviewCount: 2640, viewCount: 82100, favoriteCount: 6900,
    coordinates: { lat: 33.5731, lng: -7.5898 }, bestSeason: "Toute l'année",
    highlights: ["Mosquée Hassan II", "Corniche Aïn Diab", "Quartier Habous", "Architecture Art déco", "Morocco Mall"],
    practicalInfo: { entryFee: "Mosquée : 140 MAD", hours: "9h – 17h", bestTime: "Printemps", transport: "Tramway, aéroport Mohammed V" },
    weather: { temp: 20, condition: "Doux & humide" }, category: ["urbain", "culture", "cdm2030"],
  },
  {
    id: "12", slug: "ifrane", name: "Ifrane & Moyen Atlas", nameAr: "إفران", region: "Fès-Meknès",
    tagline: "La petite Suisse du Maroc",
    description: "Perchée à 1 650 m, Ifrane surprend par ses chalets, ses lacs et sa forêt de cèdres où vivent les singes magots. Station de ski l'hiver, refuge de fraîcheur l'été, c'est l'escapade nature idéale depuis Fès.",
    image: img("ifrane-foret", 1200), images: [img("cedres"), img("atlas-neige"), img("ifrane-foret")],
    unesco: false, rating: 4.5, reviewCount: 860, viewCount: 32100, favoriteCount: 4100,
    coordinates: { lat: 33.5228, lng: -5.1109 }, bestSeason: "Décembre – Mars, Juillet – Août",
    highlights: ["Forêt de cèdres", "Singes magots", "Lac Dayet Aoua", "Station Michlifen", "Source Vittel"],
    practicalInfo: { entryFee: "Gratuit", hours: "Toute la journée", bestTime: "Hiver pour la neige", transport: "Voiture depuis Fès (1h)" },
    weather: { temp: 9, condition: "Frais & boisé" }, category: ["nature", "montagne", "aventure"],
  },
];

// ─── Visites 360° supplémentaires ───────────────────────────────────────────

// ─── Visites panoramiques (photos réelles, Wikimedia Commons) ──────────────
// Remplacent les visites photo d'origine, qui utilisaient des panoramas pris hors du Maroc.
const T = (k: string) => `/panoramas/${k}-thumb.jpg`;

export const panoramaTours: VirtualTour[] = [
  {
    id: "1", destinationId: "1", destinationName: "Fès", title: "Fès el-Bali — La médina vue des collines",
    type: "360_photo", thumbnail: T("fes-medina"), scenes: ["fes-medina", "fes-merinides"], viewCount: 45200, unesco: true, audioguide: true,
    description: "Depuis les hauteurs nord de la ville, la plus grande médina piétonne du monde s'étend à perte de vue : minarets, toits de tuiles vertes des zaouïas et ruelles serrées de Fès el-Bali, classée au patrimoine mondial depuis 1981.",
    hotspots: [],
  },
  {
    id: "2", destinationId: "1", destinationName: "Fès", title: "Tombeaux mérinides — Le belvédère de Fès",
    type: "360_photo", thumbnail: T("fes-merinides"), scenes: ["fes-merinides", "fes-medina"], viewCount: 38700, unesco: true, audioguide: true,
    description: "Les ruines des tombeaux de la dynastie mérinide (XIVe siècle) dominent la vallée. Au coucher du soleil, c'est le point de vue préféré des Fassis pour contempler la vieille ville qui s'illumine.",
    hotspots: [],
  },
  {
    id: "3", destinationId: "2", destinationName: "Marrakech", title: "Place Jemaa el-Fna — Du jour à la nuit",
    type: "360_photo", thumbnail: T("jemaa-terrasse"), scenes: ["jemaa-terrasse", "jemaa-soir", "jemaa-jour"], viewCount: 72400, unesco: true, audioguide: true,
    description: "Conteurs, musiciens gnaoua, charmeurs de serpents et marchands de jus d'orange : la place Jemaa el-Fna, inscrite par l'UNESCO au patrimoine oral de l'humanité, change de visage au fil de la journée. Trois points de vue pour la vivre de l'aube aux étals fumants du soir.",
    hotspots: [],
  },
  {
    id: "4", destinationId: "2", destinationName: "Marrakech", title: "Palais El Badi — La merveille saadienne",
    type: "360_photo", thumbnail: T("badi-bassins"), scenes: ["badi-bassins", "badi-cour"], viewCount: 54300, unesco: true, audioguide: true,
    description: "Construit à la fin du XVIe siècle par le sultan Ahmed al-Mansour, le palais « l'Incomparable » était couvert d'or et de marbre d'Italie. Il en reste une immense cour, ses bassins et ses orangers, où nichent aujourd'hui les cigognes.",
    hotspots: [],
  },
  {
    id: "5", destinationId: "8", destinationName: "Tanger", title: "Tanger — La baie depuis la médina",
    type: "360_photo", thumbnail: T("tanger-baie"), scenes: ["tanger-baie"], viewCount: 29800, unesco: false, audioguide: true,
    description: "Des terrasses blanches de la médina, le regard file sur la baie de Tanger, le port et, par temps clair, les côtes espagnoles de l'autre côté du détroit de Gibraltar.",
    hotspots: [],
  },
  {
    id: "7", destinationId: "7", destinationName: "Rabat", title: "Vallée du Bouregreg — Entre Rabat et Salé",
    type: "360_photo", thumbnail: T("bouregreg"), scenes: ["bouregreg"], viewCount: 22400, unesco: true, audioguide: true,
    description: "Le fleuve Bouregreg sépare la capitale de sa ville jumelle, Salé. Un panorama sur la vallée verdoyante, les quartiers blancs et la campagne qui s'étire vers l'Atlantique.",
    hotspots: [],
  },
  {
    id: "8", destinationId: "2", destinationName: "Marrakech", title: "Haut Atlas — Du Toubkal aux Aït Bouguemez",
    type: "360_photo", thumbnail: T("toubkal"), scenes: ["toubkal", "ait-bouguemez"], viewCount: 35100, unesco: false, audioguide: true,
    description: "À deux heures de Marrakech, le Haut Atlas culmine au Toubkal (4 167 m), plus haut sommet d'Afrique du Nord. Plus à l'est, la « vallée heureuse » des Aït Bouguemez déroule ses champs en terrasses et ses villages de pisé.",
    hotspots: [],
  },
  {
    id: "11", destinationId: "4", destinationName: "Sahara & Merzouga", title: "Erg Znaigui — Les dunes du Sud-Est",
    type: "360_photo", thumbnail: T("erg-znaigui"), scenes: ["erg-znaigui"], viewCount: 41200, unesco: false, audioguide: true,
    description: "Un océan de sable orangé au pied de reliefs sombres : l'Erg Znaigui, moins fréquenté que l'Erg Chebbi, offre la même lumière dorée et le silence absolu du désert.",
    hotspots: [],
  },
  {
    id: "12", destinationId: "12", destinationName: "Ifrane & Moyen Atlas", title: "Michlifen — Ifrane sous la neige",
    type: "360_photo", thumbnail: T("michlifen"), scenes: ["michlifen"], viewCount: 17600, unesco: false, audioguide: false,
    description: "Le cratère volcanique de Michlifen, couvert de neige en hiver et bordé de cèdres de l'Atlas, est la petite station de ski du Moyen Atlas, à quelques kilomètres d'Ifrane.",
    hotspots: [],
  },
  {
    id: "13", destinationId: "9", destinationName: "Agadir", title: "Estuaire de l'oued Massa — Parc national Souss-Massa",
    type: "360_photo", thumbnail: T("massa"), scenes: ["massa"], viewCount: 12800, unesco: false, audioguide: true,
    description: "Au sud d'Agadir, l'oued Massa rejoint l'océan au cœur d'un parc national refuge de l'ibis chauve, l'un des oiseaux les plus menacés au monde.",
    hotspots: [],
  },
];

export const extraTours: VirtualTour[] = [
  {
    id: "9", destinationId: "11", destinationName: "Casablanca", title: "Mosquée Hassan II — Salle de prière",
    type: "360_video", thumbnail: img("casablanca-mosquee", 600), viewCount: 48900, duration: "6:15", unesco: false, audioguide: true,
    description: "Une immersion vidéo dans la plus grande mosquée d'Afrique, son toit ouvrant et ses plafonds en cèdre.",
    hotspots: [],
  },
  {
    id: "10", destinationId: "12", destinationName: "Ifrane & Moyen Atlas", title: "Forêt de cèdres — Rencontre avec les magots",
    type: "360_video", thumbnail: img("cedres", 600), viewCount: 17600, duration: "3:48", unesco: false, audioguide: false,
    description: "Au cœur de la cédraie d'Azrou, observez les singes magots dans leur habitat naturel.",
    hotspots: [],
  },
];

// ─── Artisans & produits supplémentaires ────────────────────────────────────

export const artisans: Artisan[] = [
  { id: "a1", name: "Mohammed El Fassi", cooperative: "Coopérative Fassi Zellige", region: "Fès", craft: "Zellige", since: 1994, verified: true, bio: "Maître zelligeur de troisième génération, formé dans le quartier des potiers d'Aïn Nokbi." },
  { id: "a2", name: "Aïcha Benali", cooperative: "Atelier Andalous", region: "Tétouan", craft: "Broderie & Caftan", since: 2006, verified: true, bio: "Brodeuse spécialisée dans le point de Tétouan et les caftans de cérémonie." },
  { id: "a3", name: "Hassan Ouazzani", cooperative: "Tannerie Chouara", region: "Fès", craft: "Maroquinerie", since: 1988, verified: true, bio: "Maroquinier formé aux tanneries Chouara, il travaille exclusivement le tannage végétal." },
  { id: "a4", name: "Coopérative Tighanimine", cooperative: "Tighanimine", region: "Souss-Massa", craft: "Argan", since: 2002, verified: true, bio: "Coopérative de 60 femmes amazighes produisant huile d'argan et cosmétiques bio certifiés." },
  { id: "a5", name: "Fatima Aït Ali", cooperative: "Tapis Aït Ouaouzguite", region: "Taznakht", craft: "Tissage", since: 1999, verified: true, bio: "Tisserande du Siroua, elle perpétue les motifs géométriques de sa tribu." },
  { id: "a6", name: "Youssef Ennaji", cooperative: "Dinanderie Marrakchia", region: "Marrakech", craft: "Cuivre & Métal", since: 2001, verified: true, bio: "Dinandier du souk Haddadine, spécialiste des lanternes ciselées à la main." },
  { id: "a7", name: "Rachid Amrani", cooperative: "Poterie de Safi", region: "Safi", craft: "Céramique", since: 1997, verified: true, bio: "Céramiste de la colline des potiers de Safi, réputé pour ses émaux bleus." },
  { id: "a8", name: "Khadija Mansouri", cooperative: "Femmes du Rif", region: "Chefchaouen", craft: "Tissage & Laine", since: 2010, verified: false, bio: "Tisse des couvertures et ponchos en laine de pays dans les ateliers de la médina bleue." },
  { id: "a9", name: "Omar Idrissi", cooperative: "Thuya d'Essaouira", region: "Essaouira", craft: "Marqueterie", since: 1992, verified: true, bio: "Ébéniste spécialisé dans la marqueterie en bois de thuya et citronnier." },
];

const P = (p: Omit<Product, "currency"> ): Product => ({ ...p, currency: "MAD" });

export const extraProducts: Product[] = [
  P({ id: "7", artisanId: "a7", artisanName: "Rachid Amrani", cooperative: "Poterie de Safi", region: "Safi", name: "Tajine décoratif émaillé bleu de Safi", nameAr: "طاجين آسفي المزخرف", category: "Zellige & Poterie", price: 420, images: [img("poterie-safi", 600), img("poteries", 600)], description: "Tajine en terre cuite émaillée, peint à la main de motifs floraux bleu cobalt. Utilisable au four doux ou en pièce décorative.", rating: 4.8, reviewCount: 63, stock: 18, deliveryMorocco: "2-4 jours", deliveryEurope: "7-10 jours", tags: ["fait main", "céramique", "cuisine"], story: "La colline des potiers de Safi façonne la terre depuis le XIIe siècle." }),
  P({ id: "8", artisanId: "a9", artisanName: "Omar Idrissi", cooperative: "Thuya d'Essaouira", region: "Essaouira", name: "Boîte à bijoux en thuya marqueté", nameAr: "علبة مجوهرات من خشب العرعار", category: "Bois & Marqueterie", price: 390, images: [img("thuya", 600)], description: "Coffret en loupe de thuya incrusté de citronnier et d'ébène, finition à la cire d'abeille.", rating: 4.9, reviewCount: 88, stock: 25, deliveryMorocco: "2-4 jours", deliveryEurope: "7-10 jours", tags: ["thuya", "cadeau", "fait main"], story: "Le thuya, arbre endémique, n'est travaillé qu'à partir de souches mortes pour préserver la forêt." }),
  P({ id: "9", artisanId: "a4", artisanName: "Coopérative Tighanimine", cooperative: "Tighanimine", region: "Souss-Massa", name: "Savon noir & gant de kessa — Rituel hammam", nameAr: "الصابون البلدي و الكيس", category: "Épices & Cosmétiques", price: 145, images: [img("argan", 600)], description: "Savon noir à l'huile d'olive et à l'eucalyptus, accompagné d'un gant de kessa traditionnel.", rating: 4.7, reviewCount: 214, stock: 120, deliveryMorocco: "1-3 jours", deliveryEurope: "6-9 jours", tags: ["bio", "hammam", "bien-être"], story: "Recette ancestrale transmise de mère en fille au sein de la coopérative." }),
  P({ id: "10", artisanId: "a8", artisanName: "Khadija Mansouri", cooperative: "Femmes du Rif", region: "Chefchaouen", name: "Couverture en laine tissée — Bleu Chaouen", nameAr: "غطاء صوفي منسوج", category: "Tapis & Textile", price: 780, images: [img("couverture", 600)], description: "Couverture 100 % laine de pays tissée sur métier, rayures bleu indigo et blanc écru.", rating: 4.6, reviewCount: 41, stock: 9, deliveryMorocco: "3-5 jours", deliveryEurope: "8-12 jours", tags: ["laine", "fait main", "déco"], story: "Chaque pièce demande cinq jours de tissage." }),
  P({ id: "11", artisanId: "a6", artisanName: "Youssef Ennaji", cooperative: "Dinanderie Marrakchia", region: "Marrakech", name: "Théière en maillechort ciselée", nameAr: "براد مغربي منقوش", category: "Décoration & Métal", price: 320, images: [img("the-menthe", 600)], description: "Théière traditionnelle marocaine en maillechort, ciselée à la main, contenance 1 L.", rating: 4.8, reviewCount: 156, stock: 40, deliveryMorocco: "2-4 jours", deliveryEurope: "7-10 jours", tags: ["thé", "cuisine", "cadeau"], story: "Le service du thé à la menthe est un art de l'hospitalité marocaine." }),
  P({ id: "12", artisanId: "a2", artisanName: "Aïcha Benali", cooperative: "Atelier Andalous", region: "Tétouan", name: "Babouches brodées en cuir de chèvre", nameAr: "بلغة مطرزة", category: "Maroquinerie", price: 260, images: [img("babouches", 600)], description: "Babouches en cuir souple brodées de fil doré, semelle cousue main. Tailles 36 à 45.", rating: 4.7, reviewCount: 302, stock: 64, deliveryMorocco: "2-4 jours", deliveryEurope: "7-10 jours", tags: ["cuir", "mode", "fait main"], story: "La babouche est fabriquée en 14 étapes par trois artisans différents." }),
  P({ id: "13", artisanId: "a4", artisanName: "Coopérative Tighanimine", cooperative: "Tighanimine", region: "Souss-Massa", name: "Ras el-hanout — Mélange de 27 épices", nameAr: "رأس الحانوت", category: "Épices & Cosmétiques", price: 95, images: [img("ras-el-hanout", 600)], description: "Mélange d'épices signature de la cuisine marocaine, broyé à la meule de pierre. Sachet de 200 g.", rating: 4.9, reviewCount: 412, stock: 300, deliveryMorocco: "1-3 jours", deliveryEurope: "6-9 jours", tags: ["épices", "cuisine", "bio"], story: "Ras el-hanout signifie « la tête de la boutique » : le meilleur de l'épicier." }),
  P({ id: "14", artisanId: "a1", artisanName: "Mohammed El Fassi", cooperative: "Coopérative Fassi Zellige", region: "Fès", name: "Table basse en zellige — Étoile à 8 branches", nameAr: "طاولة زليج", category: "Zellige & Poterie", price: 3200, images: [img("zellige", 600), img("fes-bou-inania", 600)], description: "Table basse ronde Ø 70 cm, plateau en zellige assemblé à la main, piètement en fer forgé.", rating: 5.0, reviewCount: 19, stock: 4, deliveryMorocco: "5-7 jours", deliveryEurope: "12-18 jours", tags: ["mobilier", "zellige", "pièce unique"], story: "Plus de 1 200 tesselles taillées au marteau composent chaque plateau." }),
  P({ id: "15", artisanId: "a5", artisanName: "Fatima Aït Ali", cooperative: "Tapis Aït Ouaouzguite", region: "Taznakht", name: "Kilim Boucherouite recyclé 120 × 180", nameAr: "زربية بوشرويط", category: "Tapis & Textile", price: 1350, images: [img("tapis", 600)], description: "Tapis tissé à partir de chutes de tissus recyclés, couleurs vives et motifs libres.", rating: 4.8, reviewCount: 37, stock: 7, deliveryMorocco: "3-5 jours", deliveryEurope: "8-12 jours", tags: ["recyclé", "coloré", "pièce unique"], story: "Le boucherouite est né de l'ingéniosité des femmes berbères qui recyclent les vêtements usés." }),
  P({ id: "16", artisanId: "a3", artisanName: "Hassan Ouazzani", cooperative: "Tannerie Chouara", region: "Fès", name: "Pouf en cuir naturel brodé", nameAr: "بوف جلدي", category: "Maroquinerie", price: 540, images: [img("fes-tanneries", 600)], description: "Pouf rond en cuir de chèvre tanné végétalement, brodé de motifs géométriques. Livré non rembourré.", rating: 4.7, reviewCount: 129, stock: 33, deliveryMorocco: "2-4 jours", deliveryEurope: "7-10 jours", tags: ["cuir", "déco", "fait main"], story: "Le cuir est teinté au coquelicot, au henné ou à l'indigo dans les cuves de Chouara." }),
];

// ─── Itinéraires supplémentaires ────────────────────────────────────────────

export const extraItineraries: Itinerary[] = [
  { id: "5", title: "Chefchaouen & le Rif — Escapade bleue", days: 4, budget: "economique", interests: ["nature", "photographie", "randonnée"], destinations: ["Tanger", "Chefchaouen", "Akchour"], description: "Quatre jours entre la médina bleue, les cascades d'Akchour et le pont de Dieu, avec une première nuit à Tanger.", highlights: ["Médina bleue", "Cascades d'Akchour", "Pont de Dieu", "Coucher de soleil mosquée espagnole"], generatedByAI: true, image: img("chefchaouen", 600), rating: 4.7 },
  { id: "6", title: "Supporter CDM 2030 — Casablanca, Rabat, Tanger", days: 8, budget: "moyen", interests: ["football", "culture", "urbain"], destinations: ["Casablanca", "Rabat", "Tanger"], description: "L'itinéraire idéal des supporters : trois villes hôtes reliées par le TGV Al Boraq, fan zones, matchs et visites culturelles.", highlights: ["Grand Stade Hassan II", "Fan zone Corniche", "TGV Al Boraq", "Kasbah des Oudayas"], generatedByAI: true, image: img("stade-rabat", 600), rating: 4.8 },
  { id: "7", title: "Grand Tour du Maroc — 14 jours", days: 14, budget: "premium", interests: ["culture", "désert", "gastronomie", "nature"], destinations: ["Casablanca", "Fès", "Merzouga", "Ouarzazate", "Marrakech", "Essaouira"], description: "Le Maroc en un voyage : villes impériales, nuit au Sahara, route des kasbahs et détente sur la côte atlantique.", highlights: ["Médina de Fès", "Nuit à l'Erg Chebbi", "Aït Ben Haddou", "Jemaa el-Fna", "Remparts d'Essaouira"], generatedByAI: false, image: img("erg-chebbi", 600), rating: 4.9 },
  { id: "8", title: "Famille & Nature — Atlas et Agadir", days: 7, budget: "moyen", interests: ["famille", "nature", "balnéaire"], destinations: ["Marrakech", "Imlil", "Agadir"], description: "Une semaine pensée pour les familles : balade à dos de mulet dans l'Atlas, piscine, plage et parc des crocodiles.", highlights: ["Vallée d'Imlil", "Croco Parc", "Plage d'Agadir", "Vallée du Paradis"], generatedByAI: true, image: img("imlil", 600), rating: 4.6 },
];

// ─── Hébergements ──────────────────────────────────────────────────────────

export const extraAccommodations: Accommodation[] = [
  { id: "4", destinationId: "3", name: "Dar Echchaouen", type: "riad", rating: 4.7, reviewCount: 588, pricePerNight: 750, currency: "MAD", image: img("chefchaouen", 600), features: ["Terrasse panoramique", "Petit-déjeuner", "Wi-Fi", "Piscine"], location: "Ras El Ma, Chefchaouen" },
  { id: "5", destinationId: "6", name: "Heure Bleue Palais", type: "hotel", rating: 4.8, reviewCount: 940, pricePerNight: 2400, currency: "MAD", image: img("hotel", 600), features: ["Piscine sur le toit", "Spa", "Restaurant", "Bar à cigares"], location: "Médina d'Essaouira" },
  { id: "6", destinationId: "2", name: "Riad Yasmine", type: "riad", rating: 4.8, reviewCount: 1210, pricePerNight: 980, currency: "MAD", image: img("riad-jardin", 600), features: ["Patio piscine", "Petit-déjeuner", "Hammam", "Wi-Fi"], location: "Médina de Marrakech, Bab Doukkala" },
  { id: "7", destinationId: "5", name: "Ryad Bahia Meknès", type: "guesthouse", rating: 4.6, reviewCount: 402, pricePerNight: 560, currency: "MAD", image: img("meknes-place", 600), features: ["Terrasse", "Cuisine maison", "Wi-Fi", "Parking"], location: "Médina de Meknès" },
  { id: "8", destinationId: "9", name: "Sofitel Agadir Thalassa", type: "hotel", rating: 4.7, reviewCount: 1675, pricePerNight: 2100, currency: "MAD", image: img("hotel", 600), features: ["Thalasso", "Accès plage", "3 piscines", "Club enfants"], location: "Baie d'Agadir" },
  { id: "9", destinationId: "10", name: "Kasbah Ellouze", type: "guesthouse", rating: 4.8, reviewCount: 367, pricePerNight: 890, currency: "MAD", image: img("ait-ben-haddou", 600), features: ["Kasbah en pisé", "Piscine", "Vue Atlas", "Dîner berbère"], location: "Tamdaght, Aït Ben Haddou" },
  { id: "10", destinationId: "8", name: "Auberge Ibn Battouta", type: "auberge", rating: 4.4, reviewCount: 810, pricePerNight: 240, currency: "MAD", image: img("tanger-baie", 600), features: ["Dortoirs & chambres", "Terrasse", "Cuisine commune", "Wi-Fi"], location: "Kasbah de Tanger" },
  { id: "11", destinationId: "11", name: "Hyatt Regency Casablanca", type: "hotel", rating: 4.5, reviewCount: 2230, pricePerNight: 1850, currency: "MAD", image: img("hotel", 600), features: ["Piscine", "Fitness", "4 restaurants", "Centre d'affaires"], location: "Place des Nations Unies, Casablanca" },
  { id: "12", destinationId: "12", name: "Michlifen Resort & Golf", type: "hotel", rating: 4.8, reviewCount: 690, pricePerNight: 3200, currency: "MAD", image: img("cedres", 600), features: ["Spa alpin", "Piscine intérieure", "Golf", "Ski"], location: "Ifrane" },
  { id: "13", destinationId: "4", name: "Auberge Kasbah Tombouctou", type: "auberge", rating: 4.5, reviewCount: 520, pricePerNight: 380, currency: "MAD", image: img("merzouga-oasis", 600), features: ["Piscine", "Excursion dunes", "Demi-pension", "Parking"], location: "Merzouga" },
  { id: "14", destinationId: "1", name: "Palais Amani", type: "hotel", rating: 4.9, reviewCount: 740, pricePerNight: 2800, currency: "MAD", image: img("fes-bou-inania", 600), features: ["Jardin andalou", "Rooftop bar", "Cours de cuisine", "Hammam"], location: "Oued Zhoun, médina de Fès" },
  { id: "15", destinationId: "7", name: "Villa Mandarine", type: "hotel", rating: 4.7, reviewCount: 455, pricePerNight: 1700, currency: "MAD", image: img("pool", 600), features: ["Orangeraie", "Piscine", "Spa", "Restaurant gastronomique"], location: "Souissi, Rabat" },
];

// ─── Activités ─────────────────────────────────────────────────────────────

export const activities: ActivityItem[] = [
  { id: "1", name: "Randonnée dans le Parc National du Toubkal", category: "Aventure", destination: "Marrakech", destinationId: "2", price: 450, duration: "2 jours", maxPeople: 12, rating: 4.9, reviews: 234, image: img("toubkal", 600), highlights: ["Guide certifié", "Équipement fourni", "Nuit en refuge"], description: "Ascension progressive du plus haut sommet d'Afrique du Nord (4 167 m) avec nuit au refuge du Toubkal." },
  { id: "2", name: "Cours de cuisine marocaine — Tajine & Couscous", category: "Gastronomie", destination: "Fès", destinationId: "1", price: 280, duration: "3h", maxPeople: 8, rating: 4.8, reviews: 456, image: img("tajine", 600), highlights: ["Chef professionnel", "Produits locaux", "Repas inclus"], description: "Visite du souk avec le chef puis préparation d'un menu complet dans un riad de la médina." },
  { id: "3", name: "Excursion 3 jours Désert Merzouga", category: "Désert", destination: "Merzouga", destinationId: "4", price: 1200, duration: "3 jours", maxPeople: 10, rating: 4.9, reviews: 892, image: img("erg-chebbi", 600), highlights: ["4x4 privé", "Bivouac luxe", "Dromadaire inclus"], description: "Depuis Marrakech : col du Tichka, Aït Ben Haddou, gorges du Dadès et nuit sous tente dans l'Erg Chebbi." },
  { id: "4", name: "Atelier zellige — Artisanat traditionnel", category: "Artisanat", destination: "Fès", destinationId: "1", price: 180, duration: "4h", maxPeople: 6, rating: 4.7, reviews: 123, image: img("zellige", 600), highlights: ["Maître artisan", "Pièce à ramener", "Thé offert"], description: "Initiation à la taille et à l'assemblage du zellige avec un maître artisan d'Aïn Nokbi." },
  { id: "5", name: "Cours de surf — Côte Atlantique", category: "Sport", destination: "Essaouira", destinationId: "6", price: 350, duration: "Journée", maxPeople: 6, rating: 4.8, reviews: 345, image: img("surf", 600), highlights: ["Moniteur certifié", "Matériel fourni", "Déjeuner inclus"], description: "Session de surf adaptée à votre niveau sur les spots de Sidi Kaouki et Moulay Bouzerktoun." },
  { id: "6", name: "Nuit berbère dans l'Atlas", category: "Culture", destination: "Marrakech", destinationId: "2", price: 650, duration: "2 jours", maxPeople: 15, rating: 4.9, reviews: 567, image: img("ait-bouguemez", 600), highlights: ["Village authentique", "Musique traditionnelle", "Dîner sous les étoiles"], description: "Immersion dans un village amazigh de la vallée d'Imlil : pain cuit au four en terre, musique ahidous et nuit chez l'habitant." },
  { id: "7", name: "Hammam traditionnel & soins à l'argan", category: "Bien-être", destination: "Marrakech", destinationId: "2", price: 420, duration: "2h", maxPeople: 4, rating: 4.8, reviews: 678, image: img("argan", 600), highlights: ["Gommage savon noir", "Massage argan", "Thé & pâtisseries"], description: "Rituel complet dans un hammam de riad : bain de vapeur, gommage au gant de kessa et massage à l'huile d'argan." },
  { id: "8", name: "Montgolfière au lever du soleil", category: "Aventure", destination: "Marrakech", destinationId: "2", price: 2100, duration: "4h", maxPeople: 16, rating: 4.9, reviews: 1104, image: img("montgolfieres", 600), highlights: ["Transfert hôtel", "Petit-déjeuner berbère", "Certificat de vol"], description: "Survol de la palmeraie et des villages berbères face aux sommets enneigés de l'Atlas." },
  { id: "9", name: "Balade photo dans la médina bleue", category: "Culture", destination: "Chefchaouen", destinationId: "3", price: 220, duration: "3h", maxPeople: 8, rating: 4.7, reviews: 210, image: img("chefchaouen", 600), highlights: ["Photographe local", "Spots secrets", "Conseils retouche"], description: "Les plus belles ruelles de Chefchaouen avec un photographe local, à l'heure dorée." },
  { id: "10", name: "Quad & dromadaire à Agafay", category: "Désert", destination: "Marrakech", destinationId: "2", price: 690, duration: "Demi-journée", maxPeople: 12, rating: 4.6, reviews: 389, image: img("agafay", 600), highlights: ["Quad 1h30", "Balade dromadaire", "Dîner spectacle option"], description: "Le désert de pierre d'Agafay à 40 minutes de Marrakech, entre quad et caravane au coucher du soleil." },
  { id: "11", name: "Visite guidée Mosquée Hassan II", category: "Culture", destination: "Casablanca", destinationId: "11", price: 140, duration: "1h", maxPeople: 30, rating: 4.8, reviews: 1520, image: img("casablanca-mosquee", 600), highlights: ["Guide officiel", "Salle de prière", "Hammam des ablutions"], description: "Visite officielle de l'intérieur de la mosquée, ouverte aux non-musulmans." },
  { id: "12", name: "Tour des studios Atlas & Aït Ben Haddou", category: "Culture", destination: "Ouarzazate", destinationId: "10", price: 380, duration: "Journée", maxPeople: 14, rating: 4.7, reviews: 296, image: img("ouarzazate-kasbah", 600), highlights: ["Studios Atlas", "Ksar UNESCO", "Déjeuner berbère"], description: "Dans les coulisses du cinéma marocain puis exploration du ksar d'Aït Ben Haddou." },
];

// ─── Restaurants ───────────────────────────────────────────────────────────

export const restaurants: Restaurant[] = [
  { id: "1", name: "Dar Roumana", category: "Gastronomie marocaine", city: "Fès", cuisine: ["Marocain", "Fusion"], priceRange: "€€€", avgPrice: 450, rating: 4.9, reviews: 1240, image: img("pastilla", 600), openHours: "12h–23h", speciality: "Pastilla au pigeon, Couscous royal", reservable: true, address: "30 Derb el Amer, Zkak Roumane, Fès" },
  { id: "2", name: "La Maison Arabe", category: "Riad-restaurant", city: "Marrakech", cuisine: ["Marocain"], priceRange: "€€€€", avgPrice: 650, rating: 4.8, reviews: 2180, image: img("tajine", 600), openHours: "19h–22h30", speciality: "Tajine d'agneau aux pruneaux", reservable: true, address: "1 Derb Assehbe, Bab Doukkala, Marrakech" },
  { id: "3", name: "Le Tanjia", category: "Cuisine traditionnelle", city: "Marrakech", cuisine: ["Marocain", "Berbère"], priceRange: "€€", avgPrice: 280, rating: 4.7, reviews: 890, image: img("harira", 600), openHours: "11h–23h", speciality: "Tanjia marrakchie, Harira", reservable: true, address: "14 Derb Jdid, Mellah, Marrakech" },
  { id: "4", name: "Restaurant Nautilus", category: "Fruits de mer", city: "Essaouira", cuisine: ["Poissons", "Méditerranéen"], priceRange: "€€", avgPrice: 240, rating: 4.8, reviews: 654, image: img("essaouira", 600), openHours: "12h–22h", speciality: "Poissons frais grillés, Crevettes sautées", reservable: true, address: "Port d'Essaouira" },
  { id: "5", name: "Café Clock", category: "Café culturel", city: "Fès", cuisine: ["International", "Marocain"], priceRange: "€", avgPrice: 120, rating: 4.6, reviews: 1560, image: img("msemen", 600), openHours: "9h–23h", speciality: "Camel burger, Msemen au miel", reservable: false, address: "7 Derb el Magana, Talaa Kebira, Fès" },
  { id: "6", name: "Al Fassia", category: "Gastronomie féminine", city: "Marrakech", cuisine: ["Marocain"], priceRange: "€€€", avgPrice: 450, rating: 4.9, reviews: 3200, image: img("couscous", 600), openHours: "12h–15h · 19h–23h", speciality: "Bastilla aux pigeons, Méchoui", reservable: true, address: "55 Bd Zerktouni, Guéliz, Marrakech" },
  { id: "7", name: "Casa Hassan", category: "Cuisine du Rif", city: "Chefchaouen", cuisine: ["Marocain", "Végétarien"], priceRange: "€€", avgPrice: 180, rating: 4.5, reviews: 720, image: img("the-menthe", 600), openHours: "12h–22h30", speciality: "Tajine de chèvre, Bissara", reservable: true, address: "22 Rue Targui, Chefchaouen" },
  { id: "8", name: "Rick's Café", category: "Restaurant-bar", city: "Casablanca", cuisine: ["International", "Marocain"], priceRange: "€€€", avgPrice: 520, rating: 4.6, reviews: 2890, image: img("riad-jardin", 600), openHours: "12h–15h · 18h30–1h", speciality: "Filet de bœuf, Tajine de poulet citron", reservable: true, address: "248 Bd Sour Jdid, Casablanca" },
  { id: "9", name: "Le Mouton Noir", category: "Bistrot vue mer", city: "Agadir", cuisine: ["Poissons", "Fusion"], priceRange: "€€", avgPrice: 260, rating: 4.5, reviews: 412, image: img("agadir", 600), openHours: "12h–23h", speciality: "Tajine de lotte, Ceviche de dorade", reservable: true, address: "Marina d'Agadir" },
  { id: "10", name: "Dar Hatim", category: "Table d'hôtes", city: "Fès", cuisine: ["Marocain"], priceRange: "€€", avgPrice: 300, rating: 4.9, reviews: 540, image: img("chebakia", 600), openHours: "Sur réservation", speciality: "Menu fassi en 7 services", reservable: true, address: "19 Derb Ezaouia, Fondouk Lihoudi, Fès" },
];

// ─── Transport ─────────────────────────────────────────────────────────────

export const transports: TransportOption[] = [
  { id: "car", kind: "car", title: "Location de voiture", subtitle: "Liberté totale de mouvement", description: "Louez votre véhicule auprès de nos partenaires certifiés. Citadine, SUV ou 4x4 pour le désert.", price: 250, unit: "jour", features: ["Kilométrage illimité", "Assurance incluse", "Livraison aéroport", "GPS offert"], color: "#1A6B5A", popular: false },
  { id: "transfer", kind: "transfer", title: "Transferts & Chauffeurs", subtitle: "Confort et ponctualité", description: "Chauffeurs privés professionnels pour vos transferts aéroport, excursions et circuits VIP.", price: 400, unit: "trajet", features: ["Chauffeur anglophone", "Voiture climatisée", "Ponctualité garantie", "Suivi GPS temps réel"], color: "#1C0505", popular: true },
  { id: "train", kind: "train", title: "Train ONCF & Al Boraq", subtitle: "Confortable et rapide", description: "Le réseau ferroviaire marocain relie les principales villes, avec le TGV Al Boraq entre Tanger et Casablanca.", price: 120, unit: "trajet", features: ["Casablanca ↔ Fès", "Tanger ↔ Casablanca en 2h10", "Climatisation", "Wi-Fi en 1ère classe"], color: "#2C3E6B", popular: false },
  { id: "bus", kind: "bus", title: "Bus CTM / Supratours", subtitle: "Économique et fiable", description: "Bus de qualité reliant toutes les villes du Maroc à des tarifs accessibles.", price: 80, unit: "trajet", features: ["Réseau national complet", "Climatisation", "Bagages inclus", "Ponctualité"], color: "#D4A644", popular: false },
  { id: "4x4", kind: "4x4", title: "4x4 avec chauffeur-guide", subtitle: "Pistes du Sud et désert", description: "Land Cruiser avec chauffeur-guide expérimenté pour la route des kasbahs et l'Erg Chebbi.", price: 1400, unit: "jour", features: ["Chauffeur-guide", "Carburant inclus", "Eau à bord", "Itinéraire sur mesure"], color: "#9B2419", popular: false },
];

export const routes: TransportRoute[] = [
  { id: "r1", from: "Casablanca", to: "Marrakech", duration: "2h40", price: 120, mode: "Train" },
  { id: "r2", from: "Fès", to: "Chefchaouen", duration: "3h30", price: 80, mode: "Bus" },
  { id: "r3", from: "Marrakech", to: "Merzouga", duration: "9h", price: 350, mode: "4x4 privé" },
  { id: "r4", from: "Casablanca", to: "Fès", duration: "3h40", price: 150, mode: "Train" },
  { id: "r5", from: "Marrakech", to: "Essaouira", duration: "2h45", price: 90, mode: "Bus" },
  { id: "r6", from: "Tanger", to: "Casablanca", duration: "2h10", price: 224, mode: "TGV Al Boraq" },
  { id: "r7", from: "Agadir", to: "Taroudant", duration: "1h20", price: 60, mode: "Taxi collectif" },
  { id: "r8", from: "Rabat", to: "Tanger", duration: "1h20", price: 160, mode: "TGV Al Boraq" },
];

// ─── Blog ──────────────────────────────────────────────────────────────────

const body = (...paras: string[]) => paras.join("\n\n");

export const posts: Omit<Post, "views">[] = [
  { id: "1", slug: "incontournables-medina-fes", title: "Les 10 incontournables de la Médina de Fès", excerpt: "Labyrinthe millénaire, la médina de Fès fascine et dépayse. Voici les sites à ne manquer sous aucun prétexte lors de votre visite.", image: img("fes-bab-boujloud"), category: "Guide", author: "Équipe TANGOUIRA", readTime: "8 min", publishedAt: "2026-04-12", status: "publié", featured: true, tags: ["Fès", "UNESCO", "médina"],
    content: body(
      "## 1. Bab Boujloud, la porte bleue\nC'est l'entrée la plus photographiée de Fès el-Bali. Côté extérieur, ses zelliges sont bleus, couleur de Fès ; côté médina, ils sont verts, couleur de l'islam.",
      "## 2. La médersa Bou Inania\nConstruite au XIVe siècle par le sultan mérinide Abou Inan, elle est l'une des rares à être encore ouverte aux non-musulmans. Admirez le bois de cèdre sculpté et le stuc ciselé.",
      "## 3. Les tanneries Chouara\nMontez sur l'une des terrasses des boutiques de cuir pour observer les cuves de teinture. Un brin de menthe est offert à l'entrée pour l'odeur.",
      "## 4. La mosquée Al Quaraouiyine\nFondée en 859 par Fatima al-Fihriya, elle abrite la plus ancienne université encore en activité au monde.",
      "## 5 à 10. Et aussi\nLa place Seffarine des dinandiers, le fondouk Nejjarine et son musée du bois, le Dar Batha, le mellah, les tombeaux mérinides au coucher du soleil et le jardin Jnan Sbil.",
      "**Conseil TANGOUIRA :** réservez un guide officiel pour la première matinée, puis perdez-vous l'après-midi. Préparez votre visite avec notre visite virtuelle 360° de Bab Boujloud.")
  },
  { id: "2", slug: "preparer-nuit-sahara", title: "Sahara : comment préparer votre nuit dans les dunes", excerpt: "Bivouac, dromadaire, lever de soleil... Tout ce qu'il faut savoir pour vivre une nuit inoubliable dans l'Erg Chebbi.", image: img("erg-chebbi"), category: "Aventure", author: "Karim T.", readTime: "6 min", publishedAt: "2026-04-08", status: "publié", tags: ["Sahara", "Merzouga", "bivouac"],
    content: body("## Quand partir ?\nD'octobre à avril, les journées sont douces et les nuits fraîches. Évitez juillet-août où il dépasse souvent 45 °C.", "## Que mettre dans son sac ?\nUne polaire, un chèche, une frontale, de la crème solaire et une petite trousse de toilette : les bagages restent à l'auberge.", "## Bivouac standard ou camp de luxe ?\nLes camps de luxe proposent salle de bain privative et lit double. Les bivouacs standards offrent une expérience plus nomade, à partir de 450 MAD.", "## Le lever de soleil\nRéveil vers 6 h, ascension de la grande dune de 150 m : le spectacle vaut chaque grain de sable.")
  },
  { id: "3", slug: "15-plats-marocains", title: "Gastronomie marocaine : les 15 plats à goûter absolument", excerpt: "Tajine, couscous, pastilla... La cuisine marocaine est un voyage en soi. Notre guide complet des saveurs incontournables.", image: img("couscous"), category: "Gastronomie", author: "Fatima B.", readTime: "10 min", publishedAt: "2026-04-05", status: "publié", tags: ["cuisine", "tajine", "couscous"],
    content: body("## Les plats en sauce\nTajine d'agneau aux pruneaux, tajine de poulet au citron confit, kefta aux œufs : chaque région a sa version.", "## Le couscous du vendredi\nPlat familial par excellence, il se partage après la prière du vendredi. Goûtez le couscous tfaya aux oignons caramélisés.", "## La pastilla\nFeuilleté sucré-salé au pigeon ou au poisson, spécialité fassie servie lors des fêtes.", "## Les soupes et la street food\nHarira, bissara, msemen, sfenj, escargots de Jemaa el-Fna et brochettes au charbon de bois.", "## Les douceurs\nCornes de gazelle, chebakia, sellou et bien sûr le thé à la menthe.")
  },
  { id: "4", slug: "chefchaouen-hiver", title: "Chefchaouen en hiver : la ville bleue sous un autre angle", excerpt: "Loin des foules estivales, Chefchaouen révèle en hiver ses ruelles désertes et ses couleurs bleues encore plus intenses.", image: img("chefchaouen"), category: "Découverte", author: "Équipe TANGOUIRA", readTime: "5 min", publishedAt: "2026-04-02", status: "publié", tags: ["Chefchaouen", "hiver", "photo"],
    content: body("## Pourquoi l'hiver ?\nMoins de visiteurs, une lumière rasante et des prix d'hébergement réduits de 30 %.", "## Que faire ?\nMonter à la mosquée espagnole au coucher du soleil, randonner vers Akchour, se réchauffer d'une soupe bissara place Outa el Hammam.", "## Où dormir ?\nChoisissez un riad avec cheminée : les nuits descendent à 3 °C.")
  },
  { id: "5", slug: "acheter-artisanat-marocain", title: "Guide complet pour acheter de l'artisanat marocain", excerpt: "Authentique ou touristique ? Comment reconnaître un vrai produit artisanal marocain, négocier et éviter les pièges.", image: img("poteries"), category: "Artisanat", author: "Mohammed A.", readTime: "7 min", publishedAt: "2026-03-28", status: "publié", tags: ["artisanat", "souk", "conseils"],
    content: body("## Reconnaître le fait main\nUn tapis noué main présente des nœuds irréguliers au dos. Un zellige authentique a des tesselles légèrement inégales.", "## Négocier avec respect\nCommencez à environ 40 % du prix annoncé, prenez le temps d'un thé et ne vous engagez que si vous êtes prêt à acheter.", "## Acheter en ligne en direct\nSur la marketplace TANGOUIRA, chaque artisan est vérifié et touche au minimum 85 % du prix de vente.")
  },
  { id: "6", slug: "coupe-du-monde-2030-maroc", title: "Coupe du Monde 2030 au Maroc : ce qu'il faut savoir", excerpt: "Villes hôtes, stades, fan zones, itinéraires supporters — notre guide complet pour profiter de la CDM 2030 au Maroc.", image: img("stade-tanger"), category: "CDM 2030", author: "Équipe TANGOUIRA", readTime: "12 min", publishedAt: "2026-03-25", status: "publié", tags: ["CDM 2030", "football", "stades"],
    content: body("## Six villes hôtes\nCasablanca, Rabat, Marrakech, Fès, Agadir et Tanger accueilleront des matchs, avec le Grand Stade Hassan II de 115 000 places.", "## Se déplacer entre les villes\nLe TGV Al Boraq sera prolongé vers Marrakech. Comptez 2 h entre Tanger et Casablanca.", "## Réserver tôt\nLes packs supporters TANGOUIRA combinent billet, hébergement et visites culturelles.")
  },
  { id: "7", slug: "road-trip-route-des-kasbahs", title: "Road trip sur la route des Mille Kasbahs", excerpt: "De Ouarzazate à Tinghir, 5 jours de route entre ksour en pisé, palmeraies et gorges spectaculaires.", image: img("dades"), category: "Aventure", author: "Karim T.", readTime: "9 min", publishedAt: "2026-05-18", status: "publié", tags: ["road trip", "kasbahs", "Ouarzazate"],
    content: body("## Jour 1 : Marrakech – Aït Ben Haddou\nPassage du col du Tichka à 2 260 m puis nuit au pied du ksar.", "## Jour 2 : Vallée des Roses\nKelaat M'Gouna et ses distilleries d'eau de rose.", "## Jour 3 : Gorges du Dadès\nLes célèbres lacets de la route et la vallée des « doigts de singe ».", "## Jour 4-5 : Todgha et Merzouga\nRandonnée dans les gorges du Todgha avant de rejoindre les dunes.")
  },
  { id: "8", slug: "essaouira-surf-et-gnaoua", title: "Essaouira entre surf et musique gnaoua", excerpt: "Vent, vagues et transe : pourquoi la cité des alizés séduit autant les surfeurs que les mélomanes.", image: img("essaouira"), category: "Découverte", author: "Sara L.", readTime: "6 min", publishedAt: "2026-06-02", status: "publié", tags: ["Essaouira", "surf", "festival"],
    content: body("## Les spots\nSidi Kaouki pour les débutants, Moulay Bouzerktoun pour le kitesurf.", "## Le festival Gnaoua\nChaque mois de juin, la ville vibre au son des guembri et des qraqeb pendant quatre jours gratuits.")
  },
  { id: "9", slug: "itineraire-ia-mode-emploi", title: "Itinéraire IA : comment TANGOUIRA crée votre voyage sur mesure", excerpt: "Budget, centres d'intérêt, rythme : notre assistant combine des milliers d'avis pour composer un programme jour par jour.", image: img("marrakech-jemaa"), category: "Guide", author: "Équipe TANGOUIRA", readTime: "4 min", publishedAt: "2026-09-10", status: "publié", tags: ["IA", "planification"],
    content: body("## Trois questions suffisent\nDurée, budget et centres d'intérêt : l'assistant propose un premier programme en quelques secondes.", "## Un programme modifiable\nAjoutez une ville, remplacez une activité, puis réservez directement chaque étape.")
  },
  { id: "10", slug: "ifrane-week-end-neige", title: "Un week-end à la neige à Ifrane", excerpt: "Ski à Michlifen, cèdres enneigés et chocolat chaud : le Maroc version alpine.", image: img("cedres"), category: "Découverte", author: "Sara L.", readTime: "5 min", publishedAt: "2026-12-01", status: "brouillon", tags: ["Ifrane", "ski", "hiver"],
    content: body("## Où skier ?\nMichlifen propose quelques pistes faciles et la location de matériel sur place.", "## Et après le ski\nBalade dans la forêt de cèdres pour observer les singes magots.")
  },
];

// ─── Partenaires ───────────────────────────────────────────────────────────

export const partners: Partner[] = [
  { id: "p1", name: "ONMT", logo: "🏛️", description: "Office National Marocain du Tourisme", category: "Institutionnel", website: "https://www.visitmorocco.com", since: "2025-02-01", status: "actif", contact: "partenariats@onmt.ma", commission: 0 },
  { id: "p2", name: "Royal Air Maroc", logo: "✈️", description: "Compagnie aérienne nationale", category: "Transport", website: "https://www.royalairmaroc.com", since: "2025-04-15", status: "actif", contact: "b2b@royalairmaroc.com", commission: 4 },
  { id: "p3", name: "Accor Hotels", logo: "🏨", description: "Groupe hôtelier international", category: "Hébergement", website: "https://all.accor.com", since: "2025-05-10", status: "actif", contact: "maroc@accor.com", commission: 12 },
  { id: "p4", name: "UNESCO", logo: "🌍", description: "Patrimoine mondial", category: "Institutionnel", website: "https://whc.unesco.org", since: "2025-06-01", status: "actif", commission: 0 },
  { id: "p5", name: "TripAdvisor", logo: "🦉", description: "Plateforme d'avis voyageurs", category: "Technologie", website: "https://www.tripadvisor.com", since: "2025-07-20", status: "actif", commission: 0 },
  { id: "p6", name: "ONCF", logo: "🚄", description: "Office National des Chemins de Fer", category: "Transport", website: "https://www.oncf.ma", since: "2025-09-01", status: "actif", commission: 3 },
  { id: "p7", name: "CTM", logo: "🚌", description: "Transport routier de voyageurs", category: "Transport", website: "https://www.ctm.ma", since: "2025-10-12", status: "actif", commission: 5 },
  { id: "p8", name: "Maison de l'Artisan", logo: "🧵", description: "Promotion de l'artisanat marocain", category: "Artisanat", website: "https://www.maisondelartisan.ma", since: "2025-03-08", status: "actif", commission: 0 },
  { id: "p9", name: "Comité CDM 2030", logo: "⚽", description: "Comité d'organisation Maroc 2030", category: "Événementiel", since: "2026-01-20", status: "en négociation" },
  { id: "p10", name: "CMI", logo: "💳", description: "Centre Monétique Interbancaire — paiement en ligne", category: "Paiement", website: "https://www.cmi.co.ma", since: "2025-08-05", status: "actif", commission: 1.5 },
];

// ─── Témoignages ───────────────────────────────────────────────────────────

export const extraTestimonials: Testimonial[] = [
  { id: "5", name: "Yuki Tanaka", country: "Japon", flag: "🇯🇵", avatar: img("av4", 100), rating: 5, text: "J'ai composé mon voyage avec l'itinéraire IA puis réservé riads et activités au même endroit. Tout était confirmé en quelques minutes, sans surprise sur place.", tour: "Grand Tour du Maroc — 14 jours", approved: true },
  { id: "6", name: "Omar Haddad", country: "Émirats arabes unis", flag: "🇦🇪", avatar: img("av1", 100), rating: 4, text: "Le pack Culture & Football est une excellente idée pour 2030. J'ai déjà testé la visite virtuelle du Grand Stade, impressionnant.", tour: "Pack Culture & Football", approved: true },
];

// ─── Podcasts ──────────────────────────────────────────────────────────────

export const extraPodcasts: PodcastItem[] = [
  { id: "5", title: "Les Gnaoua — Musique de transe et de guérison", series: "Musiques du Maroc", duration: "33 min", image: img("gnaoua", 400), description: "Des confréries d'Essaouira au festival international : histoire d'une musique classée au patrimoine immatériel de l'UNESCO.", episodes: 6, host: "Sara L." },
  { id: "6", title: "Kasbahs & Ksour — Architecture de terre", series: "Patrimoine", duration: "41 min", image: img("ait-ben-haddou", 400), description: "Comment le pisé a façonné le sud marocain, et les défis de la restauration d'Aït Ben Haddou.", episodes: 4, host: "Karim T." },
  { id: "7", title: "Supporters 2030 — Le Maroc se prépare", series: "Coupe du Monde 2030", duration: "26 min", image: img("stade-rabat", 400), description: "Stades, transports et accueil des fans : les coulisses de la préparation de la Coupe du Monde.", episodes: 9, host: "Équipe TANGOUIRA" },
  { id: "8", title: "Femmes de l'argan", series: "Artisanat Marocain", duration: "24 min", image: img("argan", 400), description: "Rencontre avec les coopératives féminines qui font vivre la filière argan dans le Souss.", episodes: 3, host: "Fatima B." },
];
