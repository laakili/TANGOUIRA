// TANGOUIRA — Data models and mock data

export interface Destination {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  region: string;
  tagline: string;
  description: string;
  image: string;
  images: string[];
  unesco: boolean;
  rating: number;
  reviewCount: number;
  viewCount: number;
  favoriteCount: number;
  coordinates: { lat: number; lng: number };
  bestSeason: string;
  highlights: string[];
  practicalInfo: {
    entryFee: string;
    hours: string;
    bestTime: string;
    transport: string;
  };
  weather: { temp: number; condition: string };
  category: string[];
}

export interface VirtualTour {
  id: string;
  destinationId: string;
  destinationName: string;
  title: string;
  type: "360_photo" | "360_video";
  thumbnail: string;
  viewCount: number;
  duration?: string;
  unesco: boolean;
  audioguide: boolean;
  description: string;
  hotspots: { x: number; y: number; label: string; type: "info" | "audio" | "link" }[];
}

export interface Product {
  id: string;
  artisanId: string;
  artisanName: string;
  cooperative: string;
  region: string;
  name: string;
  nameAr: string;
  category: string;
  price: number;
  currency: string;
  images: string[];
  description: string;
  rating: number;
  reviewCount: number;
  stock: number;
  deliveryMorocco: string;
  deliveryEurope: string;
  tags: string[];
  story: string;
}

export interface Itinerary {
  id: string;
  title: string;
  days: number;
  budget: "economique" | "moyen" | "premium" | "luxe";
  interests: string[];
  destinations: string[];
  description: string;
  highlights: string[];
  generatedByAI: boolean;
  image: string;
  rating: number;
}

export interface Accommodation {
  id: string;
  destinationId: string;
  name: string;
  type: "hotel" | "riad" | "guesthouse" | "auberge";
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  currency: string;
  image: string;
  features: string[];
  location: string;
}

export interface Activity {
  id: string;
  destinationId: string;
  name: string;
  category: string;
  price: number;
  duration: string;
  description: string;
  image: string;
  rating: number;
  maxParticipants: number;
}

export interface Podcast {
  id: string;
  title: string;
  series: string;
  duration: string;
  image: string;
  description: string;
  episodes: number;
}

// ─── DATA ────────────────────────────────────────────────────────────────────

