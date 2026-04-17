"use client";
import { useState } from "react";
import { Search, Plus, Play, Edit2, Trash2, Mic, MoreVertical, Clock, Headphones } from "lucide-react";

const PODCASTS = [
  { id: "p1", title: "Les Soufis de Fès — Mystique & Sagesse",       host: "Malika Tamdy",     duration: "48 min",  episode: 12, plays: 8420,  published: "10 Avr 2026", status: "publié" },
  { id: "p2", title: "Artisans du Zellige — L'art de la mosaïque",   host: "Karim Benali",     duration: "35 min",  episode: 8,  plays: 5280,  published: "03 Avr 2026", status: "publié" },
  { id: "p3", title: "La Route des Épices — Marrakech au crépuscule", host: "Safae Laakili",    duration: "52 min",  episode: 15, plays: 12100, published: "28 Mar 2026", status: "publié" },
  { id: "p4", title: "Nomades du Sahara — Vie entre deux dunes",      host: "Ahmed Fadili",     duration: "41 min",  episode: 5,  plays: 3890,  published: "21 Mar 2026", status: "publié" },
  { id: "p5", title: "Cuisine berbère — Recettes de nos grands-mères",host: "Fatima Bousaid",   duration: "28 min",  episode: 21, plays: 18200, published: "14 Mar 2026", status: "publié" },
  { id: "p6", title: "Fès 2030 — Ville patrimoine à l'horizon mondial",host: "Malika Tamdy",   duration: "—",       episode: 1,  plays: 0,     published: "—",           status: "brouillon" },
];

const SERIES = [
  { title: "Maroc Profond",       episodes: 15, subscribers: 4820, color: "#9B2419" },
  { title: "Artisans d'Exception", episodes: 8, subscribers: 2940, color: "#C49A3C" },
  { title: "Routes & Légendes",   episodes: 12, subscribers: 3610, color: "#1E6B5A" },
];

