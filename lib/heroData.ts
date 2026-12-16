export interface HeroSlide {
  id:          string;
  city:        string;
  label:       string;
  region:      string;
  tagline:     string;
  image:       string;
  panoramaUrl?: string;
  active:      boolean;
  order:       number;
}

export const defaultHeroSlides: HeroSlide[] = [
  {
    id: "h1",
    city: "Fès",
    label: "Capitale Spirituelle",
    region: "Fès-Meknès",
    tagline: "Labyrinthe millénaire, médinas vivantes",
    image: "/images/maroc/fes-porte-bleue.jpg",
    active: true,
    order: 1,
  },
  {
    id: "h2",
    city: "Marrakech",
    label: "La Ville Rouge",
    region: "Marrakech-Safi",
    tagline: "Jemaa el-Fna, souks et palais secrets",
    image: "/images/maroc/marrakech-nuit.jpg",
    active: true,
    order: 2,
  },
  {
    id: "h3",
    city: "Chefchaouen",
    label: "La Cité Bleue",
    region: "Tanger-Tétouan",
    tagline: "Ruelles bleues suspendues dans le Rif",
    image: "/images/maroc/chefchaouen.jpg",
    active: true,
    order: 3,
  },
  {
    id: "h4",
    city: "Sahara",
    label: "Erg Chebbi · Merzouga",
    region: "Drâa-Tafilalet",
    tagline: "Dunes d'or à perte de vue",
    image: "/images/maroc/erg-chebbi.jpg",
    active: true,
    order: 4,
  },
  {
    id: "h5",
    city: "Essaouira",
    label: "La Cité des Alizés",
    region: "Marrakech-Safi",
    tagline: "Remparts océaniques, médina blanche et bleue",
    image: "/images/maroc/essaouira.jpg",
    active: true,
    order: 5,
  },
  {
    id: "h6",
    city: "Casablanca",
    label: "La Métropole",
    region: "Casablanca-Settat",
    tagline: "Mosquée Hassan II, art déco et modernité",
    image: "/images/maroc/casablanca-mosquee.jpg",
    active: true,
    order: 6,
  },
  {
    id: "h7",
    city: "Aït Benhaddou",
    label: "Kasbah Millénaire",
    region: "Souss-Massa",
    tagline: "Forteresse de terre cuite, patrimoine UNESCO",
    image: "/images/maroc/ait-ben-haddou.jpg",
    active: true,
    order: 7,
  },
  {
    id: "h8",
    city: "Rabat",
    label: "La Capitale Royale",
    region: "Rabat-Salé",
    tagline: "Tour Hassan, Kasbah des Oudayas et Corniche",
    image: "/images/maroc/rabat-oudayas.jpg",
    active: true,
    order: 8,
  },
];