export const destinations: Destination[] = [
  {
    id: "1",
    slug: "fes",
    name: "Fès",
    nameAr: "فاس",
    region: "Fès-Meknès",
    tagline: "Capitale spirituelle du Maroc",
    description: "Fès est la plus ancienne des villes impériales du Maroc et abrite la médina la mieux préservée du monde arabe, classée au patrimoine mondial de l'UNESCO. Ses ruelles labyrinthiques, ses souks animés et ses monuments historiques font de cette ville un voyage dans le temps inoubliable.",
    image: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80",
      "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80",
      "https://images.unsplash.com/photo-1549144511-f099e773c147?w=800&q=80",
    ],
    unesco: true,
    rating: 4.8,
    reviewCount: 4230,
    viewCount: 125400,
    favoriteCount: 8920,
    coordinates: { lat: 34.0181, lng: -5.0078 },
    bestSeason: "Mars - Mai, Sept - Nov",
    highlights: ["Médina de Fès el-Bali", "Tanneries Chouara", "Université Al-Qarawiyyin", "Médersa Bou Inania", "Bab Boujloud"],
    practicalInfo: {
      entryFee: "20-50 MAD selon les sites",
      hours: "9h - 18h (médina 24h/24)",
      bestTime: "Printemps et automne",
      transport: "Petits taxis, guides à pied",
    },
    weather: { temp: 22, condition: "Ensoleillé" },
    category: ["culture", "histoire", "spiritualite", "artisanat"],
  },
  {
    id: "2",
    slug: "marrakech",
    name: "Marrakech",
    nameAr: "مراكش",
    region: "Marrakech-Safi",
    tagline: "La Ville Rouge, entre tradition et modernité",
    description: "Marrakech, surnommée la Ville Rouge en raison de ses remparts et de ses bâtiments de grès rose, est l'une des destinations les plus visitées d'Afrique. La place Jemaa el-Fna, les jardins de la Mamounia et les souks multicolores en font une expérience sensorielle unique.",
    image: "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=800&q=80",
      "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=800&q=80",
      "https://images.unsplash.com/photo-1539438397225-dc16a2109ed5?w=800&q=80",
    ],
    unesco: true,
    rating: 4.7,
    reviewCount: 8920,
    viewCount: 284000,
    favoriteCount: 21300,
    coordinates: { lat: 31.6295, lng: -7.9811 },
    bestSeason: "Oct - Avr",
    highlights: ["Place Jemaa el-Fna", "Jardin Majorelle", "Palais Bahia", "Médina & souks", "Koutoubia"],
    practicalInfo: {
      entryFee: "30-100 MAD selon les sites",
      hours: "Variable selon les sites",
      bestTime: "Octobre à avril",
      transport: "Calèches, petits taxis, riads",
    },
    weather: { temp: 26, condition: "Chaud & ensoleillé" },
    category: ["culture", "gastronomie", "shopping", "luxe"],
  },
  {
    id: "3",
    slug: "chefchaouen",
    name: "Chefchaouen",
    nameAr: "شفشاون",
    region: "Tanger-Tétouan-Al Hoceïma",
    tagline: "La Ville Bleue des montagnes du Rif",
    description: "Nichée dans les montagnes du Rif, Chefchaouen est célèbre pour ses ruelles et maisons peintes en nuances de bleu. Cette ville enchanteresse offre une atmosphère paisible, un artisanat local exceptionnel et des paysages montagnards à couper le souffle.",
    image: "https://images.unsplash.com/photo-1539020142294-6b8b33bf7024?w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1539020142294-6b8b33bf7024?w=800&q=80",
      "https://images.unsplash.com/photo-1562102699-f82765f90b7d?w=800&q=80",
    ],
    unesco: false,
    rating: 4.9,
    reviewCount: 3410,
    viewCount: 98200,
    favoriteCount: 15600,
    coordinates: { lat: 35.1688, lng: -5.2636 },
    bestSeason: "Avr - Juin, Sept - Oct",
    highlights: ["Médina bleue", "Place Outa el-Hammam", "Mosquée Grande", "Cascade Ras el-Maa", "Randonnées Rif"],
    practicalInfo: {
      entryFee: "Gratuit (médina)",
      hours: "Toute la journée",
      bestTime: "Printemps et automne",
      transport: "À pied, taxis",
    },
    weather: { temp: 18, condition: "Frais & agréable" },
    category: ["nature", "culture", "photographie", "randonnee"],
  },
  {
    id: "4",
    slug: "sahara",
    name: "Sahara & Merzouga",
    nameAr: "الصحراء ومرزوكة",
    region: "Drâa-Tafilalet",
    tagline: "Les dunes d'or de l'Erg Chebbi",
    description: "L'Erg Chebbi près de Merzouga offre l'expérience ultime du désert saharien. Avec ses dunes atteignant 150 mètres de hauteur, ses nuits étoilées époustouflantes et ses bivouacs berbères, c'est l'aventure des milles et une nuits.",
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80",
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    ],
    unesco: false,
    rating: 4.9,
    reviewCount: 5670,
    viewCount: 156000,
    favoriteCount: 18900,
    coordinates: { lat: 31.0801, lng: -4.0133 },
    bestSeason: "Oct - Avr",
    highlights: ["Dunes Erg Chebbi", "Bivouac sous les étoiles", "Balade à dromadaire", "Lever de soleil", "Villages Berbères"],
    practicalInfo: {
      entryFee: "Variable selon activités",
      hours: "Toute la journée",
      bestTime: "Octobre à mars",
      transport: "4x4, dromadaires",
    },
    weather: { temp: 30, condition: "Chaud & sec" },
    category: ["aventure", "nature", "camping", "desert"],
  },
  {
    id: "5",
    slug: "meknes",
    name: "Meknès",
    nameAr: "مكناس",
    region: "Fès-Meknès",
    tagline: "La Versailles marocaine",
    description: "Ancienne capitale du sultan Moulay Ismaïl, Meknès est l'une des quatre villes impériales du Maroc. Ses imposantes murailles, sa place El-Hedim et la cité impériale témoignent de sa grandeur passée. À proximité, les ruines romaines de Volubilis sont classées UNESCO.",
    image: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&q=80",
    ],
    unesco: true,
    rating: 4.6,
    reviewCount: 2180,
    viewCount: 67800,
    favoriteCount: 5430,
    coordinates: { lat: 33.8935, lng: -5.5547 },
    bestSeason: "Mars - Mai, Sept - Nov",
    highlights: ["Bab Mansour", "Place El-Hedim", "Cité impériale", "Volubilis", "Mausolée Moulay Ismaïl"],
    practicalInfo: {
      entryFee: "10-60 MAD",
      hours: "9h - 18h",
      bestTime: "Printemps",
      transport: "Petits taxis, calèches",
    },
    weather: { temp: 21, condition: "Agréable" },
    category: ["culture", "histoire", "archeologie"],
  },
  {
    id: "6",
    slug: "essaouira",
    name: "Essaouira",
    nameAr: "الصويرة",
    region: "Marrakech-Safi",
    tagline: "La Cité des Alizés sur l'Atlantique",
    description: "Essaouira est une ville côtière aux remparts blancs et bleus, baignée par les vents de l'Atlantique. Paradis des surfeurs et des amateurs de musique gnaoua, elle offre un mélange unique de culture berbère, arabe et juive dans une atmosphère détendue.",
    image: "https://images.unsplash.com/photo-1551009175-8a68da93d5f9?w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1551009175-8a68da93d5f9?w=800&q=80",
    ],
    unesco: true,
    rating: 4.7,
    reviewCount: 3890,
    viewCount: 89000,
    favoriteCount: 11200,
    coordinates: { lat: 31.5085, lng: -9.7595 },
    bestSeason: "Toute l'année",
    highlights: ["Remparts & Skala", "Médina UNESCO", "Plage d'Essaouira", "Festival Gnaoua", "Port de pêche"],
    practicalInfo: {
      entryFee: "Gratuit (médina)",
      hours: "Toute la journée",
      bestTime: "Toute l'année",
      transport: "À pied, vélos",
    },
    weather: { temp: 20, condition: "Venteux & agréable" },
    category: ["balnéaire", "culture", "surf", "musique"],
  },
];

