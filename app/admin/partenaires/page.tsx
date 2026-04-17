"use client";
import { useState } from "react";
import { Search, Plus, Edit2, Trash2, MoreVertical, Globe, CheckCircle, Clock, XCircle, Building2 } from "lucide-react";

const PARTNERS = [
  { id: "pa1", name: "Royal Air Maroc",          type: "Compagnie aérienne",  city: "Casablanca",  contact: "b.rachid@ram.ma",          commission: "8%",  revenue: "184 000 MAD", status: "actif",   logo: "✈️" },
  { id: "pa2", name: "ONMT (Office National)",   type: "Tourisme officiel",   city: "Rabat",       contact: "partenaire@onmt.ma",       commission: "0%",  revenue: "—",           status: "actif",   logo: "🏛️" },
  { id: "pa3", name: "Riad Zitoun Kedim",        type: "Hébergement",        city: "Marrakech",   contact: "info@riadzitoun.com",       commission: "12%", revenue: "92 400 MAD",  status: "actif",   logo: "🏠" },
  { id: "pa4", name: "Atlas Outdoor",            type: "Activités & Tours",  city: "Marrakech",   contact: "guide@atlasoutdoor.ma",     commission: "15%", revenue: "48 600 MAD",  status: "actif",   logo: "🏔️" },
  { id: "pa5", name: "Fès Médina Guides",        type: "Guidage local",      city: "Fès",         contact: "guide@fesmedina.com",       commission: "15%", revenue: "31 200 MAD",  status: "actif",   logo: "🗺️" },
  { id: "pa6", name: "Maroc Désert Expéditions", type: "Tourisme désert",    city: "Merzouga",    contact: "booking@marocdesert.com",   commission: "12%", revenue: "67 800 MAD",  status: "actif",   logo: "🐪" },
  { id: "pa7", name: "Dar Fès Collection",       type: "Hébergement",        city: "Fès",         contact: "contact@darfes.ma",         commission: "12%", revenue: "28 900 MAD",  status: "actif",   logo: "🏡" },
  { id: "pa8", name: "Chaouen Tourisme",         type: "OT local",           city: "Chefchaouen", contact: "info@chaouendev.ma",        commission: "5%",  revenue: "12 100 MAD",  status: "pending", logo: "🔵" },
  { id: "pa9", name: "Sahara Caravane Co.",      type: "Tourisme désert",    city: "Zagora",      contact: "caravane@sahara.ma",        commission: "—",   revenue: "—",           status: "pending", logo: "🌅" },
];

const TYPES = ["Tous", "Compagnie aérienne", "Hébergement", "Activités & Tours", "Guidage local", "Tourisme désert", "Tourisme officiel", "OT local"];
const STATUSES = ["Tous", "actif", "pending", "inactif"];

const statusStyle: Record<string, { bg: string; color: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  actif:   { bg: "#E6F3F0", color: "#1E6B5A", icon: CheckCircle },
  pending: { bg: "#FDF8EE", color: "#C49A3C", icon: Clock },
  inactif: { bg: "#FEF1EF", color: "#9B2419", icon: XCircle },
};

export default function AdminPartenaires() {
  const [search, setSearch]   = useState("");
  const [type, setType]       = useState("Tous");
  const [statusF, setStatusF] = useState("Tous");
  const [menu, setMenu]       = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const filtered = PARTNERS.filter((p) => {
    const q = search.toLowerCase();
    return (
      (type === "Tous" || p.type === type) &&
      (statusF === "Tous" || p.status === statusF) &&
      (p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q))
    );
  });

  const activeCount  = PARTNERS.filter((p) => p.status === "actif").length;
  const pendingCount = PARTNERS.filter((p) => p.status === "pending").length;
  const totalRevenue = PARTNERS.filter((p) => p.revenue !== "—")
    .reduce((sum, p) => sum + parseInt(p.revenue.replace(/\D/g, ""), 10), 0);

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Partenaires</h1>
          <p className="text-pierre text-sm mt-0.5">{PARTNERS.length} partenaires sur la plateforme</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-rouge text-xs py-2 px-4">
          <Plus size={13} /> Ajouter un partenaire
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total",          value: PARTNERS.length,                  color: "#9B2419" },
          { label: "Actifs",         value: activeCount,                      color: "#1E6B5A" },
          { label: "En attente",     value: pendingCount,                     color: "#C49A3C" },
          { label: "Revenus (MAD)",  value: `${(totalRevenue/1000).toFixed(0)}k`, color: "#2563EB" },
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
              placeholder="Nom ou ville..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full"
            />
          </div>
          <select value={type} onChange={(e) => setType(e.target.value)} className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={statusF} onChange={(e) => setStatusF(e.target.value)} className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Partenaire</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Type</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Commission</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Revenus</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-pierre-100">
              {filtered.map((p) => {
                const st = statusStyle[p.status] || statusStyle.pending;
                const StatusIcon = st.icon;
                return (
                  <tr key={p.id} className="hover:bg-pierre-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: "#FAF8F4", border: "1px solid #E2D4C4" }}>
                          {p.logo}
                        </div>
                        <div>
                          <div className="font-semibold text-encre">{p.name}</div>
                          <div className="text-xs text-pierre">{p.city}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-pierre-100 text-pierre font-medium">{p.type}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="flex items-center gap-1.5 text-xs text-pierre">
                        <Globe size={10} />
                        {p.contact}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell font-bold text-encre">{p.commission}</td>
                    <td className="px-4 py-3 hidden lg:table-cell font-semibold text-encre">{p.revenue}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full capitalize" style={{ background: st.bg, color: st.color }}>
                        <StatusIcon size={10} />
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right relative">
                      <button onClick={() => setMenu(menu === p.id ? null : p.id)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors">
                        <MoreVertical size={15} />
                      </button>
                      {menu === p.id && (
                        <div className="absolute right-4 top-10 w-44 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10" onMouseLeave={() => setMenu(null)}>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Edit2 size={12} /> Modifier</button>
                          {p.status === "pending" && (
                            <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-vert hover:bg-vert/8 transition-colors"><CheckCircle size={12} /> Approuver</button>
                          )}
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Globe size={12} /> Voir profil</button>
                          <div className="my-1 border-t border-pierre-100" />
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-rouge hover:bg-rouge/8 transition-colors"><Trash2 size={12} /> Supprimer</button>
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
          <span className="text-xs text-pierre">{filtered.length} partenaires</span>
          <div className="flex gap-1">
            {["←", "1", "→"].map((p, i) => (
              <button key={i} className={`w-7 h-7 rounded-lg text-xs font-medium ${p === "1" ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100"}`}>{p}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Add modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-encre/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <h2 className="text-lg font-bold text-encre mb-5" style={{ fontFamily: "var(--font-display)" }}>Nouveau partenaire</h2>
            <div className="space-y-4">
              {[
                { label: "Nom",             placeholder: "Nom de l'entreprise" },
                { label: "Type",            placeholder: "Hébergement, Transport..." },
                { label: "Ville",           placeholder: "Marrakech" },
                { label: "Email contact",   placeholder: "contact@partenaire.com" },
                { label: "Commission (%)",  placeholder: "12" },
              ].map(({ label, placeholder }) => (
                <div key={label}>
                  <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">{label}</label>
                  <input type="text" placeholder={placeholder} className="w-full px-3 py-2.5 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 focus:border-rouge/40 transition-colors" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-pierre-200 text-pierre text-sm font-medium hover:bg-pierre-100 transition-colors">Annuler</button>
              <button className="flex-1 btn btn-rouge py-2.5">Ajouter le partenaire</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
