"use client";
import { useState } from "react";
import { Search, Filter, MoreVertical, Eye, Edit2, CheckCircle, XCircle, Clock, Hotel, Activity, Utensils, Bus } from "lucide-react";

type Tab = "hebergements" | "activites" | "restaurants" | "transport";

const BOOKINGS: Record<Tab, Array<{
  id: string; client: string; item: string; date: string;
  checkin: string; checkout?: string; guests: number;
  total: string; status: "confirmé" | "en attente" | "annulé" | "terminé";
}>> = {
  hebergements: [
    { id: "#H001", client: "Sophie Martin",  item: "Riad Zitoun, Marrakech",           date: "12 Avr", checkin: "20 Avr", checkout: "25 Avr", guests: 2, total: "4 200 MAD", status: "confirmé" },
    { id: "#H002", client: "Jean-Paul L.",   item: "Dar Fès Médina, Fès",              date: "11 Avr", checkin: "18 Avr", checkout: "21 Avr", guests: 4, total: "7 800 MAD", status: "confirmé" },
    { id: "#H003", client: "Yuki Tanaka",    item: "Kasbah du Toubkal, Toubkal",       date: "10 Avr", checkin: "02 Mai", checkout: "05 Mai", guests: 2, total: "6 300 MAD", status: "en attente" },
    { id: "#H004", client: "Maria García",   item: "Palais Amani, Fès",                date: "09 Avr", checkin: "15 Avr", checkout: "17 Avr", guests: 2, total: "5 600 MAD", status: "terminé" },
    { id: "#H005", client: "Lena Dubois",    item: "Maison Nomade, Merzouga",          date: "08 Avr", checkin: "30 Avr", checkout: "02 Mai", guests: 2, total: "2 900 MAD", status: "annulé" },
  ],
  activites: [
    { id: "#A001", client: "Sophie Martin",  item: "Cours de cuisine berbère, Marrakech", date: "13 Avr", checkin: "22 Avr", guests: 2, total: "1 200 MAD", status: "confirmé" },
    { id: "#A002", client: "Jean-Paul L.",   item: "Circuit zellige avec maître artisan",  date: "12 Avr", checkin: "19 Avr", guests: 3, total: "2 100 MAD", status: "confirmé" },
    { id: "#A003", client: "Yuki Tanaka",    item: "Randonnée guidée Toubkal",             date: "11 Avr", checkin: "03 Mai", guests: 2, total: "1 800 MAD", status: "en attente" },
    { id: "#A004", client: "Maria García",   item: "Hammam & Soins argan premium",         date: "10 Avr", checkin: "16 Avr", guests: 1, total: "650 MAD",   status: "terminé" },
    { id: "#A005", client: "Karim Benali",   item: "Balade médinale nocturne, Fès",        date: "09 Avr", checkin: "25 Avr", guests: 4, total: "1 400 MAD", status: "confirmé" },
  ],
  restaurants: [
    { id: "#R001", client: "Sophie Martin",  item: "Al Fassia Aguedal — 2 couverts",     date: "14 Avr", checkin: "20 Avr 20:00", guests: 2, total: "900 MAD",  status: "confirmé" },
    { id: "#R002", client: "Jean-Paul L.",   item: "Dar Roumana — Dîner découverte",     date: "13 Avr", checkin: "18 Avr 19:30", guests: 4, total: "3 200 MAD", status: "confirmé" },
    { id: "#R003", client: "Yuki Tanaka",    item: "La Maison Bleue — Table d'hôtes",    date: "12 Avr", checkin: "02 Mai 12:00", guests: 2, total: "1 100 MAD", status: "en attente" },
    { id: "#R004", client: "Lena Dubois",    item: "Le Tobsil — Menu dégustation",       date: "11 Avr", checkin: "15 Avr 20:00", guests: 2, total: "1 800 MAD", status: "annulé" },
  ],
  transport: [
    { id: "#T001", client: "Sophie Martin",  item: "Transfer Marrakech Aéroport → Riad",    date: "12 Avr", checkin: "20 Avr 14:00", guests: 2, total: "350 MAD",  status: "confirmé" },
    { id: "#T002", client: "Jean-Paul L.",   item: "Minivan privé Fès → Meknès (aller-retour)", date: "11 Avr", checkin: "19 Avr 09:00", guests: 4, total: "1 200 MAD", status: "confirmé" },
    { id: "#T003", client: "Yuki Tanaka",    item: "4x4 désert — Merzouga 2 jours",       date: "10 Avr", checkin: "03 Mai 08:00", guests: 2, total: "2 800 MAD", status: "en attente" },
    { id: "#T004", client: "Maria García",   item: "Grand Taxi — Aéroport Casablanca",    date: "09 Avr", checkin: "17 Avr 06:30", guests: 1, total: "480 MAD",  status: "terminé" },
  ],
};

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { key: "hebergements", label: "Hébergements", icon: Hotel },
  { key: "activites",    label: "Activités",    icon: Activity },
  { key: "restaurants",  label: "Restaurants",  icon: Utensils },
  { key: "transport",    label: "Transport",    icon: Bus },
];

