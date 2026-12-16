"use client";
import { useEffect, useMemo, useState } from "react";
import { Hotel, Star, MapPin, Filter, Search, X } from "lucide-react";
import { BookButton } from "@/components/booking/BookingModal";
import { FavoriteButton } from "@/components/ui/Actions";
import type { Accommodation, Destination } from "@/lib/types";

const TYPES: { v: string; l: string }[] = [
  { v: "", l: "Tout" }, { v: "riad", l: "Riad" }, { v: "hotel", l: "Hôtel" }, { v: "guesthouse", l: "Maison d'hôtes" }, { v: "auberge", l: "Auberge" },
];
const PRICES: { l: string; min: number; max: number }[] = [
  { l: "< 300 MAD", min: 0, max: 300 }, { l: "300-800 MAD", min: 300, max: 800 }, { l: "800-2000 MAD", min: 800, max: 2000 }, { l: "2000+ MAD", min: 2000, max: 1e9 },
];
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function AccommodationsBrowser({ accommodations, destinations }: { accommodations: Accommodation[]; destinations: Destination[] }) {
  const [dest, setDest] = useState("");
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [prices, setPrices] = useState<number[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState("reco");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ(p.get("q") ?? "");
    setDest(p.get("destination") ?? "");
  }, []);

  const results = useMemo(() => {
    const d = destinations.find((x) => x.slug === dest);
    const list = accommodations.filter((a) =>
      (!d || a.destinationId === d.id) &&
      (!type || a.type === type) &&
      (!prices.length || prices.some((i) => a.pricePerNight >= PRICES[i].min && a.pricePerNight < PRICES[i].max)) &&
      a.rating >= minRating &&
      (!q || norm(`${a.name} ${a.location} ${a.features.join(" ")}`).includes(norm(q))));
    const sorted = [...list];
    if (sort === "asc") sorted.sort((a, b) => a.pricePerNight - b.pricePerNight);
    if (sort === "desc") sorted.sort((a, b) => b.pricePerNight - a.pricePerNight);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    if (sort === "reco") sorted.sort((a, b) => b.rating * Math.log10(b.reviewCount + 10) - a.rating * Math.log10(a.reviewCount + 10));
    return sorted;
  }, [accommodations, destinations, dest, type, prices, minRating, q, sort]);

  const reset = () => { setDest(""); setQ(""); setType(""); setPrices([]); setMinRating(0); };
  const active = dest || q || type || prices.length || minRating;
  const destName = (id: string) => destinations.find((d) => d.id === id)?.name ?? "";

  return (
    <div className="min-h-screen bg-cream pt-16">
      <div className="py-12 zellige-bg-dark" style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-black mb-3" style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}>
            <Hotel size={32} className="inline mr-3" style={{ color: "#C9A227" }} />
            Hébergements
          </h1>
          <p className="text-lg mb-8" style={{ color: "rgba(245,230,200,.6)" }}>
            Riads de charme, hôtels 5 étoiles, maisons d&apos;hôtes authentiques — trouvez votre nid marocain.
          </p>
          <form onSubmit={(e) => e.preventDefault()} className="bg-white rounded-2xl p-3 flex flex-col md:flex-row gap-3 shadow-moroccan-lg">
            <div className="flex items-center gap-2 flex-1 px-3">
              <MapPin size={18} className="text-moroccan-400" />
              <select value={dest} onChange={(e) => setDest(e.target.value)} className="flex-1 py-2 text-moroccan-800 outline-none text-sm bg-transparent" aria-label="Destination">
                <option value="">Toutes les destinations</option>
                {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
              </select>
            </div>
            <div className="w-px bg-moroccan-200 hidden md:block" />
            <div className="flex items-center gap-2 flex-1 px-3">
              <Search size={16} className="text-moroccan-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, quartier, équipement (piscine, spa…)" className="flex-1 py-2 text-moroccan-800 outline-none text-sm bg-transparent" />
            </div>
            <button type="submit" className="btn-primary px-6 py-2.5 text-sm"><Search size={16} /> {results.length} résultat{results.length > 1 ? "s" : ""}</button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl p-5 border border-moroccan-200 mb-4">
              <h3 className="font-bold text-moroccan-800 mb-4 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2"><Filter size={15} /> Filtres</span>
                {active ? <button onClick={reset} className="text-xs font-medium text-primary flex items-center gap-1"><X size={11} /> Effacer</button> : null}
              </h3>
              <div className="mb-5">
                <p className="text-moroccan-600 text-xs font-semibold uppercase tracking-wide mb-2">Type</p>
                <div className="space-y-2">
                  {TYPES.map((t) => (
                    <label key={t.v} className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer hover:text-primary">
                      <input type="radio" name="type" className="accent-primary" checked={type === t.v} onChange={() => setType(t.v)} />
                      {t.l} <span className="ml-auto text-xs text-moroccan-400">{accommodations.filter((a) => !t.v || a.type === t.v).length}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="mb-5">
                <p className="text-moroccan-600 text-xs font-semibold uppercase tracking-wide mb-2">Prix / nuit</p>
                <div className="space-y-2">
                  {PRICES.map((r, i) => (
                    <label key={r.l} className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer hover:text-primary">
                      <input type="checkbox" className="accent-primary" checked={prices.includes(i)} onChange={(e) => setPrices((p) => (e.target.checked ? [...p, i] : p.filter((x) => x !== i)))} />
                      {r.l}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-moroccan-600 text-xs font-semibold uppercase tracking-wide mb-2">Note minimum</p>
                <div className="flex gap-1">
                  {[3, 4, 4.5, 4.8].map((r) => (
                    <button key={r} onClick={() => setMinRating(minRating === r ? 0 : r)} className={`flex items-center gap-0.5 px-2 py-1.5 rounded-lg text-xs transition-colors ${minRating === r ? "bg-primary text-white" : "bg-moroccan-100 text-moroccan-700 hover:bg-primary hover:text-white"}`}>
                      <Star size={10} className="fill-current" />{r}+
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-2xl p-4 text-white" style={{ background: "linear-gradient(135deg, #1A6B5A, #0D4A3D)" }}>
              <div className="text-lg mb-1">🏆</div>
              <h4 className="font-bold text-sm mb-1">Annulation gratuite</h4>
              <p className="text-white/75 text-xs">Jusqu&apos;à 48 h avant l&apos;arrivée, depuis votre espace voyageur.</p>
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-moroccan-600 text-sm"><span className="font-semibold text-moroccan-800">{results.length}</span> hébergement{results.length > 1 ? "s" : ""} disponible{results.length > 1 ? "s" : ""}</p>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 rounded-xl border border-moroccan-200 text-sm text-moroccan-600 outline-none bg-white" aria-label="Trier">
                <option value="reco">Trier : Recommandés</option>
                <option value="asc">Prix croissant</option>
                <option value="desc">Prix décroissant</option>
                <option value="rating">Meilleures notes</option>
              </select>
            </div>

            {results.length === 0 ? (
              <div className="bg-white rounded-2xl border border-moroccan-200 p-10 text-center">
                <p className="text-moroccan-700 font-semibold">Aucun hébergement ne correspond à vos critères.</p>
                <button onClick={reset} className="mt-3 text-sm text-primary font-semibold">Réinitialiser les filtres</button>
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((acc) => (
                  <div key={acc.id} className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200 flex flex-col sm:flex-row">
                    <div className="relative w-full sm:w-64 h-52 sm:h-auto overflow-hidden flex-shrink-0">
                      <img src={acc.image} alt={acc.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                      <FavoriteButton targetType="accommodation" targetId={acc.id} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-moroccan-600" />
                    </div>
                    <div className="flex-1 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-bold text-moroccan-800 text-lg">{acc.name}</h3>
                          <span className="px-2.5 py-1 bg-moroccan-100 text-moroccan-600 text-xs font-medium rounded-full capitalize flex-shrink-0">{TYPES.find((t) => t.v === acc.type)?.l ?? acc.type}</span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex">{[1, 2, 3, 4, 5].map((s) => <Star key={s} size={13} className={s <= Math.floor(acc.rating) ? "text-ochre fill-current" : "text-moroccan-200 fill-current"} />)}</div>
                          <span className="font-semibold text-moroccan-800 text-sm">{acc.rating}</span>
                          <span className="text-moroccan-600 text-sm">({acc.reviewCount.toLocaleString("fr-FR")} avis)</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-moroccan-600 text-sm mb-3"><MapPin size={13} className="text-primary" />{acc.location}{destName(acc.destinationId) && ` · ${destName(acc.destinationId)}`}</div>
                        <div className="flex flex-wrap gap-2">
                          {acc.features.slice(0, 5).map((f) => <span key={f} className="px-2.5 py-1 bg-sand-light text-moroccan-600 text-xs rounded-full">{f}</span>)}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-moroccan-200">
                        <div>
                          <span className="text-2xl font-black text-moroccan-black">{acc.pricePerNight.toLocaleString("fr-FR")}</span>
                          <span className="text-moroccan-600 text-sm ml-1">MAD / nuit</span>
                          <div className="text-moroccan-600/60 text-xs">≈ {Math.round(acc.pricePerNight / 10.8)} EUR</div>
                        </div>
                        <BookButton className="btn-primary text-sm px-5 py-2.5" target={{ type: "hebergement", itemId: acc.id, itemName: acc.name, unitPrice: acc.pricePerNight, subtitle: acc.location, image: acc.image }}>
                          Réserver
                        </BookButton>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
