import Link from "next/link";
import { Activity, Star, Clock, Users, MapPin, Search } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Activités & Excursions au Maroc",
  description: "Réservez vos activités et excursions au Maroc : treks, cours de cuisine, circuits désert, surf, ateliers artisanaux.",
};

const activities = [
  {
    id: "1",
    name: "Randonnée dans le Parc National du Toubkal",
    category: "Aventure",
    destination: "Marrakech",
    price: 450,
    duration: "2 jours",
    maxPeople: 12,
    rating: 4.9,
    reviews: 234,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
    highlights: ["Guide certifié", "Équipement fourni", "Nuit en refuge"],
  },
  {
    id: "2",
    name: "Cours de cuisine marocaine — Tajine & Couscous",
    category: "Gastronomie",
    destination: "Fès",
    price: 280,
    duration: "3h",
    maxPeople: 8,
    rating: 4.8,
    reviews: 456,
    image: "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=600&q=80",
    highlights: ["Chef professionnel", "Produits locaux", "Repas inclus"],
  },
  {
    id: "3",
    name: "Excursion 3 jours Désert Merzouga",
    category: "Désert",
    destination: "Merzouga",
    price: 1200,
    duration: "3 jours",
    maxPeople: 10,
    rating: 4.9,
    reviews: 892,
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80",
    highlights: ["4x4 privé", "Bivouac luxe", "Dromadaire inclus"],
  },
  {
    id: "4",
    name: "Atelier zellige — Artisanat traditionnel",
    category: "Artisanat",
    destination: "Fès",
    price: 180,
    duration: "4h",
    maxPeople: 6,
    rating: 4.7,
    reviews: 123,
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&q=80",
    highlights: ["Maître artisan", "Pièce à ramener", "Thé offert"],
  },
  {
    id: "5",
    name: "Cours de surf — Côte Atlantique",
    category: "Sport",
    destination: "Essaouira",
    price: 350,
    duration: "Full day",
    maxPeople: 6,
    rating: 4.8,
    reviews: 345,
    image: "https://images.unsplash.com/photo-1551009175-8a68da93d5f9?w=600&q=80",
    highlights: ["Moniteur certifié", "Matériel fourni", "Déjeuner inclus"],
  },
  {
    id: "6",
    name: "Nuit berbère dans l'Atlas",
    category: "Culture",
    destination: "Marrakech",
    price: 650,
    duration: "2 jours",
    maxPeople: 15,
    rating: 4.9,
    reviews: 567,
    image: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=600&q=80",
    highlights: ["Village authentique", "Musique traditionnelle", "Dîner sous les étoiles"],
  },
];

const cats = ["Tout", "Aventure", "Gastronomie", "Désert", "Artisanat", "Sport", "Culture", "Bien-être"];

export default function ActivitesPage() {
  return (
    <div className="min-h-screen bg-cream pt-16">
      <div
        className="py-12"
        style={{ background: "linear-gradient(135deg, #1A6B5A, #2C3E6B)" }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-black text-white mb-3" style={{ fontFamily: "var(--font-display)" }}>
            <Activity size={32} className="inline mr-3 text-ochre" />
            Activités & Excursions
          </h1>
          <p className="text-white/70 text-lg mb-8">
            Des expériences inoubliables avec des guides certifiés — aventure, culture, gastronomie et bien-être.
          </p>
          <div className="max-w-lg mx-auto flex items-center gap-2 px-4 py-3 bg-white rounded-xl">
            <Search size={16} className="text-moroccan-400" />
            <input type="search" placeholder="Rechercher une activité..." className="flex-1 text-moroccan-800 outline-none text-sm" />
            <button className="btn-primary px-4 py-1.5 text-xs">Chercher</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex gap-2 mb-6 flex-wrap">
          {cats.map((c) => (
            <button key={c} className="px-4 py-2 rounded-full text-sm border border-moroccan-200 text-moroccan-600 hover:border-teal/40 hover:text-teal transition-all">
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((act) => (
            <div
              key={act.id}
              className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200"
              style={{ boxShadow: "0 4px 20px rgba(26, 20, 16, 0.08)" }}
            >
              <div className="relative h-48 overflow-hidden">
                <img src={act.image} alt={act.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 text-moroccan-800 text-xs font-semibold rounded-full">
                  {act.category}
                </span>
                <div className="absolute bottom-3 right-3 flex items-center gap-1 text-white text-xs font-medium">
                  <Clock size={11} />
                  {act.duration}
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-bold text-moroccan-800 text-sm mb-2 line-clamp-2">{act.name}</h3>

                <div className="flex items-center gap-3 text-moroccan-600 text-xs mb-3">
                  <span className="flex items-center gap-1">
                    <Star size={11} className="text-ochre fill-current" />
                    {act.rating} ({act.reviews})
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={11} />
                    {act.destination}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={11} />
                    Max {act.maxPeople}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {act.highlights.map((h) => (
                    <span key={h} className="px-2 py-0.5 bg-teal/10 text-teal text-[10px] font-medium rounded-full">
                      ✓ {h}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xl font-black text-moroccan-black">{act.price}</span>
                    <span className="text-moroccan-600 text-sm ml-1">MAD / pers.</span>
                  </div>
                  <button className="btn-primary text-xs px-4 py-2">
                    Réserver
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
