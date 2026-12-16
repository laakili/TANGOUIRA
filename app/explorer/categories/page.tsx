import { getDestinations } from "@/lib/server/repo";
import { matchesCategory } from "@/lib/explore";
import Link from "next/link";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title:       "Explorer par Catégorie — TANGOUIRA",
  description: "Explorez le Maroc par thématique : culture, aventure, gastronomie, balnéaire, nature, spiritualité. Trouvez votre voyage idéal.",
};

const GOLD = "#C9A227";
const WINE = "#1C0505";

const CATEGORIES = [
  {
    id:          "culture",
    label:       "Culture & Patrimoine",
    emoji:       "🏛",
    description: "Médinas millénaires, sites UNESCO, musées et architecture andalouse",
    image:       "/images/maroc/fes-bou-inania.jpg",
    filter:      "Culture",
  },
  {
    id:          "aventure",
    label:       "Aventure & Randonnée",
    emoji:       "🏔",
    description: "Trekking dans l'Atlas, bivouac dans le Sahara, sports extrêmes",
    image:       "/images/maroc/erg-chebbi.jpg",
    filter:      "Aventure",
  },
  {
    id:          "balneaire",
    label:       "Balnéaire & Plages",
    emoji:       "🏖",
    description: "Côte atlantique, plages de l'Atlantique, surf et kitesurf",
    image:       "/images/maroc/taghazout.jpg",
    filter:      "Balnéaire",
  },
  {
    id:          "gastronomie",
    label:       "Gastronomie",
    emoji:       "🍽",
    description: "Tajine, couscous, pastilla — les saveurs authentiques du Maroc",
    image:       "/images/maroc/tajine.jpg",
    filter:      "Gastronomie",
  },
  {
    id:          "nature",
    label:       "Nature & Écotourisme",
    emoji:       "🌿",
    description: "Parcs nationaux, oasis, réserves naturelles et faune sauvage",
    image:       "/images/maroc/ourika.jpg",
    filter:      "Nature",
  },
  {
    id:          "spiritualite",
    label:       "Spiritualité & Bien-être",
    emoji:       "🕌",
    description: "Zaouïas, hammams royaux, retraites spirituelles et méditation",
    image:       "/images/maroc/koutoubia.jpg",
    filter:      "Spiritualité",
  },
  {
    id:          "artisanat",
    label:       "Artisanat & Création",
    emoji:       "🏺",
    description: "Ateliers de zellige, maroquinerie, tissage berbère et poterie de Safi",
    image:       "/images/maroc/poteries.jpg",
    filter:      "Artisanat",
  },
  {
    id:          "luxe",
    label:       "Luxe & Prestige",
    emoji:       "👑",
    description: "Riads d'exception, hôtels 5 étoiles, expériences privées VIP",
    image:       "/images/maroc/ourika-piscine.jpg",
    filter:      "Luxe",
  },
];

function getCategoryCount(filter: string) {
  return getDestinations().filter(d => matchesCategory(d.category, filter)).length;
}

