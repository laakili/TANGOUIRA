"use client";
import { useState } from "react";
import type { Itinerary } from "@/lib/types";
import Link from "next/link";
import { Sparkles, Clock, DollarSign, MapPin, Star, ArrowRight } from "lucide-react";

const filters = ["Tous", "IA", "Culture", "Aventure", "Famille"];

const budgetIcons: Record<string, string> = {
  economique: "💰",
  moyen: "💰💰",
  premium: "💰💰💰",
  luxe: "👑",
};

export default function ItinerairesPage({ itineraries }: { itineraries: Itinerary[] }) {
  const [active, setActive] = useState("Tous");

  const filtered = itineraries.filter((itin) => {
    if (active === "Tous") return true;
    if (active === "IA") return itin.generatedByAI;
    return itin.interests.some((i) => i.toLowerCase() === active.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-cream">
      {/* ── Hero ── */}
      <div
        className="relative pt-20 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
            <span className="text-xs font-bold uppercase tracking-[.28em]" style={{ color: "#C9A227" }}>Intelligence Artificielle</span>
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
          </div>
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-black mb-4 leading-tight"
            style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}
          >
            Itinéraires <span className="text-or">Parfaits</span>
          </h1>
          <p className="text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed" style={{ color: "rgba(245,230,200,.6)" }}>
            Notre IA analyse vos préférences et génère des itinéraires sur mesure.
            Destinations, hébergements, activités — tout personnalisé pour vous.
          </p>
          <Link href="/itineraires/creer" className="btn-primary text-sm px-8 py-3.5">
            <Sparkles size={16} />
            Créer mon itinéraire IA
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header + filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <h2
            className="text-2xl font-bold text-moroccan-black"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Itinéraires Recommandés
          </h2>
          <div className="flex gap-2 flex-wrap">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActive(f)}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                style={active === f
                  ? { background: "linear-gradient(135deg,#1C0505,#3A0A0A)", color: "#C9A227", border: "1px solid rgba(201,162,39,.5)" }
                  : { background: "white", color: "#4A3525", border: "1px solid #DDD0BC" }
                }
              >
                {f === "IA" ? "✨ IA" : f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((itin) => (
              <Link href={`/itineraires/${itin.id}`} key={itin.id}>
                <div
                  className="card-hover group bg-white rounded-3xl overflow-hidden cursor-pointer h-full"
                  style={{ boxShadow: "0 4px 20px rgba(26,20,16,.08)" }}
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={itin.image}
                      alt={itin.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-moroccan-black/70 via-transparent to-transparent" />
                    {itin.generatedByAI && (
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 bg-primary rounded-full text-white text-[11px] font-bold">
                        <Sparkles size={10} />
                        Généré par IA
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} size={11} className={s <= Math.round(itin.rating) ? "text-ochre fill-current" : "text-white/30 fill-current"} />
                      ))}
                      <span className="text-white/80 text-xs ml-1">{itin.rating}</span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h3
                      className="text-lg font-bold text-moroccan-black mb-3 leading-snug"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {itin.title}
                    </h3>

                    <div className="flex items-center gap-4 text-moroccan-600 text-sm mb-3">
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} className="text-primary" />
                        {itin.days} jours
                      </span>
                      <span className="flex items-center gap-1.5">
                        <DollarSign size={13} className="text-primary" />
                        {budgetIcons[itin.budget]} {itin.budget.charAt(0).toUpperCase() + itin.budget.slice(1)}
                      </span>
                    </div>

                    <div className="flex items-start gap-1.5 text-moroccan-600 text-sm mb-4">
                      <MapPin size={13} className="text-primary flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{itin.destinations.join(" → ")}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {itin.interests.slice(0, 3).map((interest) => (
                        <span key={interest} className="px-2.5 py-1 bg-moroccan-50 text-moroccan-600 text-xs rounded-full border border-moroccan-100 capitalize">
                          {interest}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-moroccan-100">
                      <span className="text-moroccan-500 text-xs">{itin.highlights.length} sites inclus</span>
                      <span className="flex items-center gap-1 text-primary text-sm font-semibold group-hover:gap-2 transition-all">
                        Voir l&apos;itinéraire
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-moroccan-400">
            <Sparkles size={36} className="mb-4 opacity-30" />
            <p className="font-semibold text-moroccan-600 mb-1">Aucun itinéraire dans cette catégorie</p>
            <p className="text-sm">Essayez un autre filtre ou créez votre propre itinéraire.</p>
          </div>
        )}

        {/* CTA banner */}
        <div
          className="mt-12 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center gap-6 zellige-bg"
          style={{ background: "linear-gradient(135deg, #F5EDE0, #E8D5B7)" }}
        >
          <div className="text-5xl">🗺️</div>
          <div className="flex-1 text-center md:text-left">
            <h3
              className="text-xl font-bold text-moroccan-black mb-1"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Créez votre propre itinéraire
            </h3>
            <p className="text-moroccan-600 text-sm">
              Donnez vos préférences à notre IA et obtenez un itinéraire 100% personnalisé en quelques secondes.
            </p>
          </div>
          <Link href="/itineraires/creer" className="btn-primary text-sm px-7 py-3 flex-shrink-0">
            <Sparkles size={15} />
            Générer mon itinéraire
          </Link>
        </div>
      </div>
    </div>
  );
}