const statusStyle: Record<string, { bg: string; color: string }> = {
  "confirmé":   { bg: "#E6F3F0", color: "#1E6B5A" },
  "en attente": { bg: "#FDF8EE", color: "#C49A3C" },
  "annulé":     { bg: "#FEF1EF", color: "#9B2419" },
  "terminé":    { bg: "#F4F4F2", color: "#8A7A6A" },
};

export default function AdminReservations() {
  const [tab, setTab]       = useState<Tab>("hebergements");
  const [search, setSearch] = useState("");
  const [menu, setMenu]     = useState<string | null>(null);

  const rows = BOOKINGS[tab].filter((b) => {
    const q = search.toLowerCase();
    return b.client.toLowerCase().includes(q) || b.item.toLowerCase().includes(q) || b.id.toLowerCase().includes(q);
  });

  const allRows = Object.values(BOOKINGS).flat();
  const totalConfirmed = allRows.filter((b) => b.status === "confirmé").length;
  const totalPending   = allRows.filter((b) => b.status === "en attente").length;
  const totalRevenue   = allRows
    .filter((b) => b.status !== "annulé")
    .reduce((sum, b) => sum + parseInt(b.total.replace(/\D/g, ""), 10), 0);

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Réservations</h1>
          <p className="text-pierre text-sm mt-0.5">{allRows.length} réservations au total</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-pierre-200 text-pierre text-sm hover:bg-pierre-100 transition-colors">
          <Filter size={14} /> Exporter CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total",         value: allRows.length,   color: "#9B2419" },
          { label: "Confirmées",    value: totalConfirmed,   color: "#1E6B5A" },
          { label: "En attente",    value: totalPending,     color: "#C49A3C" },
          { label: "Revenus (MAD)", value: `${(totalRevenue/1000).toFixed(0)}k`, color: "#2563EB" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl px-4 py-3 border border-pierre-200/60" style={{ boxShadow: "0 1px 4px rgba(25,18,8,.05)" }}>
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
            <div className="text-pierre text-xs mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <div className="flex border-b border-pierre-100">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 flex-1 px-4 py-3.5 text-xs font-bold uppercase tracking-wide transition-colors ${
                tab === key ? "text-rouge border-b-2 border-rouge -mb-px" : "text-pierre hover:text-encre"
              }`}
            >
              <Icon size={13} />
              <span className="hidden sm:inline">{label}</span>
              <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{ background: tab === key ? "#FEF1EF" : "#F4F4F2", color: tab === key ? "#9B2419" : "#897869" }}>
                {BOOKINGS[key].length}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="p-4 border-b border-pierre-100">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl max-w-sm" style={{ background: "#F2F0EC", border: "1px solid #DDD0BC" }}>
            <Search size={14} className="text-pierre flex-shrink-0" />
            <input
              type="text"
              placeholder="Client, prestation, #ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">ID</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Client</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Prestation</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Date arrivée</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Voyageurs</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Total</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-pierre-100">
              {rows.map((b) => {
                const st = statusStyle[b.status] || statusStyle["en attente"];
                return (
                  <tr key={b.id} className="hover:bg-pierre-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-bold text-pierre">{b.id}</td>
                    <td className="px-4 py-3">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white inline-flex mr-2"
                        style={{ background: "#9B2419" }}
                      >
                        {b.client.charAt(0)}
                      </div>
                      <span className="font-semibold text-encre">{b.client}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="text-sm text-encre max-w-[200px] truncate">{b.item}</div>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1.5 text-pierre text-xs">
                        <Clock size={10} />
                        {b.checkin}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-encre font-semibold">{b.guests}</td>
                    <td className="px-4 py-3 font-bold text-encre">{b.total}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full capitalize" style={{ background: st.bg, color: st.color }}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right relative">
                      <button onClick={() => setMenu(menu === b.id ? null : b.id)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors">
                        <MoreVertical size={15} />
                      </button>
                      {menu === b.id && (
                        <div className="absolute right-4 top-10 w-44 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10" onMouseLeave={() => setMenu(null)}>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Eye size={12} /> Voir détails</button>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Edit2 size={12} /> Modifier</button>
                          {b.status === "en attente" && (
                            <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-vert hover:bg-vert/8 transition-colors"><CheckCircle size={12} /> Confirmer</button>
                          )}
                          <div className="my-1 border-t border-pierre-100" />
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-rouge hover:bg-rouge/8 transition-colors"><XCircle size={12} /> Annuler</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-pierre-100">
          <span className="text-xs text-pierre">{rows.length} réservations</span>
          <div className="flex gap-1">
            {["←", "1", "→"].map((p, i) => (
              <button key={i} className={`w-7 h-7 rounded-lg text-xs font-medium ${p === "1" ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100"}`}>{p}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
