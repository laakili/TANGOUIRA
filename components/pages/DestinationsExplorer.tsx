"use client";
import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin, SlidersHorizontal, Search, Grid3X3, List, Map as MapIcon, X, Award, Camera, Compass,
  ArrowRight, Sparkles, CalendarDays, Navigation, Star, Scale, BedDouble, Thermometer,
} from "lucide-react";
import type { Destination } from "@/lib/types";
import DestinationCard from "@/components/ui/DestinationCard";
import { FavoriteButton } from "@/components/ui/Actions";
import { thumb } from "@/lib/photos";
import {
  CATEGORY_DEFS, MONTHS, MONTHS_SHORT, ARRIVAL_CITIES, matchesCategory, norm, roadEstimate,
} from "@/lib/explore";

const GOLD = "#C9A227";
const WINE = "#1C0505";

export type ExplorerDestination = Destination & {
  minPrice: number | null;
  activitiesCount: number;
  toursCount: number;
  months: number[];
};

export interface ExplorerInitial { cat?: string; region?: string; q?: string; mois?: string; tri?: string; depart?: string; vue?: string }

const SORTS = [
  { key: "rating", label: "Les mieux notées" },
  { key: "az", label: "A → Z" },
  { key: "price", label: "Hébergement le moins cher" },
  { key: "unesco", label: "Sites UNESCO d'abord" },
  { key: "distance", label: "Les plus proches" },
] as const;

const DestinationsMap = dynamic(() => import("@/components/destination/DestinationsMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full min-h-[420px] rounded-2xl animate-pulse" style={{ background: "#EDE4D6" }} />,
});

