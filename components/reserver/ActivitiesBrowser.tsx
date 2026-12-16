"use client";
import { useEffect, useMemo, useState } from "react";
import { Activity, Star, MapPin, Clock, Users, Search } from "lucide-react";
import { BookButton } from "@/components/booking/BookingModal";
import type { ActivityItem } from "@/lib/types";

const CATS = ["Tout", "Aventure", "Gastronomie", "Désert", "Artisanat", "Sport", "Culture", "Bien-être"];
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function ActivitiesBrowser({ activities }: { activities: ActivityItem[] }) {
  const [cat, setCat] = useState("Tout");
  const [city, setCity] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("popular");
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get("q") ?? ""); }, []);

  const cities = useMemo(() => [...new Set(activities.map((a) => a.destination))].sort(), [activities]);
  const list = useMemo(() => {
    const r = activities.filter((a) => (cat === "Tout" || a.category === cat) && (!city || a.destination === city) &&
      (!q || norm(`${a.name} ${a.destination} ${a.category} ${a.highlights.join(" ")}`).includes(norm(q))));
    if (sort === "popular") r.sort((a, b) => b.reviews - a.reviews);
    if (sort === "asc") r.sort((a, b) => a.price - b.price);
    if (sort === "rating") r.sort((a, b) => b.rating - a.rating);
    return r;
  }, [activities, cat, city, q, sort]);

  return (
    <div className="min-h-screen bg-cream pt-16">
      <div className="py-12" style={{ background: "linear-gradient(135deg, #1A6B5A, #2C3E6B)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-black text-white mb-3" style={{ fontFamily: "var(--font-display)" }}>
            <Activity size={32} className="inline mr-3 text-ochre" />
            Activités & Excursions
          </h1>
          <p className="text-white/70 text-lg mb-8">Des expériences inoubliables avec des guides certifiés — aventure, culture, gastronomie et bien-être.</p>
          <div className="max-w-lg mx-auto flex items-center gap-2 px-4 py-3 bg-white rounded-xl">
            <Search size={16} className="text-moroccan-400" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une activité, une ville…" className="flex-1 text-moroccan-800 outline-none text-sm" />
            <span className="text-xs text-moroccan-500 whitespace-nowrap">{list.length} résultat{list.length > 1 ? "s" : ""}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {CATS.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-full text-sm border transition-all ${cat === c ? "bg-teal text-white border-teal" : "border-moroccan-200 text-moroccan-600 hover:border-teal/40 hover:text-teal"}`} style={cat === c ? { background: "#1A6B5A", borderColor: "#1A6B5A" } : undefined}>
              {c}
            </button>
          ))}
          <div className="ml-auto flex gap-2">
            <select value={city} onChange={(e) => setCity(e.target.value)} className="px-3 py-2 rounded-xl border border-moroccan-200 text-sm text-moroccan-600 bg-white outline-none" aria-label="Ville">
              <option value="">Toutes les villes</option>
              {cities.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 rounded-xl border border-moroccan-200 text-sm text-moroccan-600 bg-white outline-none" aria-label="Trier">
              <option value="popular">Populaires</option>
              <option value="rating">Mieux notées</option>
              <option value="asc">Prix croissant</option>
            </select>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-moroccan-200 text-moroccan-700">Aucune activité ne correspond.
            <button onClick={() => { setCat("Tout"); setCity(""); setQ(""); }} className="block mx-auto mt-2 text-sm text-primary font-semibold">Réinitialiser</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((act) => (
              <div key={act.id} className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200 flex flex-col" style={{ boxShadow: "0 4px 20px rgba(26, 20, 16, 0.08)" }}>
                <div className="relative h-48 overflow-hidden">
                  <img src={act.image} alt={act.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 text-moroccan-800 text-xs font-semibold rounded-full">{act.category}</span>
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 text-white text-xs font-medium"><Clock size={11} />{act.duration}</div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-moroccan-800 text-sm mb-2 line-clamp-2">{act.name}</h3>
                  {act.description && <p className="text-xs text-moroccan-600 mb-3 line-clamp-2">{act.description}</p>}
                  <div className="flex items-center gap-3 text-moroccan-600 text-xs mb-3">
                    <span className="flex items-center gap-1"><Star size={11} className="text-ochre fill-current" />{act.rating} ({act.reviews})</span>
                    <span className="flex items-center gap-1"><MapPin size={11} />{act.destination}</span>
                    <span className="flex items-center gap-1"><Users size={11} />Max {act.maxPeople}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {act.highlights.map((h) => <span key={h} className="px-2 py-0.5 bg-teal/10 text-teal text-[10px] font-medium rounded-full">✓ {h}</span>)}
                  </div>
                  <div className="flex items-center justify-between mt-auto">
                    <div><span className="text-xl font-black text-moroccan-black">{act.price}</span><span className="text-moroccan-600 text-sm ml-1">MAD / pers.</span></div>
                    <BookButton className="btn-primary text-xs px-4 py-2" target={{ type: "activite", itemId: act.id, itemName: act.name, unitPrice: act.price, subtitle: `${act.destination} · ${act.duration}`, image: act.image, maxGuests: act.maxPeople }}>Réserver</BookButton>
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
