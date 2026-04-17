"use client";
import { useState } from "react";
import { products } from "@/lib/data";
import { Search, Plus, Star, ShoppingBag, Package, Truck, TrendingUp, MoreVertical, Edit2, Trash2, Eye } from "lucide-react";

const TABS   = ["Produits", "Commandes", "Artisans"];
const ORDERS = [
  { id: "#4821", client: "Sophie Martin",   product: "Zellige 3 pièces",       total: "890 MAD",   status: "livré",     date: "15 Avr" },
  { id: "#4820", client: "Jean-Paul L.",     product: "Tapis berbère 200×300",  total: "3 200 MAD", status: "expédié",   date: "14 Avr" },
  { id: "#4819", client: "Maria García",     product: "Coffret huile d'argan",  total: "480 MAD",   status: "traitement",date: "14 Avr" },
  { id: "#4818", client: "Yuki Tanaka",      product: "Tajine artisanal",       total: "650 MAD",   status: "livré",     date: "13 Avr" },
  { id: "#4817", client: "Emma Wilson",      product: "Bijoux argent berbère",  total: "1 100 MAD", status: "annulé",    date: "12 Avr" },
  { id: "#4816", client: "Karim B.",         product: "Babouches cuir",         total: "320 MAD",   status: "livré",     date: "11 Avr" },
  { id: "#4815", client: "Léa Fontaine",     product: "Sachet d'épices",        total: "180 MAD",   status: "expédié",   date: "10 Avr" },
];

const ARTISANS = [
  { name: "Fatima Bousaid", coop: "Coop. Zouina",   region: "Meknès",      products: 24, revenue: "22 400 MAD", rating: 4.9, status: "certifié" },
  { name: "Karim Benali",   coop: "Artisan Seul",   region: "Fès",         products: 18, revenue: "15 680 MAD", rating: 4.7, status: "certifié" },
  { name: "Zineb Alaoui",   coop: "Coop. Artisanes",region: "Marrakech",   products: 31, revenue: "28 900 MAD", rating: 4.8, status: "certifié" },
  { name: "Hassan Ouazzani",coop: "Artisan Seul",   region: "Tétouan",     products: 12, revenue: "6 200 MAD",  rating: 4.3, status: "inactif" },
  { name: "Nadia Chorfi",   coop: "Coop. Souss",   region: "Agadir",      products: 19, revenue: "11 400 MAD", rating: 4.6, status: "en révision" },
];

const stOrder: Record<string, { bg: string; color: string; label: string }> = {
  livré:      { bg: "#E6F3F0", color: "#1E6B5A", label: "Livré" },
  expédié:    { bg: "#EFF6FF", color: "#2563EB", label: "Expédié" },
  traitement: { bg: "#FDF8EE", color: "#C49A3C", label: "En cours" },
  annulé:     { bg: "#FEF1EF", color: "#9B2419", label: "Annulé" },
};

const stArtisan: Record<string, { bg: string; color: string }> = {
  certifié:     { bg: "#E6F3F0", color: "#1E6B5A" },
  inactif:      { bg: "#F4F4F2", color: "#8A7A6A" },
  "en révision":{ bg: "#FDF8EE", color: "#C49A3C" },
};

