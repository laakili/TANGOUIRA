"use client";
import { useState } from "react";
import { itineraries } from "@/lib/data";
import { Search, Plus, Star, Eye, Edit2, Trash2, MapPin, Clock, MoreVertical, Sparkles } from "lucide-react";

const DURATIONS = ["Toutes", "3-4 jours", "5-7 jours", "8-14 jours", "15+ jours"];
const THEMES    = ["Tous", "Culture", "Aventure", "Gastronomie", "Famille", "Luxe", "Nomade"];

export default function AdminItineraires() {
  const [search, setSearch] = useState("");
  const [menu, setMenu]     = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const filtered = itineraries.filter((it) =>
    it.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Itinéraires</h1>
          <p className="text-pierre text-sm mt-0.5">{itineraries.length} itinéraires sur la plateforme</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-rouge text-xs py-2 px-4">
          <Plus size={13} /> Créer un itinéraire
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total",       value: itineraries.length,                                                       color: "#9B2419" },
          { label: "IA générés",  value: itineraries.filter((i) => i.generatedByAI).length,                     color: "#C49A3C" },
          { label: "Note moy.",   value: (itineraries.reduce((s,i)=>s+i.rating,0)/itineraries.length).toFixed(1), color: "#1E6B5A" },
          { label: "Durée moy.",  value: `${Math.round(itineraries.reduce((s,i)=>s+i.days,0)/itineraries.length)}j`, color: "#2563EB" },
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
              placeholder="Titre d'itinéraire..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full"
            />
          </div>
          <select className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
            {DURATIONS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
            {THEMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Itinéraire</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Durée</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden sm:table-cell">Villes</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Note</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Intérêts</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Budget</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-pierre-100">
              {filtered.map((it) => (
                <tr key={it.id} className="hover:bg-pierre-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={it.image}
                        alt={it.title}
                        className="w-12 h-10 object-cover rounded-lg flex-shrink-0"
                      />
                      <div>
                        <div className="font-semibold text-encre flex items-center gap-1.5">
                          {it.title}
                          {it.generatedByAI && (
                            <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full font-bold" style={{ background: "#FDF8EE", color: "#C49A3C" }}>
                              <Sparkles size={8} /> IA
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-pierre mt-0.5 capitalize">{it.budget}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex items-center gap-1.5 text-pierre text-xs">
                      <Clock size={11} className="text-rouge" />
                      {it.days} jours
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <div className="flex gap-1 flex-wrap max-w-[160px]">
                      {it.destinations.slice(0, 3).map((c: string) => (
                        <span key={c} className="flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full bg-pierre-100 text-pierre font-medium">
                          <MapPin size={8} />{c}
                        </span>
                      ))}
                      {it.destinations.length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-pierre-100 text-pierre font-medium">+{it.destinations.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Star size={12} className="text-or fill-current" />
                      <span className="font-semibold text-encre text-sm">{it.rating}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex gap-1 flex-wrap max-w-[120px]">
                      {it.interests.slice(0, 2).map((interest: string) => (
                        <span key={interest} className="text-[10px] px-1.5 py-0.5 rounded-full bg-pierre-100 text-pierre font-medium">{interest}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: "#FDF8EE", color: "#C49A3C" }}>{it.budget}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "#E6F3F0", color: "#1E6B5A" }}>Publié</span>
                  </td>
                  <td className="px-4 py-3 text-right relative">
                    <button onClick={() => setMenu(menu === it.id ? null : it.id)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors">
                      <MoreVertical size={15} />
                    </button>
                    {menu === it.id && (
                      <div className="absolute right-4 top-10 w-40 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10" onMouseLeave={() => setMenu(null)}>
                        <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Edit2 size={12} /> Modifier</button>
                        <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Eye size={12} /> Aperçu</button>
                        <div className="my-1 border-t border-pierre-100" />
                        <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-rouge hover:bg-rouge/8 transition-colors"><Trash2 size={12} /> Supprimer</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-5 py-3 border-t border-pierre-100">
          <span className="text-xs text-pierre">{filtered.length} itinéraires</span>
          <div className="flex gap-1">
            {["←", "1", "→"].map((p, i) => (
              <button key={i} className={`w-7 h-7 rounded-lg text-xs font-medium ${p === "1" ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100"}`}>{p}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-encre/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <h2 className="text-lg font-bold text-encre mb-5" style={{ fontFamily: "var(--font-display)" }}>Nouvel itinéraire</h2>
            <div className="space-y-4">
              {[
                { label: "Titre",         placeholder: "Ex: Fès & Meknès Impériales" },
                { label: "Durée (jours)", placeholder: "7" },
                { label: "Thème",         placeholder: "Culture, Histoire..." },
                { label: "Prix / pers.",  placeholder: "4 500" },
                { label: "Description",   placeholder: "Décrivez l'itinéraire...", area: true },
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
              <div className="flex items-center gap-2">
                <input type="checkbox" className="accent-rouge" />
                <label className="text-sm text-brun-700">Généré par l'IA Tangouira</label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-pierre-200 text-pierre text-sm font-medium hover:bg-pierre-100 transition-colors">Annuler</button>
              <button className="flex-1 btn btn-rouge py-2.5">Créer l'itinéraire</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
