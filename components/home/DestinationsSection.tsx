"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Star, Heart, Eye, Thermometer, Camera, Compass, Grid3X3, LayoutList } from "lucide-react";
import { destinations } from "@/lib/data";
import { FilterButton, SortButton, ViewButton } from "@/components/ui/buttons";
import { useSlotCoordinator, slotStyle } from "@/lib/useRotatingSlot";

const GOLD = "#C9A227";
const WINE = "#1C0505";

const CATS = [
  { key: "Tout",        icon: "🌍" },
  { key: "Culture",     icon: "🏛️" },
  { key: "Aventure",    icon: "🏔️" },
  { key: "Balnéaire",   icon: "🏖️" },
  { key: "Gastronomie", icon: "🍽️" },
  { key: "Nature",      icon: "🌿" },
];

const SORTS = ["Populaires", "Mieux notés", "Incontournables"];

const likedSet = new Set<string>();

// ── Grande carte featured (slot 0) ────────────────────────────────
function FeaturedCard({ dest }: { dest: (typeof destinations)[0] }) {
  const [liked, setLiked] = useState(likedSet.has(dest.id));

  return (
    <Link href={`/explorer/destinations/${dest.slug}`} className="block group h-full">
      <article className="relative h-full rounded-3xl overflow-hidden" style={{ boxShadow: "0 8px 40px rgba(25,18,8,.2)" }}>
        <img src={dest.image} alt={dest.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="eager" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, rgba(25,18,8,.05) 0%, rgba(25,18,8,.55) 50%, rgba(25,18,8,.96) 100%)" }} />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          {dest.unesco && (
            <span className="flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold"
              style={{ background: "rgba(201,162,39,.2)", color: GOLD, border: "1px solid rgba(201,162,39,.45)", backdropFilter: "blur(8px)" }}>
              🏛 UNESCO
            </span>
          )}
          <span className="px-3 py-1 rounded-full text-[11px] font-bold"
            style={{ background: "rgba(28,5,5,.55)", color: "rgba(245,230,200,.85)", border: "1px solid rgba(255,255,255,.12)", backdropFilter: "blur(8px)" }}>
            ⭐ Incontournable
          </span>
        </div>

        {/* Heart */}
        <button onClick={(e) => { e.preventDefault(); const n = !liked; setLiked(n); if (n) likedSet.add(dest.id); else likedSet.delete(dest.id); }}
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all"
          style={liked ? { background: GOLD, color: WINE } : { background: "rgba(28,5,5,.5)", color: "rgba(245,230,200,.8)", border: "1px solid rgba(201,162,39,.3)", backdropFilter: "blur(8px)" }}>
          <Heart size={14} className={liked ? "fill-current" : ""} />
        </button>

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-center gap-1.5 mb-2">
            <MapPin size={11} style={{ color: GOLD }} />
            <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>{dest.region}</span>
          </div>
          <h3 className="font-black leading-tight mb-1 text-white"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
            {dest.name}
          </h3>
          {dest.nameAr && (
            <p className="text-white/38 text-sm mb-2" style={{ fontFamily: "var(--font-arabic)", direction: "rtl" }}>{dest.nameAr}</p>
          )}
          <p className="text-white/65 text-sm leading-relaxed mb-4 max-w-sm">{dest.tagline}</p>

          <div className="flex flex-wrap items-center gap-4 mb-4">
            <div className="flex items-center gap-1.5">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} size={11} className="fill-current" style={{ color: s <= Math.round(dest.rating) ? GOLD : "rgba(255,255,255,.2)" }} />
                ))}
              </div>
              <span className="text-white/65 text-xs font-semibold">{dest.rating} ({dest.reviewCount} avis)</span>
            </div>
            <div className="flex items-center gap-1 text-white/45 text-xs">
              <Eye size={11} />{dest.viewCount?.toLocaleString("fr-FR") ?? "—"} vues
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {dest.category.map((c) => (
              <span key={c} className="px-2.5 py-1 rounded-full text-[10px] font-semibold capitalize"
                style={{ background: "rgba(201,162,39,.15)", color: "rgba(245,230,200,.85)", border: "1px solid rgba(201,162,39,.25)" }}>
                {c}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold group-hover:gap-2.5 transition-all"
              style={{ background: `linear-gradient(135deg, ${GOLD}, #A87D1A)`, color: WINE }}>
              Explorer <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </span>
            <span className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold"
              style={{ background: "rgba(245,230,200,.08)", color: "rgba(245,230,200,.75)", border: "1px solid rgba(201,162,39,.2)", backdropFilter: "blur(8px)" }}>
              <Camera size={13} /> Visite 360°
            </span>
          </div>
        </div>

        {/* Hover glow */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(201,162,39,.08), transparent)" }} />
      </article>
    </Link>
  );
}

// ── Petite carte (slots 1-4) ───────────────────────────────────────
function SmallCard({ dest }: { dest: (typeof destinations)[0] }) {
  const [liked, setLiked] = useState(likedSet.has(dest.id));

  return (
    <Link href={`/explorer/destinations/${dest.slug}`} className="block group h-full">
      <article className="relative h-full rounded-2xl overflow-hidden" style={{ boxShadow: "0 4px 20px rgba(25,18,8,.14)" }}>
        <img src={dest.image} alt={dest.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(25,18,8,.93) 0%, rgba(25,18,8,.32) 52%, rgba(25,18,8,.04) 100%)" }} />

        {dest.unesco && (
          <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full"
            style={{ background: "rgba(201,162,39,.18)", color: GOLD, border: "1px solid rgba(201,162,39,.4)", backdropFilter: "blur(6px)" }}>
            🏛 UNESCO
          </span>
        )}

        <button onClick={(e) => { e.preventDefault(); const n = !liked; setLiked(n); if (n) likedSet.add(dest.id); else likedSet.delete(dest.id); }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all"
          style={liked ? { background: GOLD, color: WINE } : { background: "rgba(28,5,5,.45)", color: "rgba(245,230,200,.8)", border: "1px solid rgba(201,162,39,.3)", backdropFilter: "blur(6px)" }}>
          <Heart size={12} className={liked ? "fill-current" : ""} />
        </button>

        {/* Hover quick actions */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
          <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold translate-y-2 group-hover:translate-y-0 transition-transform duration-300"
            style={{ background: "rgba(201,162,39,.9)", color: WINE, backdropFilter: "blur(8px)" }}>
            <Camera size={11} /> 360°
          </span>
          <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold translate-y-2 group-hover:translate-y-0 transition-transform duration-300 delay-75"
            style={{ background: "rgba(28,5,5,.7)", color: "rgba(245,230,200,.9)", border: "1px solid rgba(201,162,39,.3)", backdropFilter: "blur(8px)" }}>
            <Compass size={11} /> Itinéraire
          </span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <MapPin size={10} style={{ color: GOLD }} />
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>{dest.region}</span>
          </div>
          <h3 className="font-bold text-white leading-tight mb-1.5"
            style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem" }}>
            {dest.name}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={10} className="fill-current" style={{ color: s <= Math.round(dest.rating) ? GOLD : "rgba(255,255,255,.2)" }} />
              ))}
              <span className="text-white/50 text-[11px] ml-1">{dest.rating}</span>
            </div>
            <div className="flex gap-1">
              {dest.category.slice(0, 2).map((c) => (
                <span key={c} className="text-[9px] px-2 py-0.5 rounded-full capitalize"
                  style={{ background: "rgba(201,162,39,.15)", color: "rgba(245,230,200,.8)" }}>{c}</span>
              ))}
            </div>
          </div>
          {dest.weather && (
            <div className="flex items-center gap-1 mt-1.5 text-white/35 text-[10px]">
              <Thermometer size={9} />{dest.weather.temp}°C · {dest.bestSeason}
            </div>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"
          style={{ background: `linear-gradient(90deg, ${WINE}, ${GOLD})` }} />
      </article>
    </Link>
  );
}

// ── Carte liste compacte ───────────────────────────────────────────
function ListCard({ dest }: { dest: (typeof destinations)[0] }) {
  const [liked, setLiked] = useState(likedSet.has(dest.id));

  return (
    <Link href={`/explorer/destinations/${dest.slug}`} className="block group">
      <article className="flex gap-4 p-3 rounded-2xl transition-all"
        style={{ background: "white", border: "1px solid #E2D4C4", boxShadow: "0 2px 12px rgba(25,18,8,.06)" }}>
        <div className="relative w-24 h-20 rounded-xl overflow-hidden flex-shrink-0">
          <img src={dest.image} alt={dest.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
          {dest.unesco && (
            <span className="absolute top-1 left-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "rgba(201,162,39,.9)", color: WINE }}>UNESCO</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: GOLD }}>{dest.region}</p>
              <h3 className="font-bold text-sm leading-tight truncate" style={{ color: WINE, fontFamily: "var(--font-display)" }}>{dest.name}</h3>
            </div>
            <button onClick={(e) => { e.preventDefault(); const n = !liked; setLiked(n); if (n) likedSet.add(dest.id); else likedSet.delete(dest.id); }}
              className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all"
              style={liked ? { background: GOLD, color: WINE } : { background: "#F5EDE0", color: "#8B7355", border: "1px solid #E2D4C4" }}>
              <Heart size={11} className={liked ? "fill-current" : ""} />
            </button>
          </div>
          <p className="text-[11px] mt-1 leading-snug line-clamp-2" style={{ color: "#6B5A45" }}>{dest.tagline}</p>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={9} className="fill-current" style={{ color: s <= Math.round(dest.rating) ? GOLD : "rgba(0,0,0,.15)" }} />
              ))}
              <span className="text-[10px] ml-1" style={{ color: "#8B7355" }}>{dest.rating}</span>
            </div>
            <div className="flex gap-1">
              {dest.category.slice(0, 2).map((c) => (
                <span key={c} className="text-[9px] px-1.5 py-0.5 rounded-full capitalize" style={{ background: "rgba(201,162,39,.1)", color: "#7A5C2A" }}>{c}</span>
              ))}
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}

// slot 0 = featured (2 col × 2 row), slots 1-4 = small
const GRID_SLOTS = 5;
const LIST_SLOTS = 6;

export default function DestinationsSection() {
  const [active, setActive]     = useState("Tout");
  const [sort, setSort]         = useState("Populaires");
  const [listView, setListView] = useState(false);

  const filtered = active === "Tout"
    ? destinations
    : destinations.filter((d) => d.category.some((c) => c.toLowerCase() === active.toLowerCase()));

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "Mieux notés")     return b.rating - a.rating;
    if (sort === "Incontournables") return (b.unesco ? 1 : 0) - (a.unesco ? 1 : 0);
    return b.viewCount - a.viewCount;
  });

  const gridCoord = useSlotCoordinator(sorted, GRID_SLOTS);
  const listCoord = useSlotCoordinator(sorted, LIST_SLOTS);

  return (
    <section className="py-20" style={{ background: "#FDFAF4" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px w-8" style={{ background: GOLD }} />
              <span className="text-[10px] font-bold uppercase tracking-[.3em]" style={{ color: GOLD }}>Découvrez</span>
              <div className="h-px w-8" style={{ background: GOLD }} />
            </div>
            <h2 className="font-black text-encre" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)" }}>
              Destinations <span style={{ color: GOLD }}>Populaires</span>
            </h2>
            <p className="text-pierre text-sm mt-2 max-w-md leading-relaxed">
              Des médinas millénaires aux dunes du Sahara — le Maroc vous surprend à chaque détour.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex rounded-xl overflow-hidden p-0.5" style={{ background: "white", border: "1px solid #E2D4C4" }}>
              <ViewButton active={!listView} icon={<Grid3X3 size={13} />} label="Grille" onClick={() => setListView(false)} />
              <ViewButton active={listView}  icon={<LayoutList size={13} />} label="Liste"  onClick={() => setListView(true)} />
            </div>
            <Link href="/explorer/destinations"
              className="flex items-center gap-1.5 font-semibold text-sm group hover:gap-2.5 transition-all"
              style={{ color: GOLD }}>
              <MapPin size={13} />
              Toutes ({destinations.length})
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* ── Filtres ── */}
        <div className="flex items-center justify-between gap-4 mb-7 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {CATS.map(({ key, icon }) => (
              <FilterButton key={key} active={active === key} icon={icon} label={key} onClick={() => setActive(key)} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-pierre font-medium">Trier :</span>
            <div className="flex gap-1">
              {SORTS.map((s) => (
                <SortButton key={s} active={sort === s} label={s} onClick={() => setSort(s)} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Cartes ── */}
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20" style={{ color: "#8B7355" }}>
            <MapPin size={32} className="mb-3 opacity-30" />
            <p className="text-sm">Aucune destination dans cette catégorie.</p>
          </div>
        ) : listView ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {listCoord.indices.map((idx, i) => (
              <div key={i} style={slotStyle(listCoord.flippingSlot === i, listCoord.flipOut)}>
                <ListCard dest={sorted[idx]} />
              </div>
            ))}
          </div>
        ) : (
          /*
           * Grille :
           *   slot 0  → FeaturedCard  col-span-2 row-span-2  (grande carte gauche)
           *   slots 1-2 → SmallCard   col-span-1 row-span-1  (colonne droite)
           *   slots 3-4 → SmallCard   col-span-1 row-span-1  (rangée du bas)
           *
           * auto-rows fixe la hauteur de chaque rangée.
           * La carte featured = 2 rangées → hauteur identique aux 2 petites empilées.
           */
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            style={{ gridAutoRows: "280px" }}
          >
            {gridCoord.indices.map((idx, i) => (
              <div
                key={i}
                className={i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}
                style={slotStyle(gridCoord.flippingSlot === i, gridCoord.flipOut)}
              >
                {i === 0
                  ? <FeaturedCard dest={sorted[idx]} />
                  : <SmallCard dest={sorted[idx]} />}
              </div>
            ))}
          </div>
        )}

        {/* ── Stats ── */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { v: `${destinations.length}+`, l: "Destinations couvertes", icon: "🏙️" },
            { v: "8",                        l: "Sites UNESCO classés",    icon: "🏛️" },
            { v: "4.8",                      l: "Note moyenne voyageurs",  icon: "⭐" },
            { v: "50k+",                     l: "Voyageurs satisfaits",    icon: "🤝" },
          ].map(({ v, l, icon }) => (
            <div key={l} className="flex items-center gap-3 px-4 py-3.5 rounded-xl"
              style={{ background: "white", border: "1px solid #E2D4C4", boxShadow: "0 1px 6px rgba(25,18,8,.05)" }}>
              <span className="text-xl">{icon}</span>
              <div>
                <div className="font-bold text-base leading-none" style={{ color: WINE }}>{v}</div>
                <div className="text-xs mt-0.5 leading-snug" style={{ color: "#8B7355" }}>{l}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
