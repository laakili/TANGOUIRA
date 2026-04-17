"use client";
import { useState } from "react";
import { virtualTours } from "@/lib/data";
import { Search, Plus, Eye, Edit2, Trash2, Play, MapPin, MoreVertical, Video } from "lucide-react";

const CITIES = ["Toutes", ...Array.from(new Set(virtualTours.map((t) => t.destinationName)))];
const TYPES  = ["Tous", "Mosquée", "Médina", "Palais", "Marché", "Nature", "Musée"];

export default function AdminTours() {
  const [search, setSearch] = useState("");
  const [city, setCity]     = useState("Toutes");
  const [menu, setMenu]     = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const filtered = virtualTours.filter((t) => {
    const q = search.toLowerCase();
    return (
      (city === "Toutes" || t.destinationName === city) &&
      t.title.toLowerCase().includes(q)
    );
  });

  const totalViews = virtualTours.reduce((s, t) => s + t.viewCount, 0);

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Visites 360°</h1>
          <p className="text-pierre text-sm mt-0.5">{virtualTours.length} visites virtuelles disponibles</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-rouge text-xs py-2 px-4">
          <Plus size={13} /> Ajouter une visite
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total",         value: virtualTours.length,                                   color: "#9B2419" },
          { label: "Publiées",      value: virtualTours.length,                                   color: "#1E6B5A" },
          { label: "Vues totales",  value: `${(totalViews / 1000).toFixed(1)}k`,                  color: "#C49A3C" },
          { label: "Vues / visite", value: `${(totalViews / virtualTours.length / 1000).toFixed(1)}k`, color: "#2563EB" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl px-4 py-3 border border-pierre-200/60" style={{ boxShadow: "0 1px 4px rgba(25,18,8,.05)" }}>
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
            <div className="text-pierre text-xs mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-pierre-200/60 p-4" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl" style={{ background: "#F2F0EC", border: "1px solid #DDD0BC" }}>
            <Search size={14} className="text-pierre flex-shrink-0" />
            <input
              type="text"
              placeholder="Nom de visite..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full"
            />
          </div>
          <select value={city} onChange={(e) => setCity(e.target.value)} className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl overflow-hidden border border-pierre-200/60 group" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
            {/* Thumbnail */}
            <div className="relative h-40 overflow-hidden">
              <img src={t.thumbnail} alt={t.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-encre/70 to-transparent" />
              {/* Play overlay */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "rgba(155,36,25,.85)", boxShadow: "0 0 0 3px rgba(255,255,255,.3)" }}>
                  <Play size={18} className="text-white ml-1" fill="white" />
                </div>
              </div>
              {/* Views badge */}
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ background: "rgba(25,18,8,.7)", backdropFilter: "blur(4px)" }}>
                <Eye size={9} /> {(t.viewCount / 1000).toFixed(1)}k
              </div>
              {/* Duration badge */}
              <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ background: "rgba(25,18,8,.7)", backdropFilter: "blur(4px)" }}>
                <Video size={9} /> {t.duration}
              </div>
            </div>

            {/* Info */}
            <div className="p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-encre text-sm leading-tight truncate">{t.title}</div>
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin size={10} className="text-rouge flex-shrink-0" />
                    <span className="text-xs text-pierre truncate">{t.destinationName}</span>
                  </div>
                </div>
                <div className="relative flex-shrink-0">
                  <button
                    onClick={() => setMenu(menu === t.id ? null : t.id)}
                    className="p-1 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors"
                  >
                    <MoreVertical size={14} />
                  </button>
                  {menu === t.id && (
                    <div
                      className="absolute right-0 top-7 w-40 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10"
                      onMouseLeave={() => setMenu(null)}
                    >
                      <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-brun-700 hover:bg-pierre-100 transition-colors"><Edit2 size={11} /> Modifier</button>
                      <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-brun-700 hover:bg-pierre-100 transition-colors"><Eye size={11} /> Prévisualiser</button>
                      <div className="my-1 border-t border-pierre-100" />
                      <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-rouge hover:bg-rouge/8 transition-colors"><Trash2 size={11} /> Supprimer</button>
                    </div>
                  )}
                </div>
              </div>

              {/* Type badges */}
              <div className="flex gap-1 mt-2.5 flex-wrap">
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-pierre-100 text-pierre font-medium">{t.type === "360_video" ? "Vidéo 360°" : "Photo 360°"}</span>
                {t.unesco && <span className="text-[9px] px-1.5 py-0.5 rounded-full font-medium" style={{ background: "#FDF8EE", color: "#C49A3C" }}>UNESCO</span>}
                {t.audioguide && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-pierre-100 text-pierre font-medium">🎧 Audio</span>}
              </div>

              {/* Status */}
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-pierre-100">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "#E6F3F0", color: "#1E6B5A" }}>Publié</span>
                <div className="flex gap-1.5">
                  <button className="p-1 rounded-lg text-pierre hover:text-rouge hover:bg-rouge/8 transition-colors"><Edit2 size={12} /></button>
                  <button className="p-1 rounded-lg text-pierre hover:text-rouge hover:bg-rouge/8 transition-colors"><Trash2 size={12} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-pierre">{filtered.length} visites</span>
        <div className="flex gap-1">
          {["←", "1", "→"].map((p, i) => (
            <button key={i} className={`w-7 h-7 rounded-lg text-xs font-medium ${p === "1" ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100"}`}>{p}</button>
          ))}
        </div>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-encre/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <h2 className="text-lg font-bold text-encre mb-5" style={{ fontFamily: "var(--font-display)" }}>Nouvelle visite 360°</h2>
            <div className="space-y-4">
              {[
                { label: "Titre de la visite", placeholder: "Ex: Mosquée Al-Qarawiyyin" },
                { label: "Destination", placeholder: "Fès" },
                { label: "Durée (min)", placeholder: "45" },
                { label: "URL de la vidéo 360°", placeholder: "https://..." },
              ].map(({ label, placeholder }) => (
                <div key={label}>
                  <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">{label}</label>
                  <input
                    type="text"
                    placeholder={placeholder}
                    className="w-full px-3 py-2.5 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 focus:border-rouge/40 transition-colors"
                  />
                </div>
              ))}
              {/* Thumbnail upload */}
              <div>
                <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">Vignette</label>
                <div className="border-2 border-dashed border-pierre-200 rounded-xl p-6 text-center hover:border-rouge/30 transition-colors cursor-pointer">
                  <Video size={20} className="text-pierre mx-auto mb-2" />
                  <p className="text-xs text-pierre">Glissez une image ou <span className="text-rouge font-semibold">parcourir</span></p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-pierre-200 text-pierre text-sm font-medium hover:bg-pierre-100 transition-colors">Annuler</button>
              <button className="flex-1 btn btn-rouge py-2.5">Créer la visite</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
