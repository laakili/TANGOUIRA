"use client";
import { useState } from "react";
import { Plus, Edit2, Trash2, Eye, MoreVertical, Trophy, Ticket, Star, Users, MapPin, Calendar } from "lucide-react";

const EVENTS = [
  { id: "e1", title: "Journée portes ouvertes — Stade Ibn Battouta",         city: "Tanger",     date: "15 Juin 2030",  capacity: 5000, registered: 3820, status: "ouvert",  cover: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=120&h=80&fit=crop" },
  { id: "e2", title: "Fan Zone Officielle — Place Jemaa el-Fna",             city: "Marrakech",  date: "10 Juil 2030",  capacity: 20000,registered: 18400,status: "ouvert",  cover: "https://images.unsplash.com/photo-1489392191049-fc10c97e64b6?w=120&h=80&fit=crop" },
  { id: "e3", title: "Soirée cultura marocaine — Médina de Fès",             city: "Fès",        date: "22 Juil 2030",  capacity: 3000, registered: 2100, status: "ouvert",  cover: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=120&h=80&fit=crop" },
  { id: "e4", title: "Pèlerinage sportif — Cascades d'Ouzoud",               city: "Azilal",     date: "28 Juil 2030",  capacity: 800,  registered: 800,  status: "complet", cover: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=120&h=80&fit=crop" },
  { id: "e5", title: "Grande Finale — Fanfare & Concert National",            city: "Rabat",      date: "19 Aoû 2030",   capacity: 50000,registered: 0,    status: "draft",   cover: "" },
];

const PACKAGES = [
  { name: "Pack Découverte",  price: "8 900 MAD",  includes: ["3 nuits Riad", "Visite guidée Médina", "Billet Fan Zone", "Transfer"], sold: 142, color: "#C49A3C" },
  { name: "Pack Immersion",   price: "14 500 MAD", includes: ["5 nuits hôtel 4★", "2 excursions", "2 billets Fan Zone", "Guide perso", "Transfer + VTC"], sold: 87, color: "#9B2419" },
  { name: "Pack Prestige",    price: "28 000 MAD", includes: ["7 nuits Riad luxe", "Expériences privées", "Billets VIP", "Chef à domicile", "Conciergerie 24/7"], sold: 23, color: "#1E6B5A" },
];

const statusStyle: Record<string, { bg: string; color: string }> = {
  ouvert:  { bg: "#E6F3F0", color: "#1E6B5A" },
  complet: { bg: "#FEF1EF", color: "#9B2419" },
  draft:   { bg: "#F4F4F2", color: "#897869" },
};

export default function AdminFanExperience() {
  const [menu, setMenu] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const totalRegistered = EVENTS.reduce((s, e) => s + e.registered, 0);

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Fan Zone 2030</h1>
          <p className="text-pierre text-sm mt-0.5">Expériences & événements pour la Coupe du Monde</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-rouge text-xs py-2 px-4">
          <Plus size={13} /> Nouvel événement
        </button>
      </div>

      {/* Countdown banner */}
      <div className="rounded-2xl p-5 flex items-center gap-6 overflow-hidden relative" style={{ background: "linear-gradient(135deg,#191208 0%,#9B2419 60%,#C49A3C 100%)" }}>
        <div className="absolute inset-0 opacity-10">
          <div style={{ backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(255,255,255,.05) 20px, rgba(255,255,255,.05) 40px)" }} className="w-full h-full" />
        </div>
        <Trophy size={40} className="text-or flex-shrink-0 relative" />
        <div className="relative">
          <div className="text-white font-black text-lg" style={{ fontFamily: "var(--font-display)" }}>
            Coupe du Monde Maroc · Espagne · Portugal
          </div>
          <div className="text-or text-sm mt-0.5">11 juin — 19 août 2030 · Compte à rebours actif</div>
        </div>
        <div className="ml-auto flex gap-4 relative">
          {[{ n: "4", l: "ans" }, { n: "2", l: "mois" }, { n: "27", l: "jours" }].map(({ n, l }) => (
            <div key={l} className="text-center">
              <div className="text-3xl font-black text-white">{n}</div>
              <div className="text-[10px] text-or uppercase tracking-wide">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Événements",   value: EVENTS.length,                                 color: "#9B2419" },
          { label: "Inscrits",     value: totalRegistered.toLocaleString("fr-FR"),        color: "#1E6B5A" },
          { label: "Packages",     value: PACKAGES.length,                               color: "#C49A3C" },
          { label: "Packs vendus", value: PACKAGES.reduce((s,p)=>s+p.sold,0),            color: "#2563EB" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl px-4 py-3 border border-pierre-200/60" style={{ boxShadow: "0 1px 4px rgba(25,18,8,.05)" }}>
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
            <div className="text-pierre text-xs mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Events table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="px-5 py-4 border-b border-pierre-100">
            <h3 className="font-bold text-encre text-sm">Événements Fan Zone</h3>
          </div>
          <div className="divide-y divide-pierre-100">
            {EVENTS.map((e) => {
              const st = statusStyle[e.status] || statusStyle.draft;
              const pct = e.capacity > 0 ? Math.round((e.registered / e.capacity) * 100) : 0;
              return (
                <div key={e.id} className="flex items-center gap-3 px-4 py-3.5 hover:bg-pierre-50 transition-colors">
                  {e.cover ? (
                    <img src={e.cover} alt={e.title} className="w-14 h-10 object-cover rounded-lg flex-shrink-0" />
                  ) : (
                    <div className="w-14 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#F4F4F2" }}>
                      <Trophy size={16} className="text-pierre" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-encre text-sm truncate">{e.title}</div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-0.5 text-xs text-pierre"><MapPin size={9} />{e.city}</span>
                      <span className="flex items-center gap-0.5 text-xs text-pierre"><Calendar size={9} />{e.date}</span>
                    </div>
                    {/* Capacity bar */}
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 h-1 rounded-full bg-pierre-100">
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: pct >= 100 ? "#9B2419" : pct > 70 ? "#C49A3C" : "#1E6B5A" }} />
                      </div>
                      <span className="text-[10px] text-pierre flex-shrink-0">{e.registered.toLocaleString("fr-FR")}/{e.capacity.toLocaleString("fr-FR")}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize hidden sm:inline" style={{ background: st.bg, color: st.color }}>{e.status}</span>
                    <div className="relative">
                      <button onClick={() => setMenu(menu === e.id ? null : e.id)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors">
                        <MoreVertical size={14} />
                      </button>
                      {menu === e.id && (
                        <div className="absolute right-0 top-8 w-40 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10" onMouseLeave={() => setMenu(null)}>
                          <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-brun-700 hover:bg-pierre-100 transition-colors"><Edit2 size={11} /> Modifier</button>
                          <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-brun-700 hover:bg-pierre-100 transition-colors"><Eye size={11} /> Aperçu</button>
                          <div className="my-1 border-t border-pierre-100" />
                          <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-rouge hover:bg-rouge/8 transition-colors"><Trash2 size={11} /> Supprimer</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Packages sidebar */}
        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-pierre-100">
            <h3 className="font-bold text-encre text-sm">Packages voyage</h3>
            <Ticket size={15} className="text-pierre" />
          </div>
          <div className="p-4 space-y-3">
            {PACKAGES.map(({ name, price, includes, sold, color }) => (
              <div key={name} className="rounded-xl p-4 border border-pierre-200/60">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-bold text-encre text-sm">{name}</div>
                  <div className="text-sm font-black" style={{ color }}>{price}</div>
                </div>
                <ul className="space-y-1 mb-3">
                  {includes.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-center gap-1.5 text-xs text-pierre">
                      <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: color }} />
                      {item}
                    </li>
                  ))}
                  {includes.length > 3 && <li className="text-xs text-pierre pl-2.5">+{includes.length - 3} autres...</li>}
                </ul>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-pierre">
                    <Users size={10} /> {sold} vendus
                  </div>
                  <button className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ background: `${color}18`, color }}>
                    <Edit2 size={9} className="inline mr-1" />Modifier
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-encre/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <h2 className="text-lg font-bold text-encre mb-5" style={{ fontFamily: "var(--font-display)" }}>Nouvel événement Fan Zone</h2>
            <div className="space-y-4">
              {[
                { label: "Titre",          placeholder: "Nom de l'événement" },
                { label: "Ville",          placeholder: "Marrakech, Fès..." },
                { label: "Date",           placeholder: "15 Juin 2030" },
                { label: "Capacité",       placeholder: "5 000" },
                { label: "Description",    placeholder: "Décrivez l'événement...", area: true },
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
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-pierre-200 text-pierre text-sm font-medium hover:bg-pierre-100 transition-colors">Annuler</button>
              <button className="flex-1 btn btn-rouge py-2.5">Créer l'événement</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