export default function AdminPodcasts() {
  const [search, setSearch] = useState("");
  const [menu, setMenu]     = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const filtered = PODCASTS.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.host.toLowerCase().includes(search.toLowerCase())
  );

  const totalPlays = PODCASTS.reduce((s, p) => s + p.plays, 0);

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Podcasts</h1>
          <p className="text-pierre text-sm mt-0.5">{PODCASTS.length} épisodes sur la plateforme</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-rouge text-xs py-2 px-4">
          <Plus size={13} /> Nouvel épisode
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Épisodes",       value: PODCASTS.length,                              color: "#9B2419" },
          { label: "Écoutes totales", value: `${(totalPlays/1000).toFixed(1)}k`,          color: "#C49A3C" },
          { label: "Séries",         value: SERIES.length,                                color: "#1E6B5A" },
          { label: "Abonnés",        value: `${(SERIES.reduce((s,r)=>s+r.subscribers,0)/1000).toFixed(1)}k`, color: "#2563EB" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl px-4 py-3 border border-pierre-200/60" style={{ boxShadow: "0 1px 4px rgba(25,18,8,.05)" }}>
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
            <div className="text-pierre text-xs mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Episodes table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="p-4 border-b border-pierre-100">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: "#F2F0EC", border: "1px solid #DDD0BC" }}>
              <Search size={14} className="text-pierre flex-shrink-0" />
              <input
                type="text"
                placeholder="Titre, hôte..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full"
              />
            </div>
          </div>

          <div className="divide-y divide-pierre-100">
            {filtered.map((p) => (
              <div key={p.id} className="flex items-center gap-4 px-4 py-3.5 hover:bg-pierre-50 transition-colors">
                {/* Play button */}
                <button className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: p.status === "brouillon" ? "#F4F4F2" : "#FEF1EF" }}>
                  <Play size={13} style={{ color: p.status === "brouillon" ? "#897869" : "#9B2419" }} fill={p.status === "brouillon" ? "#897869" : "#9B2419"} />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-encre text-sm truncate">{p.title}</div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-pierre">{p.host}</span>
                    <span className="flex items-center gap-0.5 text-xs text-pierre">
                      <Clock size={9} /> {p.duration}
                    </span>
                    {p.plays > 0 && (
                      <span className="flex items-center gap-0.5 text-xs text-pierre">
                        <Headphones size={9} /> {p.plays.toLocaleString("fr-FR")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full hidden sm:inline"
                    style={p.status === "publié"
                      ? { background: "#E6F3F0", color: "#1E6B5A" }
                      : { background: "#F4F4F2", color: "#897869" }
                    }
                  >
                    {p.status === "publié" ? "Publié" : "Brouillon"}
                  </span>
                  <div className="relative">
                    <button onClick={() => setMenu(menu === p.id ? null : p.id)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors">
                      <MoreVertical size={14} />
                    </button>
                    {menu === p.id && (
                      <div className="absolute right-0 top-8 w-40 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10" onMouseLeave={() => setMenu(null)}>
                        <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-brun-700 hover:bg-pierre-100 transition-colors"><Edit2 size={11} /> Modifier</button>
                        <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-brun-700 hover:bg-pierre-100 transition-colors"><Play size={11} /> Publier</button>
                        <div className="my-1 border-t border-pierre-100" />
                        <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-rouge hover:bg-rouge/8 transition-colors"><Trash2 size={11} /> Supprimer</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Series sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-encre text-sm">Séries</h3>
              <button className="text-xs text-rouge font-semibold">+ Nouvelle</button>
            </div>
            <div className="space-y-3">
              {SERIES.map(({ title, episodes, subscribers, color }) => (
                <div key={title} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "#FAF8F4" }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}18` }}>
                    <Mic size={14} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-encre truncate">{title}</div>
                    <div className="text-xs text-pierre">{episodes} ép. · {subscribers.toLocaleString("fr-FR")} abonnés</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top episode */}
          <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
            <h3 className="font-bold text-encre text-sm mb-3">Épisode vedette</h3>
            <div className="rounded-xl p-4" style={{ background: "linear-gradient(135deg,#191208,#2C1A10)" }}>
              <div className="text-[10px] font-bold text-or uppercase tracking-wider mb-2">🎙 Top écoutes</div>
              <div className="text-sm font-bold text-white leading-snug">Cuisine berbère — Recettes de nos grands-mères</div>
              <div className="text-xs text-pierre-200 mt-1">Fatima Bousaid · 28 min</div>
              <div className="flex items-center gap-1.5 mt-3 text-xs text-or font-semibold">
                <Headphones size={12} /> 18 200 écoutes
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-encre/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <h2 className="text-lg font-bold text-encre mb-5" style={{ fontFamily: "var(--font-display)" }}>Nouvel épisode</h2>
            <div className="space-y-4">
              {[
                { label: "Titre",         placeholder: "Ex: Les Soufis de Fès" },
                { label: "Hôte",          placeholder: "Nom du présentateur" },
                { label: "Série",         placeholder: "Maroc Profond..." },
                { label: "Description",   placeholder: "Résumé de l'épisode...", area: true },
              ].map(({ label, placeholder, area }) => (
                <div key={label}>
                  <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">{label}</label>
                  {area ? (
                    <textarea placeholder={placeholder} rows={3} className="w-full px-3 py-2.5 rounded-xl text-sm text-brun-700 outline-none resize-none border border-pierre-200 focus:border-rouge/40 transition-colors" />
                  ) : (
                    <input type="text" placeholder={placeholder} className="w-full px-3 py-2.5 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 focus:border-rouge/40 transition-colors" />
                  )}
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">Fichier audio</label>
                <div className="border-2 border-dashed border-pierre-200 rounded-xl p-5 text-center hover:border-rouge/30 transition-colors cursor-pointer">
                  <Mic size={18} className="text-pierre mx-auto mb-1.5" />
                  <p className="text-xs text-pierre">Glissez un fichier MP3 ou <span className="text-rouge font-semibold">parcourir</span></p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-pierre-200 text-pierre text-sm font-medium hover:bg-pierre-100 transition-colors">Annuler</button>
              <button className="flex-1 btn btn-rouge py-2.5">Publier l'épisode</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