export default function CategoriesPage() {
  const destinations = getDestinations();
  return (
    <div className="min-h-screen pt-16" style={{ background: "#F7F2EB" }}>

      {/* ── Hero ── */}
      <div className="relative py-16" style={{ background: `linear-gradient(180deg,${WINE} 0%,#2A0808 100%)` }}>

        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <div className="flex items-center gap-2 text-white/40 text-xs">
            <Link href="/" className="hover:text-white/70 transition-colors cursor-pointer">Accueil</Link>
            <span>/</span>
            <Link href="/explorer/destinations" className="hover:text-white/70 transition-colors cursor-pointer">Explorer</Link>
            <span>/</span>
            <span style={{ color: GOLD }}>Catégories</span>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8" style={{ background: GOLD }} />
            <MapPin size={14} style={{ color: GOLD }} />
            <span className="text-[11px] font-bold uppercase tracking-[.28em]" style={{ color: GOLD }}>
              Explorer par thématique
            </span>
            <div className="h-px w-8" style={{ background: GOLD }} />
          </div>
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-4" style={{ fontFamily: "var(--font-display)" }}>
            Toutes les Catégories
          </h1>
          <p className="text-white/60 text-lg max-w-2xl mx-auto mb-8">
            Que vous cherchiez l&apos;aventure, la culture, la plage ou la gastronomie —
            le Maroc a tout pour vous.
          </p>

          {/* Stats pills */}
          <div className="flex items-center justify-center gap-3 flex-wrap">
            {[
              { v: destinations.length,                                     l: "destinations" },
              { v: destinations.filter(d => d.unesco).length,              l: "sites UNESCO" },
              { v: CATEGORIES.length,                                       l: "catégories" },
            ].map(({ v, l }) => (
              <span key={l} className="px-4 py-1.5 rounded-full text-sm font-semibold" style={{ background: "rgba(201,162,39,.12)", color: GOLD, border: `1px solid rgba(201,162,39,.25)` }}>
                {v}+ {l}
              </span>
            ))}
          </div>
        </div>

        <div className="h-6 rounded-t-[40px] mt-12" style={{ background: "#F7F2EB" }} />
      </div>

      {/* ── Categories grid ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">

        {/* Featured — top 2 large */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          {CATEGORIES.slice(0, 2).map(cat => {
            const count = getCategoryCount(cat.filter);
            return (
              <Link key={cat.id} href={`/explorer/destinations?cat=${encodeURIComponent(cat.filter)}`}
                className="group relative h-72 rounded-3xl overflow-hidden block cursor-pointer"
                style={{ boxShadow: "0 4px 24px rgba(25,18,8,.12)" }}>
                <img src={cat.image} alt={cat.label}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />

                {/* Emoji badge */}
                <div className="absolute top-4 left-4 w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ background: "rgba(201,162,39,.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(201,162,39,.3)" }}>
                  {cat.emoji}
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h2 className="text-2xl font-black text-white mb-1.5" style={{ fontFamily: "var(--font-display)" }}>{cat.label}</h2>
                  <p className="text-white/60 text-sm mb-4 line-clamp-1">{cat.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-xs">{count}+ destinations</span>
                    <span className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-white transition-all group-hover:gap-2.5"
                      style={{ background: "rgba(201,162,39,.2)", border: "1px solid rgba(201,162,39,.4)" }}>
                      Explorer <ArrowRight size={14} />
                    </span>
                  </div>
                </div>

                {/* Hover gold bar */}
                <div className="absolute bottom-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"
                  style={{ background: `linear-gradient(90deg,${WINE},${GOLD})` }} />
              </Link>
            );
          })}
        </div>

        {/* Rest — smaller grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {CATEGORIES.slice(2).map(cat => {
            const count = getCategoryCount(cat.filter);
            return (
              <Link key={cat.id} href={`/explorer/destinations?cat=${encodeURIComponent(cat.filter)}`}
                className="group relative h-52 rounded-2xl overflow-hidden block cursor-pointer"
                style={{ boxShadow: "0 4px 16px rgba(25,18,8,.1)" }}>
                <img src={cat.image} alt={cat.label}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-600 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Emoji */}
                <div className="absolute top-3 left-3 w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ background: "rgba(0,0,0,.4)", backdropFilter: "blur(6px)" }}>
                  {cat.emoji}
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white font-bold text-base mb-0.5">{cat.label}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-xs">{count}+ destinations</span>
                    <ArrowRight size={14} className="text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </div>

                {/* Gold bar on hover */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"
                  style={{ background: GOLD }} />
              </Link>
            );
          })}
        </div>

        {/* ── Bottom CTA ── */}
        <div className="rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(135deg,${WINE} 0%,#2A0808 100%)` }}>

          {/* Ornamental */}
          <div className="absolute top-0 inset-x-0 h-px" style={{ background: `linear-gradient(90deg,transparent,${GOLD}60,${GOLD},${GOLD}60,transparent)` }} />
          <div className="absolute bottom-0 inset-x-0 h-px" style={{ background: `linear-gradient(90deg,transparent,${GOLD}30,${GOLD}60,${GOLD}30,transparent)` }} />

          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8" style={{ background: GOLD }} />
            <Sparkles size={14} style={{ color: GOLD }} />
            <div className="h-px w-8" style={{ background: GOLD }} />
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-white mb-3" style={{ fontFamily: "var(--font-display)" }}>
            Vous ne savez pas par où commencer ?
          </h2>
          <p className="text-white/55 text-lg mb-8 max-w-lg mx-auto">
            Notre IA analyse vos préférences et compose un itinéraire sur mesure en quelques secondes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/itineraires/creer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold transition-all hover:scale-105 cursor-pointer"
              style={{ background: `linear-gradient(135deg,${GOLD},#A07A18)`, color: WINE, boxShadow: `0 4px 20px rgba(201,162,39,.35)` }}>
              <Sparkles size={15} /> Laisser l&apos;IA choisir pour moi
            </Link>
            <Link href="/explorer/destinations"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold transition-all cursor-pointer"
              style={{ background: "rgba(255,255,255,.06)", color: "rgba(245,230,200,.8)", border: "1px solid rgba(201,162,39,.3)" }}>
              Voir toutes les destinations <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