export default function AdminMarketplace() {
  const [tab, setTab]       = useState("Produits");
  const [search, setSearch] = useState("");
  const [menu, setMenu]     = useState<string | null>(null);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Marketplace</h1>
          <p className="text-pierre text-sm mt-0.5">Gestion des produits, commandes et artisans</p>
        </div>
        <button className="btn btn-rouge text-xs py-2 px-4">
          <Plus size={13} /> Ajouter un produit
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: ShoppingBag, label: "Produits actifs",  value: products.length + "+", color: "#9B2419", bg: "#FEF1EF" },
          { icon: Package,     label: "Commandes (mois)", value: "247",                  color: "#1E6B5A", bg: "#E6F3F0" },
          { icon: Truck,       label: "Livraisons",       value: "198",                  color: "#2563EB", bg: "#EFF6FF" },
          { icon: TrendingUp,  label: "CA mensuel",       value: "188k MAD",             color: "#C49A3C", bg: "#FDF8EE" },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-xl px-4 py-3 border border-pierre-200/60 flex items-center gap-3" style={{ boxShadow: "0 1px 4px rgba(25,18,8,.05)" }}>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
              <Icon size={16} style={{ color }} />
            </div>
            <div>
              <div className="font-black text-encre text-lg leading-none">{value}</div>
              <div className="text-pierre text-xs mt-0.5">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex gap-1 p-1 rounded-xl bg-pierre-100 border border-pierre-200">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                tab === t ? "bg-white text-encre shadow-sm" : "text-pierre hover:text-encre"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl sm:ml-auto" style={{ background: "#F2F0EC", border: "1px solid #DDD0BC" }}>
          <Search size={14} className="text-pierre flex-shrink-0" />
          <input
            type="text"
            placeholder={`Rechercher ${tab.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full"
          />
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>

        {/* ── Products tab ── */}
        {tab === "Produits" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                  <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Produit</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Artisan</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Prix</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden sm:table-cell">Stock</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Note</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Statut</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-pierre-100">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-pierre-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images[0]} alt={p.name} className="w-12 h-10 object-cover rounded-lg flex-shrink-0" />
                        <div>
                          <div className="font-semibold text-encre line-clamp-1">{p.name}</div>
                          <div className="text-xs text-pierre">{p.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-pierre hidden md:table-cell">
                      <div>{p.artisanName}</div>
                      <div className="text-pierre-400">{p.region}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-encre">{p.price} MAD</td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={`font-semibold text-sm ${p.stock <= 5 ? "text-rouge" : "text-encre"}`}>
                        {p.stock}
                        {p.stock <= 5 && <span className="text-[10px] ml-1 text-rouge">critique</span>}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1">
                        <Star size={11} className="text-or fill-current" />
                        <span className="font-semibold text-encre text-sm">{p.rating}</span>
                        <span className="text-pierre text-xs">({p.reviewCount})</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "#E6F3F0", color: "#1E6B5A" }}>
                        En vente
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right relative">
                      <button onClick={() => setMenu(menu === p.id ? null : p.id)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors">
                        <MoreVertical size={15} />
                      </button>
                      {menu === p.id && (
                        <div className="absolute right-4 top-10 w-36 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10" onMouseLeave={() => setMenu(null)}>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Edit2 size={12} /> Modifier</button>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Eye size={12} /> Voir</button>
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
        )}

        {/* ── Orders tab ── */}
        {tab === "Commandes" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                  {["Ref.", "Client", "Produit", "Total", "Statut", "Date", ""].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-pierre-100">
                {ORDERS.map((o) => {
                  const st = stOrder[o.status] || stOrder.traitement;
                  return (
                    <tr key={o.id} className="hover:bg-pierre-50 transition-colors">
                      <td className="px-4 py-3 font-bold text-encre text-xs">{o.id}</td>
                      <td className="px-4 py-3 font-semibold text-encre">{o.client}</td>
                      <td className="px-4 py-3 text-pierre">{o.product}</td>
                      <td className="px-4 py-3 font-bold text-encre">{o.total}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                      </td>
                      <td className="px-4 py-3 text-pierre text-xs">{o.date}</td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-xs text-rouge font-medium hover:underline">Détails</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Artisans tab ── */}
        {tab === "Artisans" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                  {["Artisan", "Région", "Produits", "Revenu", "Note", "Statut", ""].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-pierre-100">
                {ARTISANS.map((a) => {
                  const st = stArtisan[a.status] || stArtisan.certifié;
                  return (
                    <tr key={a.name} className="hover:bg-pierre-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-or flex items-center justify-center text-encre text-xs font-bold flex-shrink-0">
                            {a.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-encre">{a.name}</div>
                            <div className="text-xs text-pierre">{a.coop}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-pierre text-xs">{a.region}</td>
                      <td className="px-4 py-3 font-bold text-encre">{a.products}</td>
                      <td className="px-4 py-3 font-semibold text-vert text-sm">{a.revenue}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Star size={11} className="text-or fill-current" />
                          <span className="font-semibold text-encre">{a.rating}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full capitalize" style={{ background: st.bg, color: st.color }}>{a.status}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-xs text-rouge font-medium hover:underline">Voir</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between px-5 py-3 border-t border-pierre-100">
          <span className="text-xs text-pierre">Affichage de {tab === "Produits" ? filteredProducts.length : tab === "Commandes" ? ORDERS.length : ARTISANS.length} éléments</span>
          <div className="flex gap-1">
            {["←", "1", "2", "→"].map((p, i) => (
              <button key={i} className={`w-7 h-7 rounded-lg text-xs font-medium ${p === "1" ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100"}`}>{p}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