export const virtualTours: VirtualTour[] = [
  {
    id: "1",
    destinationId: "1",
    destinationName: "Fès",
    title: "Médina de Fès el-Bali — Bab Boujloud",
    type: "360_photo",
    thumbnail: "https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80",
    viewCount: 45200,
    unesco: true,
    audioguide: true,
    description: "Explorez la porte bleue emblématique de la médina de Fès et ses ruelles millénaires.",
    hotspots: [
      { x: 45, y: 50, label: "Bab Boujloud — La Porte Bleue", type: "info" },
      { x: 60, y: 45, label: "Médersa Bou Inania", type: "link" },
      { x: 30, y: 55, label: "Audioguide : Histoire de la Porte", type: "audio" },
    ],
  },
  {
    id: "2",
    destinationId: "1",
    destinationName: "Fès",
    title: "Tanneries Chouara — Vue panoramique",
    type: "360_photo",
    thumbnail: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=600&q=80",
    viewCount: 38700,
    unesco: true,
    audioguide: true,
    description: "Surplombez les célèbres tanneries de Fès, témoins d'une tradition millénaire.",
    hotspots: [
      { x: 50, y: 40, label: "Cuves de teinture", type: "info" },
      { x: 70, y: 55, label: "Artisans au travail", type: "audio" },
    ],
  },
  {
    id: "3",
    destinationId: "2",
    destinationName: "Marrakech",
    title: "Place Jemaa el-Fna — Coucher de soleil",
    type: "360_photo",
    thumbnail: "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=600&q=80",
    viewCount: 72400,
    unesco: true,
    audioguide: true,
    description: "Vivez l'effervescence de la place la plus animée du Maroc au coucher du soleil.",
    hotspots: [
      { x: 40, y: 50, label: "Conteurs & musiciens gnaoua", type: "info" },
      { x: 60, y: 45, label: "Minaret de la Koutoubia", type: "link" },
    ],
  },
  {
    id: "4",
    destinationId: "2",
    destinationName: "Marrakech",
    title: "Jardin Majorelle — Oasis de couleurs",
    type: "360_photo",
    thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
    viewCount: 54300,
    unesco: false,
    audioguide: true,
    description: "Promenez-vous dans ce jardin iconique aux couleurs bleu cobalt et jaune.",
    hotspots: [
      { x: 35, y: 50, label: "Villa Bou Saf Saf de YSL", type: "info" },
    ],
  },
  {
    id: "5",
    destinationId: "3",
    destinationName: "Chefchaouen",
    title: "Médina bleue — Quartier Andalou",
    type: "360_photo",
    thumbnail: "https://images.unsplash.com/photo-1539020142294-6b8b33bf7024?w=600&q=80",
    viewCount: 29800,
    unesco: false,
    audioguide: false,
    description: "Perdez-vous dans les ruelles bleutées de la perle du Rif.",
    hotspots: [
      { x: 50, y: 50, label: "Ruelles bleues typiques", type: "info" },
    ],
  },
  {
    id: "6",
    destinationId: "4",
    destinationName: "Merzouga",
    title: "Erg Chebbi — Lever de soleil sur les dunes",
    type: "360_video",
    thumbnail: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80",
    viewCount: 61000,
    duration: "4:32",
    unesco: false,
    audioguide: true,
    description: "Assistez au lever de soleil depuis le sommet des plus hautes dunes du Maroc.",
    hotspots: [],
  },
];

