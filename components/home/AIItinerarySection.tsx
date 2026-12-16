"use client";
import { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Clock, DollarSign, MapPin, Star } from "lucide-react";
import type { Itinerary } from "@/lib/types";
import { PillOption } from "@/components/ui/buttons";

const GOLD  = "#C9A227";
const WINE  = "#1C0505";
const CREAM = "#F5E6C8";

const budgets   = ["Économique", "Moyen", "Premium", "Luxe"];
const interests = ["Culture", "Aventure", "Plage", "Gastronomie", "Artisanat", "Nature", "Sport", "Spiritualité"];
const durations = ["1–3 jours", "4–7 jours", "8–14 jours", "2+ semaines"];

const budgetIcon: Record<string, string> = {
  "Économique": "💰", "Moyen": "💰💰", "Premium": "💰💰💰", "Luxe": "👑",
};

function GoldDivider() {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="h-px w-8" style={{ background: GOLD }} />
      <span className="text-[10px] font-bold uppercase tracking-[.3em]" style={{ color: GOLD }}>Intelligence Artificielle</span>
      <div className="h-px w-8" style={{ background: GOLD }} />
    </div>
  );
}

function PillGroup({
  options, value, onChange, icons,
}: {
  options: string[];
  value: string | string[];
  onChange: (v: string) => void;
  icons?: Record<string, string>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <PillOption
          key={o}
          active={Array.isArray(value) ? value.includes(o) : value === o}
          label={o}
          icon={icons?.[o]}
          dark
          onClick={() => onChange(o)}
        />
      ))}
    </div>
  );
}

export default function AIItinerarySection({ itineraries }: { itineraries: Itinerary[] }) {
  const [duration, setDuration] = useState("4–7 jours");
  const [budget, setBudget]     = useState("Moyen");
  const [selected, setSelected] = useState<string[]>(["Culture"]);

  const toggle = (i: string) =>
    setSelected((p) => p.includes(i) ? p.filter((x) => x !== i) : [...p, i].slice(0, 3));

  return (
    <section className="py-20 relative" style={{ background: "linear-gradient(160deg, #EDD9A8 0%, #DEC882 40%, #D4B96A 100%)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

          {/* ── Left: form ── */}
          <div>
            <GoldDivider />
            <h2 className="font-black text-encre mb-4" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)" }}>
              Votre Itinéraire <span style={{ color: GOLD }}>Sur Mesure</span>
            </h2>
            <p className="text-pierre text-sm sm:text-base mb-8 leading-relaxed max-w-md">
              Notre IA crée un itinéraire personnalisé en quelques secondes — destinations,
              hébergements, activités, tout adapté à vos envies.
            </p>

            <div className="space-y-6">
              {/* Duration */}
              <div>
                <label className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wider mb-3" style={{ color: WINE }}>
                  <Clock size={13} style={{ color: GOLD }} /> Durée de séjour
                </label>
                <PillGroup options={durations} value={duration} onChange={setDuration} />
              </div>

              {/* Budget */}
              <div>
                <label className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wider mb-3" style={{ color: WINE }}>
                  <DollarSign size={13} style={{ color: GOLD }} /> Budget
                </label>
                <PillGroup options={budgets} value={budget} onChange={setBudget} icons={budgetIcon} />
              </div>

              {/* Interests */}
              <div>
                <label className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wider mb-3" style={{ color: WINE }}>
                  <Sparkles size={13} style={{ color: GOLD }} /> Centres d&apos;intérêt{" "}
                  <span className="font-normal text-pierre normal-case tracking-normal">(max 3)</span>
                </label>
                <PillGroup options={interests} value={selected} onChange={toggle} />
              </div>
            </div>

            <Link
              href={`/itineraires/creer?duration=${encodeURIComponent(duration)}&budget=${encodeURIComponent(budget)}&interests=${encodeURIComponent(selected.join(","))}`}
              className="inline-flex items-center gap-2 mt-8 px-8 py-3.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${GOLD}, #A87D1A)`,
                color: WINE,
                boxShadow: `0 4px 20px rgba(201,162,39,.4)`,
              }}
            >
              <Sparkles size={16} />
              Générer mon itinéraire IA
              <ArrowRight size={15} />
            </Link>
            <p className="text-pierre text-xs mt-3">
              ✨ Planification intelligente · Résultat en quelques secondes
            </p>
          </div>

          {/* ── Right: itinerary cards ── */}
          <div className="space-y-3 pt-2">
            <p className="text-[11px] font-bold uppercase tracking-widest mb-5" style={{ color: `${WINE}80` }}>
              Itinéraires populaires
            </p>

            {itineraries.map((itin, idx) => (
              <Link href={`/itineraires/${itin.id}`} key={itin.id}>
                <div
                  className="group flex gap-4 p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-0.5"
                  style={{
                    background: idx === 0 ? `rgba(28,5,5,.97)` : "rgba(255,255,255,.55)",
                    border: idx === 0 ? `1px solid ${GOLD}55` : "1px solid rgba(201,162,39,.35)",
                    boxShadow: idx === 0 ? `0 8px 24px rgba(28,5,5,.35), 0 0 0 1px ${GOLD}20` : "0 4px 16px rgba(25,18,8,.12)",
                  }}
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={itin.image} alt={itin.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h4 className="font-semibold text-sm leading-snug line-clamp-2" style={{ color: idx === 0 ? CREAM : "#1C0505" }}>
                        {itin.title}
                      </h4>
                      {itin.generatedByAI && (
                        <span className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold rounded-full flex-shrink-0" style={{ background: `${GOLD}20`, color: GOLD }}>
                          <Sparkles size={8} /> IA
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs mb-1.5" style={{ color: idx === 0 ? `${CREAM}60` : "#8B7355" }}>
                      <span className="flex items-center gap-1"><Clock size={10} /> {itin.days}j</span>
                      <span className="flex items-center gap-1"><Star size={10} style={{ color: GOLD, fill: GOLD }} /> {itin.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs" style={{ color: idx === 0 ? `${CREAM}50` : "#8B7355" }}>
                      <MapPin size={9} className="flex-shrink-0" style={{ color: GOLD }} />
                      <span className="truncate">{itin.destinations.slice(0, 3).join(" → ")}{itin.destinations.length > 3 ? ` +${itin.destinations.length - 3}` : ""}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}

            <Link
              href="/itineraires"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl text-sm font-medium group transition-all"
              style={{ border: `2px dashed ${GOLD}40`, color: `${WINE}70` }}
            >
              Voir tous les itinéraires
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
