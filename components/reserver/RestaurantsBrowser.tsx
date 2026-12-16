"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Utensils, Star, MapPin, Clock, Search } from "lucide-react";
import { BookButton } from "@/components/booking/BookingModal";
import type { Restaurant, Destination } from "@/lib/types";

const CUISINES = ["Tout", "Marocain", "Poissons", "Fusion", "Végétarien", "International", "Berbère"];
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function RestaurantsBrowser({ restaurants, destinations }: { restaurants: Restaurant[]; destinations: Destination[] }) {
  const [cuisine, setCuisine] = useState("Tout");
  const [city, setCity] = useState("");
  const [q, setQ] = useState("");
  const [onlyBookable, setOnlyBookable] = useState(false);
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get("q") ?? ""); }, []);

  const cities = useMemo(() => [...new Set(restaurants.map((r) => r.city))].sort(), [restaurants]);
  const list = useMemo(() => restaurants.filter((r) =>
    (cuisine === "Tout" || r.cuisine.some((c) => norm(c).includes(norm(cuisine)))) && (!city || r.city === city) && (!onlyBookable || r.reservable) &&
    (!q || norm(`${r.name} ${r.city} ${r.category} ${r.cuisine.join(" ")} ${r.speciality}`).includes(norm(q)))
  ).sort((a, b) => b.rating - a.rating || b.reviews - a.reviews), [restaurants, cuisine, city, q, onlyBookable]);

  const citySlug = (c: string) => destinations.find((d) => norm(d.name).startsWith(norm(c)))?.slug;

  return (
    <div className="min-h-screen bg-cream pt-16">
      <div className="py-14" style={{ background: "linear-gradient(135deg, #C2703E 0%, #B01A14 100%)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Utensils size={18} className="text-white/80" />
            <span className="text-white/80 text-sm font-semibold uppercase tracking-widest">Gastronomie</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white mb-3" style={{ fontFamily: "var(--font-display)" }}>Restaurants & Tables</h1>
          <p className="text-white/70 text-lg mb-8">Tajine, couscous, pastilla — réservez les meilleures tables du Maroc.</p>
          <div className="max-w-xl mx-auto flex items-center gap-2 px-4 py-3 bg-white rounded-xl">
            <Search size={16} className="text-moroccan-400 flex-shrink-0" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Restaurant, cuisine, spécialité, ville..." className="flex-1 text-moroccan-800 outline-none text-sm" />
            <span className="text-xs text-moroccan-500">{list.length}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="flex gap-2 flex-wrap">
            {CUISINES.map((c) => (
              <button key={c} onClick={() => setCuisine(c)} className={`px-4 py-2 rounded-full text-sm border transition-all ${cuisine === c ? "text-white" : "border-moroccan-200 text-moroccan-600 hover:border-terracotta/40 hover:text-terracotta"}`} style={cuisine === c ? { background: "#C2703E", borderColor: "#C2703E" } : undefined}>{c}</button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer">
              <input type="checkbox" checked={onlyBookable} onChange={(e) => setOnlyBookable(e.target.checked)} className="accent-primary" /> Réservable en ligne
            </label>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="px-4 py-2 rounded-xl border border-moroccan-200 text-moroccan-600 text-sm bg-white outline-none" aria-label="Ville">
              <option value="">Toutes les villes</option>
              {cities.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {list.length === 0 ? <div className="bg-white rounded-2xl p-10 text-center border border-moroccan-200 text-moroccan-700">Aucune table ne correspond à votre recherche.</div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((resto) => (
              <div key={resto.id} className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200 flex flex-col" style={{ boxShadow: "0 4px 20px rgba(26, 20, 16, 0.08)" }}>
                <div className="relative h-48 overflow-hidden">
                  <img src={resto.image} alt={resto.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 text-moroccan-800 text-xs font-semibold rounded-full">{resto.category}</span>
                  <div className="absolute top-3 right-3 px-2.5 py-1 bg-black/50 backdrop-blur-sm rounded-full text-white text-xs font-bold">{resto.priceRange}</div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-moroccan-800 mb-1">{resto.name}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-moroccan-600 text-xs mb-3">
                    <span className="flex items-center gap-1"><Star size={11} className="text-ochre fill-current" />{resto.rating} ({resto.reviews.toLocaleString("fr-FR")})</span>
                    <span className="flex items-center gap-1"><MapPin size={11} />{resto.city}</span>
                    <span className="flex items-center gap-1"><Clock size={11} />{resto.openHours}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {resto.cuisine.map((c) => <span key={c} className="px-2 py-0.5 bg-terracotta/10 text-terracotta text-[10px] font-medium rounded-full">{c}</span>)}
                  </div>
                  <p className="text-moroccan-600 text-xs mb-1 italic">✨ {resto.speciality}</p>
                  {resto.address && <p className="text-moroccan-500 text-[11px] mb-4">{resto.address} · ~{resto.avgPrice} MAD / pers.</p>}
                  <div className="flex items-center justify-between mt-auto">
                    {citySlug(resto.city) ? <Link href={`/explorer/destinations/${citySlug(resto.city)}`} className="text-primary text-xs font-medium hover:underline">Découvrir {resto.city}</Link> : <span />}
                    {resto.reservable ? (
                      <BookButton className="btn-primary px-4 py-2 rounded-xl text-xs font-semibold" target={{ type: "restaurant", itemId: resto.id, itemName: resto.name, unitPrice: resto.avgPrice, subtitle: `${resto.city} · ${resto.openHours}`, image: resto.image, maxGuests: 12 }}>Réserver</BookButton>
                    ) : <span className="px-4 py-2 rounded-xl text-xs font-semibold bg-moroccan-100 text-moroccan-600">Sans réservation</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