export const products: Product[] = [
  {
    id: "1",
    artisanId: "a1",
    artisanName: "Mohammed El Fassi",
    cooperative: "Coopérative Fassi Zellige",
    region: "Fès",
    name: "Plateau décoratif zellige bleu de Fès",
    nameAr: "صحن الزليج الأزرق الفاسي",
    category: "Zellige & Poterie",
    price: 350,
    currency: "MAD",
    images: [
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&q=80",
      "https://images.unsplash.com/photo-1612540139264-5e3f34fc0cad?w=600&q=80",
    ],
    description: "Plateau artisanal en zellige traditionnel, fabriqué à la main par les maîtres artisans du quartier des potiers de Fès. Chaque pièce est unique, ornée de motifs géométriques islamiques transmis de génération en génération.",
    rating: 4.9,
    reviewCount: 47,
    stock: 12,
    deliveryMorocco: "2-4 jours (30 MAD)",
    deliveryEurope: "7-12 jours (80 MAD)",
    tags: ["zellige", "poterie", "bleu de fès", "artisanat", "décoration"],
    story: "Mohammed El Fassi perpétue l'art du zellige depuis plus de 30 ans, ayant appris ce savoir-faire de son père et grand-père dans le quartier des potiers de Fès.",
  },
  {
    id: "2",
    artisanId: "a2",
    artisanName: "Fatima Benali",
    cooperative: "Coopérative Féminine Marrakech",
    region: "Marrakech",
    name: "Caftan brodé soie — Collection Andalous",
    nameAr: "قفطان حرير مطرز",
    category: "Textile & Mode",
    price: 1800,
    currency: "MAD",
    images: [
      "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&q=80",
    ],
    description: "Caftan de soie pure brodé à la main avec des fils d'or. Inspiré des motifs andalous, il représente des centaines d'heures de travail minutieux.",
    rating: 4.8,
    reviewCount: 23,
    stock: 5,
    deliveryMorocco: "3-5 jours (50 MAD)",
    deliveryEurope: "10-15 jours (120 MAD)",
    tags: ["caftan", "soie", "broderie", "luxe", "mode"],
    story: "Fatima dirige une coopérative de 15 femmes artisanes à Marrakech, préservant les techniques de broderie ancestrales.",
  },
  {
    id: "3",
    artisanId: "a3",
    artisanName: "Karim Tazi",
    cooperative: "Artisans du Cuir — Fès",
    region: "Fès",
    name: "Sac en cuir tannage végétal — Collection Médina",
    nameAr: "حقيبة الجلد الطبيعي",
    category: "Maroquinerie",
    price: 650,
    currency: "MAD",
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80",
    ],
    description: "Sac en cuir naturel tanné de manière végétale dans les tanneries de Fès, à l'ancienne méthode. Teint avec des colorants naturels : safran, indigo, henné.",
    rating: 4.7,
    reviewCount: 61,
    stock: 20,
    deliveryMorocco: "2-4 jours (35 MAD)",
    deliveryEurope: "7-10 jours (90 MAD)",
    tags: ["cuir", "maroquinerie", "naturel", "tannage végétal", "fès"],
    story: "Karim travaille dans les tanneries Chouara depuis 15 ans, utilisant des méthodes inchangées depuis le XIVe siècle.",
  },
  {
    id: "4",
    artisanId: "a4",
    artisanName: "Amina Oualid",
    cooperative: "Coopérative Argan Tizirit",
    region: "Souss-Massa",
    name: "Huile d'argan pure — Coffret prestige",
    nameAr: "زيت الأركان الخالص",
    category: "Épices & Cosmétiques",
    price: 280,
    currency: "MAD",
    images: [
      "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=600&q=80",
    ],
    description: "Coffret de 3 huiles d'argan : cosmétique, culinaire et enrichie au henné. Produites par une coopérative féminine dans l'Anti-Atlas, certifiées bio.",
    rating: 4.9,
    reviewCount: 134,
    stock: 45,
    deliveryMorocco: "1-3 jours (20 MAD)",
    deliveryEurope: "5-8 jours (60 MAD)",
    tags: ["argan", "cosmétique", "bio", "coopérative féminine", "coffret"],
    story: "La coopérative Tizirit regroupe 40 femmes berbères qui produisent l'huile d'argan selon des méthodes ancestrales.",
  },
  {
    id: "5",
    artisanId: "a5",
    artisanName: "Hassan Boujdour",
    cooperative: "Maîtres Tisseurs de Fès",
    region: "Fès",
    name: "Tapis berbère laine naturelle — Motifs Amazigh",
    nameAr: "زربية بربرية صوف طبيعي",
    category: "Tapis & Textile",
    price: 2200,
    currency: "MAD",
    images: [
      "https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?w=600&q=80",
    ],
    description: "Tapis en laine naturelle non traitée, tissé à la main avec des motifs amazighs symboliques. Chaque symbole raconte une histoire, une protection ou un vœu.",
    rating: 4.8,
    reviewCount: 38,
    stock: 8,
    deliveryMorocco: "5-7 jours (80 MAD)",
    deliveryEurope: "14-20 jours (200 MAD)",
    tags: ["tapis", "berbère", "amazigh", "laine", "artisanat"],
    story: "Hassan est l'un des derniers maîtres tisseurs de Fès maîtrisant les motifs symboliques amazighs traditionnels.",
  },
  {
    id: "6",
    artisanId: "a6",
    artisanName: "Youssef El Alami",
    cooperative: "Artisans Métal de Marrakech",
    region: "Marrakech",
    name: "Lampe en cuivre ciselé — Style Marrakchi",
    nameAr: "مصباح نحاسي منقوش",
    category: "Décoration & Métal",
    price: 480,
    currency: "MAD",
    images: [
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
    ],
    description: "Lanterne artisanale en cuivre martelé et ciselé à la main. Projette des ombres géométriques étoilées inspirées des arabesques islamiques.",
    rating: 4.6,
    reviewCount: 72,
    stock: 30,
    deliveryMorocco: "2-4 jours (40 MAD)",
    deliveryEurope: "8-12 jours (100 MAD)",
    tags: ["cuivre", "lanterne", "artisanat", "décoration", "arabesque"],
    story: "Youssef travaille le métal depuis l'âge de 12 ans dans les souks de Marrakech, où son atelier est une attraction en lui-même.",
  },
];

