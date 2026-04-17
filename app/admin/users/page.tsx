"use client";
import { useState } from "react";
import { Search, Filter, MoreVertical, UserPlus, ShieldCheck, Ban, Trash2, Edit2, Check } from "lucide-react";

const ROLES = ["Tous", "Admin", "Artisan", "Voyageur", "Partenaire"];
const STATUS = ["Tous", "Actif", "Inactif", "Banni", "En attente"];

const USERS = [
  { id: 1,  name: "Malika Tamdy",    email: "m.tamdy@tangouira.ma",   role: "Admin",      status: "actif",    joined: "01 Jan 2026",  orders: 0,   revenue: "—" },
  { id: 2,  name: "Safae Laakili",   email: "s.laakili@tangouira.ma", role: "Admin",      status: "actif",    joined: "01 Jan 2026",  orders: 0,   revenue: "—" },
  { id: 3,  name: "Fatima Bousaid",  email: "f.bousaid@coop.ma",      role: "Artisan",    status: "actif",    joined: "15 Fév 2026",  orders: 47,  revenue: "22 400 MAD" },
  { id: 4,  name: "Karim Benali",    email: "k.benali@gmail.com",     role: "Artisan",    status: "actif",    joined: "03 Mar 2026",  orders: 31,  revenue: "15 680 MAD" },
  { id: 5,  name: "Sophie Martin",   email: "s.martin@yahoo.fr",      role: "Voyageur",   status: "actif",    joined: "14 Avr 2026",  orders: 3,   revenue: "2 340 MAD" },
  { id: 6,  name: "Omar Tazi",       email: "o.tazi@outlook.com",     role: "Partenaire", status: "pending",  joined: "13 Avr 2026",  orders: 0,   revenue: "—" },
  { id: 7,  name: "Jean-Paul L.",    email: "jp.leclerc@free.fr",     role: "Voyageur",   status: "actif",    joined: "10 Mar 2026",  orders: 8,   revenue: "9 870 MAD" },
  { id: 8,  name: "Maria García",    email: "m.garcia@hotmail.es",    role: "Voyageur",   status: "actif",    joined: "22 Fév 2026",  orders: 5,   revenue: "4 590 MAD" },
  { id: 9,  name: "Hassan Ouazzani", email: "h.ouazzani@coop.ma",     role: "Artisan",    status: "inactif",  joined: "05 Jan 2026",  orders: 12,  revenue: "6 200 MAD" },
  { id: 10, name: "Lena Dubois",     email: "l.dubois@gmail.com",     role: "Voyageur",   status: "actif",    joined: "12 Avr 2026",  orders: 1,   revenue: "890 MAD" },
  { id: 11, name: "Yuki Tanaka",     email: "y.tanaka@gmail.jp",      role: "Voyageur",   status: "actif",    joined: "08 Avr 2026",  orders: 2,   revenue: "1 290 MAD" },
  { id: 12, name: "Ahmed Fadili",    email: "a.fadili@cooperatif.ma", role: "Artisan",    status: "banni",    joined: "20 Jan 2026",  orders: 2,   revenue: "480 MAD" },
];

const roleColor: Record<string, string> = {
  Admin: "#9B2419", Artisan: "#C49A3C", Voyageur: "#2563EB", Partenaire: "#1E6B5A",
};

const statusStyle: Record<string, { bg: string; color: string }> = {
  actif:    { bg: "#E6F3F0", color: "#1E6B5A" },
  inactif:  { bg: "#F4F4F2", color: "#8A7A6A" },
  banni:    { bg: "#FEF1EF", color: "#9B2419" },
  pending:  { bg: "#FDF8EE", color: "#C49A3C" },
};

