import { destinations } from "@/lib/data";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explorer par Catégorie — TANGOUIRA",
  description: "Explorez le Maroc par thématique : culture, aventure, gastronomie, balnéaire, nature, spiritualité. Trouvez votre voyage idéal.",
};

const categories = [
  {
    id: "culture",
    label: "Culture & Patrimoine",
    icon: "🏛️",
    description: "Médinas millénaires, sites UNESCO, musées et architecture andalouse",
    color: "#1C0505",
    bg: "from-rose-900 to-red-800",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80",
    count: destinations.filter((d) => d.category.includes("Culture")).length,
  },
  {
    id: "aventure",
    label: "Aventure & Randonnée",
    icon: "🏔️",
    description: "Trekking dans l'Atlas, bivouac dans le Sahara, sports extrêmes",
    color: "#1A6B5A",
    bg: "from-teal-900 to-green-800",
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80",
    count: destinations.filter((d) => d.category.includes("Aventure")).length,
  },
  {
    id: "balneaire",
    label: "Balnéaire & Plages",
    icon: "🏖️",
    description: "Côte atlantique, plages de l'Atlantique, surf et kitesurf",
    color: "#4A90A4",
    bg: "from-sky-800 to-cyan-700",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80",
    count: destinations.filter((d) => d.category.includes("Balnéaire")).length + 2,
  },
  {
    id: "gastronomie",
    label: "Gastronomie",
    icon: "🍽️",
    description: "Tajine, couscous, pastilla — les saveurs authentiques du Maroc",
    color: "#C2703E",
    bg: "from-orange-900 to-amber-700",
    image: "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=800&q=80",
    count: destinations.filter((d) => d.category.includes("Gastronomie")).length + 1,
  },
  {
    id: "nature",
    label: "Nature & Écotourisme",
    icon: "🌿",
    description: "Parcs nationaux, oasis, réserves naturelles et faune sauvage",
    color: "#2D6A4F",
    bg: "from-green-900 to-emerald-700",
    image: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&q=80",
    count: destinations.filter((d) => d.category.includes("Nature")).length + 2,
  },
  {
    id: "spiritualite",
    label: "Spiritualité & Bien-être",
    icon: "🕌",
    description: "Zaouïas, hammams royaux, retraites spirituelles et méditation",
    color: "#5B4FCF",
    bg: "from-indigo-900 to-violet-800",
    image: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80",
    count: 3,
  },
  {
    id: "artisanat",
    label: "Artisanat & Création",
    icon: "🏺",
    description: "Ateliers de zellige, maroquinerie, tissage berbère et poterie de Safi",
    color: "#D4A644",
    bg: "from-yellow-800 to-amber-700",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80",
    count: 4,
  },
  {
    id: "luxe",
    label: "Luxe & Prestige",
    icon: "👑",
    description: "Riads d'exception, hôtels 5 étoiles, expériences privées VIP",
    color: "#8B6914",
    bg: "from-yellow-900 to-yellow-700",
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80",
    count: 5,
  },
];

export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div
        className="py-16 zellige-bg"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <MapPin size={16} className="text-ochre" />
            <span className="text-ochre text-sm font-semibold uppercase tracking-widest">
              Explorer par thématique
            </span>
          </div>
          <h1
            className="text-5xl lg:text-6xl font-black text-white mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Toutes les Catégories
          </h1>
          <p className="text-white/70 text-xl max-w-2xl mx-auto">
            Que vous cherchiez l'aventure, la culture, la plage ou la gastronomie —
            le Maroc a tout pour vous.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured categories - large cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {categories.slice(0, 2).map((cat) => (
            <Link key={cat.id} href={`/explorer/destinations?cat=${cat.id}`}>
              <div className="card-hover group relative h-64 rounded-3xl overflow-hidden cursor-pointer">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute top-4 left-4">
                  <span className="text-3xl">{cat.icon}</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h2
                    className="text-2xl font-bold text-white mb-1"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {cat.label}
                  </h2>
                  <p className="text-white/70 text-sm mb-3">{cat.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60 text-xs">{cat.count}+ destinations</span>
                    <span className="flex items-center gap-1 text-white text-sm font-semibold group-hover:gap-2 transition-all">
                      Explorer <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Rest - smaller cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.slice(2).map((cat) => (
            <Link key={cat.id} href={`/explorer/destinations?cat=${cat.id}`}>
              <div className="card-hover group relative h-48 rounded-2xl overflow-hidden cursor-pointer">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="text-2xl">{cat.icon}</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white font-bold mb-0.5">{cat.label}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60 text-xs">{cat.count}+ destinations</span>
                    <ArrowRight size={14} className="text-white/60 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-moroccan-600 mb-4">Vous ne savez pas par où commencer ?</p>
          <Link href="/itineraires/creer" className="btn-primary text-base px-8 py-3.5">
            ✨ Laisser l'IA choisir pour moi
          </Link>
        </div>
      </div>
    </div>
  );
}