export default function DestinationsExplorer({ destinations, initial = {} }: { destinations: ExplorerDestination[]; initial?: ExplorerInitial }) {
  const [category, setCategory] = useState(initial.cat ?? "");
  const [region, setRegion] = useState(initial.region ?? "");
  const [query, setQuery] = useState(initial.q ?? "");
  const [month, setMonth] = useState<number>(Number(initial.mois) || 0);
  const [sort, setSort] = useState<string>(initial.tri && SORTS.some((s) => s.key === initial.tri) ? initial.tri : "rating");
  const [depart, setDepart] = useState(initial.depart ?? "");
  const [view, setView] = useState<"grid" | "list" | "map">(initial.vue === "liste" ? "list" : initial.vue === "carte" ? "map" : "grid");
  const [showFilters, setShowFilters] = useState(Boolean(initial.region || initial.depart || initial.mois));
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // ── État → adresse (partage, bouton retour) ──
  useEffect(() => {
    const p = new URLSearchParams();
    if (category) p.set("cat", category);
    if (region) p.set("region", region);
    if (query) p.set("q", query);
    if (month) p.set("mois", String(month));
    if (sort !== "rating") p.set("tri", sort);
    if (depart) p.set("depart", depart);
    if (view !== "grid") p.set("vue", view === "list" ? "liste" : "carte");
    const qs = p.toString();
    const url = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    if (url !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", url);
  }, [category, region, query, month, sort, depart, view]);

  // ── Listes dérivées des données ──
  const categories = useMemo(() =>
    CATEGORY_DEFS.map((c) => ({ ...c, count: destinations.filter((d) => matchesCategory(d.category, c.label)).length }))
      .filter((c) => c.count > 0).sort((a, b) => b.count - a.count), [destinations]);
  const regions = useMemo(() => {
    const m = new Map<string, number>();
    destinations.forEach((d) => m.set(d.region, (m.get(d.region) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [destinations]);
  const departCity = ARRIVAL_CITIES.find((c) => c.name === depart);

  const filtered = useMemo(() => {
    const q = norm(query);
    const list = destinations.filter((d) => {
      if (category && !matchesCategory(d.category, category)) return false;
      if (region && d.region !== region) return false;
      if (month && !d.months.includes(month)) return false;
      if (q) {
        const hay = norm([d.name, d.nameAr, d.region, d.tagline, d.description, d.bestSeason, ...d.highlights, ...d.category, d.unesco ? "unesco patrimoine" : ""].join(" "));
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    const dist = (d: ExplorerDestination) => (departCity ? roadEstimate(departCity, d.coordinates).km : 0);
    const sorted = [...list];
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    if (sort === "az") sorted.sort((a, b) => a.name.localeCompare(b.name, "fr"));
    if (sort === "price") sorted.sort((a, b) => (a.minPrice ?? 1e9) - (b.minPrice ?? 1e9));
    if (sort === "unesco") sorted.sort((a, b) => Number(b.unesco) - Number(a.unesco) || b.rating - a.rating);
    if (sort === "distance" && departCity) sorted.sort((a, b) => dist(a) - dist(b));
    if (q) {
      // pertinence : le nom compte plus que la région, l'accroche ou les incontournables, puis la description
      const score = (d: ExplorerDestination) => q.split(/\s+/).reduce((t, w) => {
        const name = norm(d.name);
        if (name.startsWith(w)) return t + 120;
        if (name.includes(w)) return t + 80;
        if (norm(`${d.region} ${d.tagline}`).includes(w)) return t + 30;
        if (norm(`${d.highlights.join(" ")} ${d.category.join(" ")}`).includes(w)) return t + 15;
        return t + 1;
      }, 0);
      sorted.sort((a, b) => score(b) - score(a));
    }
    return sorted;
  }, [destinations, category, region, month, query, sort, departCity]);

  const activeCount = [category, region, query, month, depart].filter(Boolean).length;
  const clearFilters = () => { setCategory(""); setRegion(""); setQuery(""); setMonth(0); setDepart(""); if (sort === "distance") setSort("rating"); };

  const extrasFor = useCallback((d: ExplorerDestination) => ({
    minPrice: d.minPrice,
    activitiesCount: d.activitiesCount,
    toursCount: d.toursCount,
    idealMonth: month ? MONTHS[month - 1] : null,
    distanceLabel: departCity ? `${roadEstimate(departCity, d.coordinates).label} de ${departCity.name}` : null,
  }), [month, departCity]);

  const toggleCompare = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]));
  const compared = compare.map((id) => destinations.find((d) => d.id === id)).filter((d): d is ExplorerDestination => !!d);
  const planHref = (list: ExplorerDestination[]) =>
    `/itineraires/creer?destinations=${encodeURIComponent(list.map((d) => d.name).join("|"))}`;

  const unescoCount = destinations.filter((d) => d.unesco).length;
  const toursTotal = destinations.reduce((s, d) => s + d.toursCount, 0);
  const featured = !category && !query && !month && !region && sort === "rating" && view === "grid";
  const currentMonth = new Date().getMonth() + 1;

  return (
    <div className="min-h-screen" style={{ background: "#F7F2EB" }}>
      {/* ── Hero ── */}
      <div className="relative pt-20" style={{ background: `linear-gradient(180deg, ${WINE} 0%, #2A0808 100%)` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-12 sm:py-14">
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8" style={{ background: GOLD }} />
            <span className="text-[11px] font-bold uppercase tracking-[.28em]" style={{ color: GOLD }}>Explorer le Maroc</span>
            <div className="h-px w-8" style={{ background: GOLD }} />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4 leading-tight" style={{ fontFamily: "var(--font-display)" }}>Destinations</h1>
          <p className="text-white/75 text-base sm:text-lg max-w-xl mx-auto mb-8">
            {`${destinations.length} destinations — médinas millénaires, désert saharien, côtes atlantiques et montagnes de l'Atlas.`}
          </p>

          <div className="flex items-center justify-center gap-6 sm:gap-10 mb-8 flex-wrap">
            {[
              { icon: <MapPin size={13} />, value: destinations.length, label: "Destinations" },
              { icon: <Award size={13} />, value: unescoCount, label: "Sites UNESCO" },
              { icon: <Camera size={13} />, value: toursTotal, label: "Visites 360°" },
              { icon: <Compass size={13} />, value: regions.length, label: "Régions" },
            ].map(({ icon, value, label }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1.5 text-lg font-black" style={{ color: GOLD }}>{icon} {value}</div>
                <div className="text-white/60 text-[10px] uppercase tracking-wide">{label}</div>
              </div>
            ))}
          </div>

          <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-xl mx-auto">
            <label className="flex items-center gap-2 px-4 py-3 rounded-2xl" style={{ background: "rgba(28,5,5,.55)", backdropFilter: "blur(16px)", border: "1px solid rgba(201,162,39,.35)" }}>
              <Search size={15} className="flex-shrink-0" style={{ color: GOLD }} />
              <span className="sr-only">Rechercher une destination</span>
              <input
                type="search" value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Ville, monument, envie… (ex. dunes, surf, Hassan II)"
                className="flex-1 bg-transparent text-sm outline-none placeholder-white/45" style={{ color: "#F5E6C8", caretColor: GOLD }}
              />
              {query && <button type="button" onClick={() => setQuery("")} className="text-white/60 hover:text-white" aria-label="Effacer la recherche"><X size={13} /></button>}
            </label>
          </form>

          {/* Où partir en… */}
          <div className="mt-6 flex items-center justify-center gap-1.5 flex-wrap">
            <span className="text-white/60 text-xs mr-1 flex items-center gap-1"><CalendarDays size={12} /> Où partir en</span>
            {MONTHS_SHORT.map((m, i) => (
              <button key={m} type="button" onClick={() => setMonth(month === i + 1 ? 0 : i + 1)} aria-pressed={month === i + 1}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all"
                style={month === i + 1 ? { background: GOLD, color: WINE } : { color: "rgba(245,230,200,.8)", border: "1px solid rgba(201,162,39,.3)" }}>
                {m}{i + 1 === currentMonth && month !== i + 1 ? " •" : ""}
              </button>
            ))}
          </div>
        </div>
        <div className="h-6 rounded-t-[40px]" style={{ background: "#F7F2EB" }} />
      </div>

      {/* ── Barre de filtres collante (sous le menu : 61 px mobile, 87 px bureau) ── */}
      <div className="sticky top-[61px] lg:top-[87px] z-30 border-b" style={{ background: "rgba(247,242,235,.97)", backdropFilter: "blur(16px)", borderColor: "#E2D4C4" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 py-3 overflow-x-auto no-scrollbar">
            <button type="button" onClick={() => setCategory("")} aria-pressed={!category}
              className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all"
              style={!category ? { background: `linear-gradient(135deg,${WINE},#3A0A0A)`, color: GOLD, border: "1px solid rgba(201,162,39,.4)" } : { background: "#EDE4D6", color: "#4A3525", border: "1px solid #DDD0BC" }}>
              Toutes <span className="opacity-60 text-xs">{destinations.length}</span>
            </button>
            {categories.map((c) => (
              <button key={c.label} type="button" onClick={() => setCategory(category === c.label ? "" : c.label)} aria-pressed={category === c.label}
                className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all"
                style={category === c.label ? { background: `linear-gradient(135deg,${WINE},#3A0A0A)`, color: GOLD, border: "1px solid rgba(201,162,39,.4)" } : { background: "#EDE4D6", color: "#4A3525", border: "1px solid #DDD0BC" }}>
                <span aria-hidden>{c.emoji}</span> {c.label} <span className="opacity-60 text-xs">{c.count}</span>
              </button>
            ))}
            <div className="w-px h-6 flex-shrink-0 mx-1" style={{ background: "#DDD0BC" }} />
            <button type="button" onClick={() => setShowFilters((f) => !f)} aria-expanded={showFilters}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-all"
              style={showFilters ? { background: WINE, color: GOLD, border: "1px solid rgba(201,162,39,.4)" } : { background: "#EDE4D6", color: "#4A3525", border: "1px solid #DDD0BC" }}>
              <SlidersHorizontal size={13} /> Filtres
              {activeCount > 0 && <span className="w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center text-white" style={{ background: "#9B2419" }}>{activeCount}</span>}
            </button>
          </div>

          {showFilters && (
            <div className="pb-3 grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-center">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-xs font-semibold flex-shrink-0" style={{ color: "#897869" }}>Région</span>
                {[["", destinations.length] as [string, number], ...regions].map(([r, n]) => (
                  <button key={r || "all"} type="button" onClick={() => setRegion(r)} aria-pressed={region === r}
                    className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                    style={region === r ? { background: WINE, color: GOLD } : { color: "#6B5B4E", background: "#EDE4D6" }}>
                    {r || "Toutes"} <span className="opacity-60">{n}</span>
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold flex-shrink-0" style={{ color: "#897869" }}>
                <Navigation size={12} /> J&apos;arrive à
                <select value={depart} onChange={(e) => { setDepart(e.target.value); if (e.target.value) setSort("distance"); else if (sort === "distance") setSort("rating"); }}
                  className="px-3 py-1.5 rounded-full text-xs font-medium outline-none" style={{ background: "#EDE4D6", color: "#4A3525", border: "1px solid #DDD0BC" }}>
                  <option value="">— ville d&apos;arrivée —</option>
                  {ARRIVAL_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name} ({c.airport})</option>)}
                </select>
              </label>
              {activeCount > 0 && (
                <button type="button" onClick={clearFilters} className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                  style={{ background: "#FCE8E8", color: "#9B2419", border: "1px solid rgba(155,36,25,.2)" }}>
                  <X size={11} /> Tout effacer
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── En-tête des résultats ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <p className="flex items-center gap-2 text-sm flex-wrap" aria-live="polite">
            <span className="font-black text-lg" style={{ color: WINE }}>{filtered.length}</span>
            <span style={{ color: "#6B5B4E" }}>destination{filtered.length !== 1 ? "s" : ""}</span>
            {[category, region, month ? `idéal en ${MONTHS[month - 1].toLowerCase()}` : "", query ? `« ${query} »` : ""].filter(Boolean).map((t) => (
              <span key={t} className="font-semibold" style={{ color: WINE }}>· {t}</span>
            ))}
          </p>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="tri">Trier</label>
            <select id="tri" value={sort} onChange={(e) => setSort(e.target.value)}
              className="px-3 py-2 rounded-xl text-sm font-medium outline-none" style={{ background: "white", border: "1px solid #DDD0BC", color: "#4A3525" }}>
              {SORTS.filter((s) => s.key !== "distance" || departCity).map((s) => <option key={s.key} value={s.key}>{s.key === "distance" ? `Les plus proches de ${depart}` : s.label}</option>)}
            </select>
            <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: "#DDD0BC" }} role="group" aria-label="Affichage">
              {([["grid", Grid3X3, "Grille"], ["list", List, "Liste"], ["map", MapIcon, "Carte"]] as const).map(([mode, Icon, label]) => (
                <button key={mode} type="button" onClick={() => setView(mode)} aria-pressed={view === mode} aria-label={label} title={label}
                  className="p-2 transition-colors" style={view === mode ? { background: WINE, color: GOLD } : { background: "white", color: "#897869" }}>
                  <Icon size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Résultats ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-28">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: "rgba(201,162,39,.08)", border: "1px solid rgba(201,162,39,.2)" }}>
              <MapPin size={28} style={{ color: GOLD }} />
            </div>
            <p className="font-bold text-lg mb-2" style={{ color: WINE, fontFamily: "var(--font-display)" }}>Aucune destination ne correspond</p>
            <p className="text-sm mb-6 max-w-md" style={{ color: "#6B5B4E" }}>
              {month ? `Peu de destinations sont idéales en ${MONTHS[month - 1].toLowerCase()} avec ces critères. ` : ""}Essayez une autre catégorie, une autre région ou un mot plus général.
            </p>
            <button type="button" onClick={clearFilters} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold" style={{ background: `linear-gradient(135deg,${WINE},#3A0A0A)`, color: GOLD }}>
              <X size={13} /> Effacer les filtres
            </button>
          </div>
        ) : view === "map" ? (
          <div className="grid lg:grid-cols-[1fr_340px] gap-5">
            <div className="h-[560px] rounded-2xl overflow-hidden border" style={{ borderColor: "#E2D4C4" }}>
              <DestinationsMap points={filtered.map((d, i) => ({ rank: i + 1, id: d.id, slug: d.slug, name: d.name, region: d.region, image: d.image, lat: d.coordinates.lat, lng: d.coordinates.lng, rating: d.rating, selected: compare.includes(d.id) }))} />
            </div>
            <ul className="space-y-2 lg:max-h-[560px] lg:overflow-y-auto pr-1">
              {filtered.map((d, i) => (
                <li key={d.id}>
                  <Link href={`/explorer/destinations/${d.slug}`} className="flex items-center gap-3 bg-white rounded-xl p-2 border hover:shadow-md transition-shadow" style={{ borderColor: "#E2D4C4" }}>
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black flex-shrink-0" style={compare.includes(d.id) ? { background: GOLD, color: WINE } : { background: "#9B2419", color: "#fff" }}>{i + 1}</span>
                    <img src={thumb(d.image)} alt="" className="w-16 h-12 rounded-lg object-cover flex-shrink-0" loading="lazy" />
                    <span className="min-w-0">
                      <span className="block font-bold text-sm truncate" style={{ color: WINE }}>{d.name}</span>
                      <span className="block text-xs truncate" style={{ color: "#6B5B4E" }}>{d.region}{departCity && ` · ${roadEstimate(departCity, d.coordinates).label}`}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : view === "list" ? (
          <motion.ul layout className="space-y-3 mt-2">
            <AnimatePresence initial={false}>
              {filtered.map((d) => {
                const ex = extrasFor(d);
                const selected = compare.includes(d.id);
                return (
                  <motion.li key={d.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                    className="flex items-center gap-4 bg-white rounded-2xl p-3 border" style={{ borderColor: "#E2D4C4", boxShadow: "0 2px 8px rgba(25,18,8,.05)" }}>
                    <Link href={`/explorer/destinations/${d.slug}`} className="w-24 h-20 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={thumb(d.image)} alt={d.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" loading="lazy" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/explorer/destinations/${d.slug}`} className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-base hover:underline" style={{ color: WINE, fontFamily: "var(--font-display)" }}>{d.name}</span>
                        {d.unesco && <span className="px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ background: "rgba(201,162,39,.15)", color: "#8A6A12" }}>UNESCO</span>}
                        {ex.idealMonth && <span className="px-1.5 py-0.5 rounded text-[9px] font-bold text-white" style={{ background: "#1E6B5A" }}>Idéal en {ex.idealMonth.toLowerCase()}</span>}
                      </Link>
                      <p className="text-xs mt-0.5 truncate" style={{ color: "#6B5B4E" }}>{d.tagline}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs flex-wrap" style={{ color: "#6B5B4E" }}>
                        <span className="flex items-center gap-1"><MapPin size={10} />{d.region}</span>
                        <span className="flex items-center gap-1"><Star size={10} className="fill-current" style={{ color: GOLD }} />{d.rating}</span>
                        <span className="flex items-center gap-1"><Thermometer size={10} />{d.weather.temp}°C</span>
                        {d.minPrice != null && <span className="flex items-center gap-1"><BedDouble size={10} />dès {d.minPrice.toLocaleString("fr-FR")} MAD</span>}
                        {d.activitiesCount > 0 && <span>{d.activitiesCount} activité{d.activitiesCount > 1 ? "s" : ""}</span>}
                        {ex.distanceLabel && <span className="flex items-center gap-1"><Navigation size={10} />{ex.distanceLabel}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button type="button" onClick={() => toggleCompare(d.id)} disabled={!selected && compare.length >= 3} aria-pressed={selected}
                        className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold disabled:opacity-40"
                        style={selected ? { background: GOLD, color: WINE } : { background: "#EDE4D6", color: "#4A3525" }}>
                        <Scale size={11} /> {selected ? "Comparée" : "Comparer"}
                      </button>
                      <FavoriteButton targetType="destination" targetId={d.id} className="w-8 h-8 rounded-full flex items-center justify-center bg-[#EDE4D6] text-[#6B5B4E]" />
                      <Link href={`/explorer/destinations/${d.slug}`} aria-label={`Voir ${d.name}`} className="p-1"><ArrowRight size={16} style={{ color: GOLD }} /></Link>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        ) : (
          <>
            {featured && (
              <div className="mb-5">
                <DestinationCard destination={filtered[0]} variant="large" extras={extrasFor(filtered[0])}
                  compare={{ selected: compare.includes(filtered[0].id), disabled: compare.length >= 3, onToggle: () => toggleCompare(filtered[0].id) }} />
              </div>
            )}
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence initial={false} mode="popLayout">
                {(featured ? filtered.slice(1) : filtered).map((d, i) => (
                  <motion.div key={d.id} layout initial={{ opacity: 0, scale: 0.97, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.25, delay: Math.min(i, 8) * 0.03 }}>
                    <DestinationCard destination={d} extras={extrasFor(d)}
                      compare={{ selected: compare.includes(d.id), disabled: compare.length >= 3, onToggle: () => toggleCompare(d.id) }} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}

        {filtered.length > 0 && (
          <div className="mt-10 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-5 justify-between" style={{ background: `linear-gradient(135deg,${WINE},#3A0A0A)` }}>
            <div>
              <h2 className="text-xl font-bold" style={{ color: "#F5E6C8", fontFamily: "var(--font-display)" }}>Vous hésitez entre plusieurs villes ?</h2>
              <p className="text-sm mt-1" style={{ color: "rgba(245,230,200,.7)" }}>Le planificateur compose un programme jour par jour avec les destinations de votre choix.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={planHref(filtered.slice(0, 3))} className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold" style={{ background: GOLD, color: WINE }}>
                <Sparkles size={15} /> Itinéraire avec {filtered.length > 3 ? "les 3 premières" : filtered.length > 1 ? "ces destinations" : filtered[0].name}
              </Link>
              <Link href="/explorer/categories" className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border" style={{ borderColor: "rgba(201,162,39,.4)", color: "#F5E6C8" }}>
                Par catégorie <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* ── Barre de comparaison ── */}
      <AnimatePresence>
        {compared.length > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[95] w-[min(680px,calc(100vw-2rem))] rounded-2xl p-3 flex items-center gap-3 shadow-2xl"
            style={{ background: WINE, border: "1px solid rgba(201,162,39,.45)" }} role="region" aria-label="Comparaison">
            <div className="flex -space-x-2">
              {compared.map((d) => <img key={d.id} src={thumb(d.image)} alt={d.name} className="w-10 h-10 rounded-full object-cover border-2" style={{ borderColor: WINE }} />)}
            </div>
            <p className="flex-1 text-xs sm:text-sm min-w-0 truncate" style={{ color: "#F5E6C8" }}>
              {compared.map((d) => d.name.split(" & ")[0]).join(", ")} <span className="opacity-60">({compared.length}/3)</span>
            </p>
            <button type="button" onClick={() => setCompareOpen(true)} disabled={compared.length < 2}
              className="px-3 py-2 rounded-xl text-xs font-bold disabled:opacity-40" style={{ background: GOLD, color: WINE }}>
              Comparer
            </button>
            <Link href={planHref(compared)} className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border" style={{ borderColor: "rgba(201,162,39,.45)", color: "#F5E6C8" }}>
              <Sparkles size={12} /> Itinéraire
            </Link>
            <button type="button" onClick={() => setCompare([])} className="p-1.5" style={{ color: "rgba(245,230,200,.7)" }} aria-label="Vider la comparaison"><X size={15} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {compareOpen && compared.length >= 2 && (
        <CompareDialog items={compared} onClose={() => setCompareOpen(false)} planHref={planHref(compared)} departCity={departCity} />
      )}
    </div>
  );
}

function CompareDialog({ items, onClose, planHref, departCity }: {
  items: ExplorerDestination[]; onClose: () => void; planHref: string; departCity?: (typeof ARRIVAL_CITIES)[number];
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);

  const rows: [string, (d: ExplorerDestination) => React.ReactNode][] = [
    ["Région", (d) => d.region],
    ["Note", (d) => `★ ${d.rating} (${d.reviewCount.toLocaleString("fr-FR")} avis)`],
    ["Meilleure saison", (d) => d.bestSeason],
    ["Climat", (d) => `${d.weather.temp}°C · ${d.weather.condition}`],
    ["Hébergement", (d) => (d.minPrice != null ? `dès ${d.minPrice.toLocaleString("fr-FR")} MAD / nuit` : "—")],
    ["Activités", (d) => d.activitiesCount || "—"],
    ["Visites 360°", (d) => d.toursCount || "—"],
    ["UNESCO", (d) => (d.unesco ? "Oui" : "Non")],
    ["Accès", (d) => d.practicalInfo.transport],
    ...(departCity ? [[`Depuis ${departCity.name}`, (d: ExplorerDestination) => roadEstimate(departCity, d.coordinates).label]] as [string, (d: ExplorerDestination) => React.ReactNode][] : []),
    ["Incontournables", (d) => d.highlights.slice(0, 4).join(", ")],
  ];

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Comparaison des destinations" className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-auto">
        <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b z-10" style={{ borderColor: "#EDE4D6" }}>
          <h2 className="font-black text-lg" style={{ color: WINE, fontFamily: "var(--font-display)" }}>Comparer {items.length} destinations</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[#F7F2EB]" aria-label="Fermer"><X size={16} /></button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="w-36" />
              {items.map((d) => (
                <th key={d.id} className="p-3 text-left align-bottom">
                  <img src={thumb(d.image)} alt="" className="w-full h-28 object-cover rounded-xl mb-2" />
                  <Link href={`/explorer/destinations/${d.slug}`} className="font-bold hover:underline" style={{ color: WINE, fontFamily: "var(--font-display)" }}>{d.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, fn], i) => (
              <tr key={label} style={{ background: i % 2 ? "white" : "#FAF7F2" }}>
                <th scope="row" className="px-4 py-2.5 text-left text-xs font-bold uppercase tracking-wide align-top" style={{ color: "#897869" }}>{label}</th>
                {items.map((d) => <td key={d.id} className="px-3 py-2.5 align-top" style={{ color: "#2A1A10" }}>{fn(d)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-6 py-4 flex justify-end gap-2 border-t" style={{ borderColor: "#EDE4D6" }}>
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl text-sm border" style={{ borderColor: "#DDD0BC" }}>Fermer</button>
          <Link href={planHref} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold" style={{ background: GOLD, color: WINE }}>
            <Sparkles size={14} /> Créer un itinéraire avec ces destinations
          </Link>
        </div>
      </div>
    </div>
  );
}