export default function UsersPage() {
  const [search, setSearch]     = useState("");
  const [role, setRole]         = useState("Tous");
  const [status, setStatus]     = useState("Tous");
  const [selected, setSelected] = useState<number[]>([]);
  const [menu, setMenu]         = useState<number | null>(null);

  const filtered = USERS.filter((u) => {
    const q = search.toLowerCase();
    return (
      (role   === "Tous" || u.role   === role) &&
      (status === "Tous" || u.status === status.toLowerCase()) &&
      (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    );
  });

  const toggleSelect = (id: number) =>
    setSelected((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);

  const toggleAll = () =>
    setSelected(selected.length === filtered.length ? [] : filtered.map((u) => u.id));

  const STATS = [
    { label: "Total",      value: USERS.length,                          color: "#9B2419" },
    { label: "Actifs",     value: USERS.filter(u => u.status === "actif").length, color: "#1E6B5A" },
    { label: "Artisans",   value: USERS.filter(u => u.role === "Artisan").length, color: "#C49A3C" },
    { label: "En attente", value: USERS.filter(u => u.status === "pending").length, color: "#2563EB" },
  ];

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Utilisateurs</h1>
          <p className="text-pierre text-sm mt-0.5">{USERS.length} comptes enregistrés</p>
        </div>
        <button className="btn btn-rouge text-xs py-2 px-4">
          <UserPlus size={13} /> Ajouter un compte
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATS.map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl px-4 py-3 border border-pierre-200/60" style={{ boxShadow: "0 1px 4px rgba(25,18,8,.05)" }}>
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
            <div className="text-pierre text-xs mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-pierre-200/60 p-4" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl" style={{ background: "#F2F0EC", border: "1px solid #DDD0BC" }}>
            <Search size={14} className="text-pierre flex-shrink-0" />
            <input
              type="text"
              placeholder="Nom, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full"
            />
          </div>

          {/* Role filter */}
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white"
          >
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>

          {/* Status filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white"
          >
            {STATUS.map((s) => <option key={s}>{s}</option>)}
          </select>

          <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-pierre-200 text-pierre text-sm hover:bg-pierre-100 transition-colors">
            <Filter size={14} /> Filtres avancés
          </button>
        </div>
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-rouge/8 border border-rouge/20 rounded-xl">
          <span className="text-rouge text-sm font-semibold">{selected.length} sélectionné{selected.length > 1 ? "s" : ""}</span>
          <div className="flex gap-2 ml-auto">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-pierre-200 text-pierre hover:text-rouge hover:border-rouge/30 transition-colors">
              <Ban size={12} /> Bannir
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rouge text-white hover:bg-rouge-dark transition-colors">
              <Trash2 size={12} /> Supprimer
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                <th className="w-10 px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    className="accent-rouge"
                    checked={selected.length === filtered.length && filtered.length > 0}
                    onChange={toggleAll}
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Utilisateur</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Rôle</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Commandes</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Revenu</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Inscription</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-pierre-100">
              {filtered.map((u) => {
                const st = statusStyle[u.status] || statusStyle.actif;
                const isSelected = selected.includes(u.id);
                return (
                  <tr
                    key={u.id}
                    className={`hover:bg-pierre-50 transition-colors ${isSelected ? "bg-rouge/4" : ""}`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        className="accent-rouge"
                        checked={isSelected}
                        onChange={() => toggleSelect(u.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: roleColor[u.role] || "#9B2419" }}
                        >
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-encre">{u.name}</div>
                          <div className="text-xs text-pierre">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{ background: `${roleColor[u.role]}18`, color: roleColor[u.role] }}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full capitalize"
                        style={{ background: st.bg, color: st.color }}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-encre font-semibold hidden lg:table-cell">{u.orders}</td>
                    <td className="px-4 py-3 text-encre font-semibold hidden lg:table-cell">{u.revenue}</td>
                    <td className="px-4 py-3 text-pierre text-xs hidden md:table-cell">{u.joined}</td>
                    <td className="px-4 py-3 text-right relative">
                      <button
                        onClick={() => setMenu(menu === u.id ? null : u.id)}
                        className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors"
                      >
                        <MoreVertical size={15} />
                      </button>
                      {menu === u.id && (
                        <div
                          className="absolute right-4 top-10 w-44 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10"
                          onMouseLeave={() => setMenu(null)}
                        >
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 hover:text-rouge transition-colors">
                            <Edit2 size={13} /> Modifier
                          </button>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 hover:text-rouge transition-colors">
                            <ShieldCheck size={13} /> Changer le rôle
                          </button>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 hover:text-rouge transition-colors">
                            {u.status === "actif" ? <Ban size={13} /> : <Check size={13} />}
                            {u.status === "actif" ? "Bannir" : "Activer"}
                          </button>
                          <div className="my-1 border-t border-pierre-100" />
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-rouge hover:bg-rouge/8 transition-colors">
                            <Trash2 size={13} /> Supprimer
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-pierre-100">
          <span className="text-xs text-pierre">{filtered.length} sur {USERS.length} utilisateurs</span>
          <div className="flex gap-1">
            {["←", "1", "2", "3", "→"].map((p, i) => (
              <button
                key={i}
                className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${
                  p === "1" ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
