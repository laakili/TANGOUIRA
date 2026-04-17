"use client";
import { useState } from "react";
import { destinations } from "@/lib/data";
import DestinationCard from "@/components/ui/DestinationCard";
import { MapPin, SlidersHorizontal, Search } from "lucide-react";

const categories = ["Toutes", "Culture", "Aventure", "Balnéaire", "Gastronomie", "Nature", "Spiritualité"];
const regions = ["Toutes régions", "Fès-Meknès", "Marrakech-Safi", "Tanger-Tétouan", "Drâa-Tafilalet", "Souss-Massa"];

export default function DestinationsPage() {
  const [activeCategory, setActiveCategory] = useState("Toutes");
  const [activeRegion, setActiveRegion] = useState("Toutes régions");
  const [query, setQuery] = useState("");

  const filtered = destinations.filter((d) => {
    const matchCat = activeCategory === "Toutes" || d.category.some((c) => c.toLowerCase() === activeCategory.toLowerCase());
    const matchRegion = activeRegion === "Toutes régions" || d.region === activeRegion;
    const matchQuery = !query || d.name.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchRegion && matchQuery;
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
            <span className="text-xs font-bold uppercase tracking-[.28em]" style={{ color: "#C9A227" }}>Explorer le Maroc</span>
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
          </div>
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4 leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Destinations
          </h1>
          <p className="text-white/70 text-base sm:text-lg max-w-2xl mx-auto mb-8">
            {destinations.length} destinations exceptionnelles — médinas millénaires,
            désert saharien, côtes atlantiques et montagnes du Rif.
          </p>

          {/* Search bar */}
          <div className="max-w-md mx-auto">
            <div
              className="flex items-center gap-2 px-4 py-3 rounded-2xl"
              style={{ background: "rgba(28,5,5,.55)", backdropFilter: "blur(16px)", border: "1px solid rgba(201,162,39,.3)" }}
            >
              <Search size={15} className="flex-shrink-0" style={{ color: "#C9A227" }} />
              <input
                type="text"
                placeholder="Rechercher une destination..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: "#F5E6C8", caretColor: "#C9A227" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Sticky filters ── */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-sm border-b border-moroccan-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category tabs */}
          <div className="flex items-center gap-2 py-3 overflow-x-auto no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all"
                style={activeCategory === cat
                  ? { background: "linear-gradient(135deg,#1C0505,#3A0A0A)", color: "#C9A227", border: "1px solid rgba(201,162,39,.5)" }
                  : { background: "#F0E8DC", color: "#4A3525", border: "1px solid #DDD0BC" }
                }
              >
                {cat}
              </button>
            ))}
            <div className="w-px h-6 bg-moroccan-200 flex-shrink-0 mx-1" />
            <button className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-sm text-moroccan-500 border border-moroccan-200 hover:border-primary/30 hover:text-primary transition-all">
              <SlidersHorizontal size={13} />
              Filtres
            </button>
          </div>

          {/* Region sub-tabs */}
          <div className="flex items-center gap-1.5 pb-3 overflow-x-auto no-scrollbar">
            {regions.map((r) => (
              <button
                key={r}
                onClick={() => setActiveRegion(r)}
                className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                style={activeRegion === r
                  ? { background: "#1C0505", color: "#C9A227" }
                  : { color: "#897869" }
                }
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Grid ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-moroccan-500 text-sm">
            <span className="font-semibold text-moroccan-800">{filtered.length}</span> destination{filtered.length !== 1 ? "s" : ""} trouvée{filtered.length !== 1 ? "s" : ""}
          </p>
          <div className="text-moroccan-400 text-xs hidden sm:block">
            {activeCategory !== "Toutes" && <span className="mr-2">· {activeCategory}</span>}
            {activeRegion !== "Toutes régions" && <span>· {activeRegion}</span>}
          </div>
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
              {filtered.map((dest, idx) => (
                <DestinationCard
                  key={dest.id}
                  destination={dest}
                  variant={idx === 0 && activeCategory === "Toutes" ? "large" : "default"}
                />
              ))}
            </div>

            <div className="text-center">
              <button
                className="btn-primary px-8 py-3 text-sm"
              >
                <MapPin size={15} />
                Charger plus de destinations
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-moroccan-400">
            <MapPin size={36} className="mb-4 opacity-30" />
            <p className="font-semibold text-moroccan-600 mb-1">Aucune destination trouvée</p>
            <p className="text-sm">Essayez une autre catégorie ou région.</p>
          </div>
        )}
      </div>
    </div>
  );
}