export const itineraries: Itinerary[] = [
  {
    id: "1",
    title: "Les Villes Impériales — Voyage Historique",
    days: 7,
    budget: "moyen",
    interests: ["culture", "histoire", "gastronomie"],
    destinations: ["Fès", "Meknès", "Volubilis", "Rabat"],
    description: "Un voyage de 7 jours à travers les quatre villes impériales du Maroc, entre médinas médiévales, monuments grandioses et gastronomie raffinée.",
    highlights: ["Médina de Fès UNESCO", "Ruines romaines de Volubilis", "Palais royal de Meknès", "Tour Hassan de Rabat"],
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80",
    rating: 4.8,
  },
  {
    id: "2",
    title: "Sud Marocain — Désert & Oasis",
    days: 10,
    budget: "premium",
    interests: ["aventure", "nature", "desert", "culture berbère"],
    destinations: ["Ouarzazate", "Aït Ben Haddou", "Zagora", "Merzouga", "Drâa"],
    description: "10 jours à travers les paysages époustouflants du sud marocain : kasbahs en pisé, vallée des roses, gorges du Dadès et grandes dunes de l'Erg Chebbi.",
    highlights: ["Kasbah Aït Ben Haddou UNESCO", "Dunes de l'Erg Chebbi", "Gorges du Todgha", "Bivouac sous les étoiles"],
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80",
    rating: 4.9,
  },
  {
    id: "3",
    title: "Nord Atlantique — Côtes & Médinas",
    days: 5,
    budget: "economique",
    interests: ["balnéaire", "culture", "gastronomie"],
    destinations: ["Rabat", "Sale", "Asilah", "Larache", "Essaouira"],
    description: "5 jours le long de la côte atlantique, entre médinas blanches et bleues, plages de surf et marchés animés.",
    highlights: ["Kasbah des Oudaïas", "Médina d'Asilah", "Plages d'Essaouira", "Festival Gnaoua"],
    generatedByAI: false,
    image: "https://images.unsplash.com/photo-1551009175-8a68da93d5f9?w=600&q=80",
    rating: 4.6,
  },
  {
    id: "4",
    title: "Semaine Gastronomique à Marrakech",
    days: 6,
    budget: "luxe",
    interests: ["gastronomie", "culture", "luxe", "shopping"],
    destinations: ["Marrakech", "Ourika", "Atlas"],
    description: "Une immersion culinaire dans la capitale des saveurs marocaines : cours de cuisine, dégustation chez des chefs étoilés, marché aux épices et dîner dans un riad de luxe.",
    highlights: ["Cours de cuisine tajine", "Dîner rooftop avec vue Atlas", "Marché Rahba Kedima", "Spa hammam traditionnel"],
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=600&q=80",
    rating: 4.9,
  },
];

