import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import MoroccoMapWrapper from "@/components/map/MoroccoMapWrapper";

const GOLD = "#C9A227";

export default function MapSection() {
  return (
    <section className="py-20 relative" style={{ background: "linear-gradient(180deg, #F5EBD5 0%, #EDE0C4 100%)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8" style={{ background: GOLD }} />
              <span className="text-[10px] font-bold uppercase tracking-[.3em]" style={{ color: GOLD }}>Carte Interactive</span>
              <div className="h-px w-8" style={{ background: GOLD }} />
            </div>
            <h2 className="font-black text-encre mb-2" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)" }}>
              Explorez le Maroc <span style={{ color: GOLD }}>sur la Carte</span>
            </h2>
            <p className="text-pierre text-sm max-w-md leading-relaxed">
              5 couches cartographiques ESRI · OSM · 40+ points d'intérêt · Culture, Nature, Balnéaire, Gastronomie, Fan Zones 2030
            </p>
          </div>

          <Link
            href="/explorer/carte"
            className="flex items-center gap-1.5 font-semibold text-sm shrink-0 group hover:gap-2.5 transition-all"
            style={{ color: GOLD }}
          >
            <MapPin size={13} />
            Ouvrir la carte complète
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* ── Real Leaflet map (compact preview) ── */}
        <div className="rounded-3xl overflow-hidden" style={{ height: 480, boxShadow: "0 20px 60px rgba(28,5,5,.18)", border: "1px solid rgba(201,162,39,.2)", position: "relative", zIndex: 0, isolation: "isolate" }}>
          <MoroccoMapWrapper compact />
        </div>

        {/* ── Layer badges ── */}
        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          {[
            { e: "🗺️", l: "Streets OSM" },
            { e: "🛰️", l: "Satellite ESRI" },
            { e: "🌄", l: "Terrain ESRI" },
            { e: "🌙", l: "Dark CartoDB" },
            { e: "🏛️", l: "Culture & Histoire" },
            { e: "🏔️", l: "Nature & Aventure" },
            { e: "🏖️", l: "Balnéaire" },
            { e: "🍽️", l: "Gastronomie" },
            { e: "🏨", l: "Hébergements" },
            { e: "⚽", l: "Fan Zones 2030" },
            { e: "🏺", l: "Artisanat" },
          ].map(({ e, l }) => (
            <span
              key={l}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
              style={{ background: "rgba(201,162,39,.14)", color: "#4A3520", border: "1px solid rgba(201,162,39,.35)", fontWeight: 600 }}
            >
              {e} {l}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
