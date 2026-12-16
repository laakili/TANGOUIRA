"use client";
import Link from "next/link";
import { MapPin, Star, BedDouble, Compass, Camera, CalendarCheck, Navigation, Check, Plus } from "lucide-react";
import type { Destination } from "@/lib/types";
import { thumb } from "@/lib/photos";
import { FavoriteButton } from "@/components/ui/Actions";

export interface DestinationExtras {
  minPrice?: number | null;
  activitiesCount?: number;
  toursCount?: number;
  /** Mois sélectionné inclus dans la meilleure saison */
  idealMonth?: string | null;
  distanceLabel?: string | null;
}

interface Props {
  destination: Destination;
  variant?: "large" | "default" | "compact";
  extras?: DestinationExtras;
  compare?: { selected: boolean; disabled: boolean; onToggle: () => void };
}

export default function DestinationCard({ destination: d, variant = "default", extras, compare }: Props) {
  const h = variant === "large" ? "h-[420px]" : variant === "compact" ? "h-[220px]" : "h-[340px]";
  const large = variant === "large";

  return (
    <div className="relative group">
      <Link href={`/explorer/destinations/${d.slug}`} className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A227]">
        <article className={`relative ${h} rounded-2xl overflow-hidden`} style={{ boxShadow: "0 4px 20px rgba(25,18,8,.14)" }}>
          <img
            src={large ? d.image : thumb(d.image)}
            alt={`${d.name} — ${d.tagline}`}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading={large ? "eager" : "lazy"}
          />
          {/* Dégradé renforcé pour la lisibilité du texte */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(18,10,4,.95) 0%, rgba(18,10,4,.6) 42%, rgba(18,10,4,.08) 72%, rgba(18,10,4,.25) 100%)" }} />

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pr-24">
            {d.unesco && <span className="badge-or">🏛 UNESCO</span>}
            {extras?.idealMonth && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: "#1E6B5A", color: "#fff" }}>
                <CalendarCheck size={10} /> Idéal en {extras.idealMonth.toLowerCase()}
              </span>
            )}
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-center gap-1.5 mb-1.5">
              <MapPin size={10} className="text-or flex-shrink-0" />
              <span className="text-white/80 text-[11px] font-semibold tracking-wider uppercase truncate">{d.region}</span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <h3 className="text-white font-bold leading-tight" style={{ fontFamily: "var(--font-display)", fontSize: large ? "1.7rem" : "1.15rem" }}>
                {d.name}
              </h3>
              {d.nameAr && <span className="text-white/65 text-sm flex-shrink-0" style={{ fontFamily: "var(--font-arabic)", direction: "rtl" }}>{d.nameAr}</span>}
            </div>
            {large && <p className="text-white/85 text-sm mt-1 max-w-xl">{d.tagline}</p>}

            <div className="flex items-center gap-2 mt-2 text-[11px] text-white/85">
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} size={10} className={s <= Math.round(d.rating) ? "text-or fill-current" : "text-white/25 fill-current"} />)}
                <span className="ml-1">{d.rating}</span>
              </span>
              <span className="opacity-50">·</span>
              <span>{d.weather.temp}°C</span>
              <span className="opacity-50">·</span>
              <span className="truncate">{d.bestSeason}</span>
            </div>

            {extras && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 pt-2.5 text-[11px] text-white/90" style={{ borderTop: "1px solid rgba(255,255,255,.14)" }}>
                {extras.minPrice != null && <span className="flex items-center gap-1"><BedDouble size={11} className="text-or" /> dès {extras.minPrice.toLocaleString("fr-FR")} MAD</span>}
                {!!extras.activitiesCount && <span className="flex items-center gap-1"><Compass size={11} className="text-or" /> {extras.activitiesCount} activité{extras.activitiesCount > 1 ? "s" : ""}</span>}
                {!!extras.toursCount && <span className="flex items-center gap-1"><Camera size={11} className="text-or" /> {extras.toursCount} visite{extras.toursCount > 1 ? "s" : ""} 360°</span>}
                {extras.distanceLabel && <span className="flex items-center gap-1"><Navigation size={11} className="text-or" /> {extras.distanceLabel}</span>}
              </div>
            )}
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" style={{ background: "linear-gradient(90deg, #9B2419, #C49A3C)" }} />
        </article>
      </Link>

      {/* Actions hors du lien (boutons imbriqués interdits dans un lien) */}
      <div className="absolute top-3 right-3 flex gap-1.5">
        {compare && (
          <button
            type="button"
            onClick={compare.onToggle}
            disabled={compare.disabled && !compare.selected}
            aria-pressed={compare.selected}
            title={compare.disabled && !compare.selected ? "3 destinations maximum" : compare.selected ? "Retirer de la comparaison" : "Comparer"}
            className="h-8 px-2.5 rounded-full flex items-center gap-1 text-[11px] font-bold backdrop-blur-sm transition-all disabled:opacity-40"
            style={compare.selected ? { background: "#C9A227", color: "#1C0505" } : { background: "rgba(28,5,5,.55)", color: "#F5E6C8", border: "1px solid rgba(201,162,39,.35)" }}
          >
            {compare.selected ? <Check size={12} /> : <Plus size={12} />} Comparer
          </button>
        )}
        <FavoriteButton targetType="destination" targetId={d.id} className="w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm bg-[rgba(28,5,5,.55)] text-[#F5E6C8] border border-[rgba(201,162,39,.35)]" />
      </div>
    </div>
  );
}