export const accommodations: Accommodation[] = [
  {
    id: "1",
    destinationId: "1",
    name: "Riad Fès — Palais Médiéval",
    type: "riad",
    rating: 4.9,
    reviewCount: 312,
    pricePerNight: 1200,
    currency: "MAD",
    image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&q=80",
    features: ["Piscine", "Spa", "Restaurant gastronomique", "Wi-Fi", "Terrasse vue médina"],
    location: "Médina de Fès, à 5 min de Bab Boujloud",
  },
  {
    id: "2",
    destinationId: "2",
    name: "La Mamounia",
    type: "hotel",
    rating: 4.9,
    reviewCount: 2140,
    pricePerNight: 5500,
    currency: "MAD",
    image: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=600&q=80",
    features: ["7 restaurants", "3 piscines", "Spa 5000m²", "Jardins historiques", "Casino"],
    location: "Avenue Bab Jdid, Marrakech",
  },
  {
    id: "3",
    destinationId: "4",
    name: "Bivouac Sahara Luxury Camp",
    type: "guesthouse",
    rating: 4.8,
    reviewCount: 456,
    pricePerNight: 850,
    currency: "MAD",
    image: "https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=600&q=80",
    features: ["Tentes luxueuses", "Piscine naturelle", "Balade dromadaires", "Dîner sous les étoiles", "Musique berbère"],
    location: "Erg Chebbi, Merzouga",
  },
];

export const podcasts: Podcast[] = [
  {
    id: "1",
    title: "Fès — Capitale de la connaissance islamique",
    series: "Villes Impériales",
    duration: "42 min",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=400&q=80",
    description: "Plongez dans l'histoire millénaire de Fès, de la fondation par Idriss II à la médina UNESCO d'aujourd'hui.",
    episodes: 8,
  },
  {
    id: "2",
    title: "Marrakech — Mille ans de secrets",
    series: "Villes Impériales",
    duration: "38 min",
    image: "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=400&q=80",
    description: "La Ville Rouge à travers les siècles, entre dynasties berbères et rayonnement international.",
    episodes: 10,
  },
  {
    id: "3",
    title: "L'Art du Zellige — Un savoir-faire ancestral",
    series: "Artisanat Marocain",
    duration: "28 min",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=400&q=80",
    description: "Des maîtres artisans nous expliquent les secrets de fabrication du zellige, art géométrique millénaire.",
    episodes: 5,
  },
  {
    id: "4",
    title: "La Route des Épices — Gastronomie Marocaine",
    series: "Gastronomie",
    duration: "35 min",
    image: "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=400&q=80",
    description: "Partez à la découverte des saveurs du Maroc, du ras el-hanout au preserved lemon.",
    episodes: 12,
  },
];

