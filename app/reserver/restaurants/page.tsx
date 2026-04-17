import Link from "next/link";
import { Utensils, Star, MapPin, Clock, Search } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Restaurants au Maroc — TANGOUIRA",
  description: "Réservez les meilleurs restaurants du Maroc : gastronomie marocaine, riads, restaurants de plage et tables étoilées.",
};

const restaurants = [
  {
    id: "1",
    name: "Dar Roumana",
    category: "Gastronomie marocaine",
    city: "Fès",
    cuisine: ["Marocain", "Fusion"],
    priceRange: "€€€",
    rating: 4.9,
    reviews: 1240,
    image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&q=80",
    openHours: "12h–23h",
    speciality: "Pastilla au pigeon, Couscous royal",
    reservable: true,
  },
  {
    id: "2",
    name: "La Maison Arabe",
    category: "Riad-restaurant",
    city: "Marrakech",
    cuisine: ["Marocain traditionnel"],
    priceRange: "€€€€",
    rating: 4.8,
    reviews: 2180,
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80",
    openHours: "19h–22h30",
    speciality: "Tajine d'agneau aux pruneaux",
    reservable: true,
  },
  {
    id: "3",
    name: "Le Tanjia",
    category: "Cuisine traditionnelle",
    city: "Marrakech",
    cuisine: ["Marocain", "Berbère"],
    priceRange: "€€",
    rating: 4.7,
    reviews: 890,
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80",
    openHours: "11h–23h",
    speciality: "Tanjia marrakchie, Harira",
    reservable: true,
  },
  {
    id: "4",
    name: "Restaurant Nautilus",
    category: "Fruits de mer",
    city: "Essaouira",
    cuisine: ["Poissons", "Méditerranéen"],
    priceRange: "€€",
    rating: 4.8,
    reviews: 654,
    image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600&q=80",
    openHours: "12h–22h",
    speciality: "Poissons frais grillés, Crevettes sautées",
    reservable: false,
  },
  {
    id: "5",
    name: "Café Clock",
    category: "Café culturel",
    city: "Fès",
    cuisine: ["International", "Marocain"],
    priceRange: "€",
    rating: 4.6,
    reviews: 1560,
    image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600&q=80",
    openHours: "9h–23h",
    speciality: "Camel burger, Msemen au miel",
    reservable: false,
  },
  {
    id: "6",
    name: "Al Fassia",
    category: "Gastronomie féminine",
    city: "Marrakech",
    cuisine: ["Marocain authentique"],
    priceRange: "€€€",
    rating: 4.9,
    reviews: 3200,
    image: "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=600&q=80",
    openHours: "12h–15h · 19h–23h",
    speciality: "Bastilla aux pigeons, Méchoui",
    reservable: true,
  },
];

const cuisines = ["Tout", "Marocain", "Poissons", "Fusion", "Végétarien", "International"];
const cities = ["Toutes les villes", "Fès", "Marrakech", "Essaouira", "Chefchaouen", "Agadir"];

export default function RestaurantsPage() {
  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div
        className="py-14"
        style={{ background: "linear-gradient(135deg, #C2703E 0%, #B01A14 100%)" }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Utensils size={18} className="text-white/80" />
            <span className="text-white/80 text-sm font-semibold uppercase tracking-widest">Gastronomie</span>
          </div>
          <h1
            className="text-4xl lg:text-5xl font-black text-white mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Restaurants & Tables
          </h1>
          <p className="text-white/70 text-lg mb-8">
            Tajine, couscous, pastilla — réservez les meilleures tables du Maroc.
          </p>

          {/* Search bar */}
          <div className="max-w-xl mx-auto flex items-center gap-2 px-4 py-3 bg-white rounded-xl">
            <Search size={16} className="text-moroccan-400 flex-shrink-0" />
            <input
              type="search"
              placeholder="Restaurant, cuisine, ville..."
              className="flex-1 text-moroccan-800 outline-none text-sm"
            />
            <button className="btn-primary px-4 py-1.5 text-xs">Chercher</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <div className="flex gap-2 flex-wrap">
            {cuisines.map((c) => (
              <button
                key={c}
                className="px-4 py-2 rounded-full text-sm border border-moroccan-200 text-moroccan-600 hover:border-terracotta/40 hover:text-terracotta transition-all"
              >
                {c}
              </button>
            ))}
          </div>
          <div className="ml-auto">
            <select className="px-4 py-2 rounded-xl border border-moroccan-200 text-moroccan-600 text-sm bg-white outline-none">
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Restaurants grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((resto) => (
            <div
              key={resto.id}
              className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200"
              style={{ boxShadow: "0 4px 20px rgba(26, 20, 16, 0.08)" }}
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={resto.image}
                  alt={resto.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 text-moroccan-800 text-xs font-semibold rounded-full">
                  {resto.category}
                </span>
                <div className="absolute top-3 right-3 px-2.5 py-1 bg-black/50 backdrop-blur-sm rounded-full text-white text-xs font-bold">
                  {resto.priceRange}
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-bold text-moroccan-800 mb-1">{resto.name}</h3>

                <div className="flex items-center gap-3 text-moroccan-600 text-xs mb-3">
                  <span className="flex items-center gap-1">
                    <Star size={11} className="text-ochre fill-current" />
                    {resto.rating} ({resto.reviews})
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={11} />
                    {resto.city}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} />
                    {resto.openHours}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {resto.cuisine.map((c) => (
                    <span key={c} className="px-2 py-0.5 bg-terracotta/10 text-terracotta text-[10px] font-medium rounded-full">
                      {c}
                    </span>
                  ))}
                </div>

                <p className="text-moroccan-600 text-xs mb-4 italic">
                  ✨ {resto.speciality}
                </p>

                <div className="flex items-center justify-between">
                  <Link href={`/explorer/destinations/${resto.city.toLowerCase()}`} className="text-primary text-xs font-medium hover:underline">
                    Voir le quartier
                  </Link>
                  <button
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                      resto.reservable
                        ? "btn-primary"
                        : "bg-moroccan-100 text-moroccan-600 cursor-default"
                    }`}
                  >
                    {resto.reservable ? "Réserver" : "Sans réservation"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