export const testimonials = [
  {
    id: "1",
    name: "Sophie Müller",
    country: "Allemagne",
    flag: "🇩🇪",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
    rating: 5,
    text: "TANGOUIRA a transformé mon voyage au Maroc en une expérience inoubliable. La visite virtuelle de Fès m'a tellement inspirée que j'ai réservé mon vol le soir même ! L'itinéraire IA était parfaitement adapté à mes envies.",
    tour: "Villes Impériales — 7 jours",
  },
  {
    id: "2",
    name: "Carlos Rodríguez",
    country: "Espagne",
    flag: "🇪🇸",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
    rating: 5,
    text: "La marketplace est exceptionnelle ! J'ai acheté un tapis berbère authentique directement auprès de l'artisan. Le produit était encore plus beau en vrai. Livraison rapide et emballage soigné.",
    tour: "Achat marketplace — Tapis amazigh",
  },
  {
    id: "3",
    name: "Amélie Fontaine",
    country: "France",
    flag: "🇫🇷",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
    rating: 5,
    text: "Le chatbot IA m'a aidée à planifier un itinéraire sur mesure pour ma famille avec deux enfants. Il a compris toutes nos contraintes et nous a proposé des activités adaptées. Un outil vraiment intelligent !",
    tour: "Famille Marrakech-Atlas — 8 jours",
  },
  {
    id: "4",
    name: "James Thompson",
    country: "Royaume-Uni",
    flag: "🇬🇧",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",
    rating: 5,
    text: "The 360° virtual tour of the Sahara dunes was breathtaking — like being there without leaving my sofa! Booked the real experience immediately after. Best tourism platform I've ever used.",
    tour: "Désert Sahara — 5 jours",
  },
];

export const partners = [
  { name: "ONMT", logo: "🏛️", description: "Office National Marocain du Tourisme" },
  { name: "Royal Air Maroc", logo: "✈️", description: "Compagnie aérienne nationale" },
  { name: "Accor Hotels", logo: "🏨", description: "Groupe hôtelier international" },
  { name: "UNESCO", logo: "🌍", description: "Patrimoine mondial" },
  { name: "TripAdvisor", logo: "🦉", description: "Plateforme d'avis voyageurs" },
];

export const fanExperience2030 = {
  hostCities: [
    { name: "Casablanca", stadium: "Grand Stade Hassan II", capacity: 115000, image: "https://images.unsplash.com/photo-1569087169062-7ebb06af07c9?w=600&q=80" },
    { name: "Marrakech", stadium: "Stade de Marrakech", capacity: 45240, image: "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=600&q=80" },
    { name: "Rabat", stadium: "Complexe Sportif Prince Moulay Abdellah", capacity: 52000, image: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=600&q=80" },
    { name: "Fès", stadium: "Grand Stade de Fès", capacity: 45480, image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80" },
    { name: "Agadir", stadium: "Grand Stade d'Agadir", capacity: 45480, image: "https://images.unsplash.com/photo-1551009175-8a68da93d5f9?w=600&q=80" },
    { name: "Tanger", stadium: "Grand Stade de Tanger", capacity: 45480, image: "https://images.unsplash.com/photo-1539020142294-6b8b33bf7024?w=600&q=80" },
  ],
  packs: [
    { name: "Pack Supporter Essentiel", price: 2500, duration: "3 jours", includes: ["Billet match", "Hébergement 3*", "Transport", "Visite city tour"], image: "🎫" },
    { name: "Pack Culture & Football", price: 4500, duration: "5 jours", includes: ["2 billets match", "Riad 4*", "Visite guidée médina", "Dîner gastronomique", "Hammam"], image: "🏟️" },
    { name: "Pack VIP Légende", price: 12000, duration: "7 jours", includes: ["Loge VIP", "Hôtel 5* luxe", "Helicopter", "Chef privé", "Guide personnel"], image: "👑" },
  ],
};
