"use client";
import { useState } from "react";
import { Search, Plus, Edit2, Trash2, Eye, MoreVertical, FileText, Calendar } from "lucide-react";

const ARTICLES = [
  { id: "b1", title: "10 raisons de visiter Fès avant 2030",                  author: "Malika Tamdy",   category: "Découverte",    date: "14 Avr 2026", views: 4820, status: "publié",   cover: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=120&h=80&fit=crop" },
  { id: "b2", title: "Guide complet du souk de Marrakech",                    author: "Safae Laakili",  category: "Guide",         date: "10 Avr 2026", views: 8130, status: "publié",   cover: "https://images.unsplash.com/photo-1489392191049-fc10c97e64b6?w=120&h=80&fit=crop" },
  { id: "b3", title: "Zellige : l'art sacré de la mosaïque marocaine",         author: "Karim Benali",   category: "Artisanat",     date: "05 Avr 2026", views: 3290, status: "publié",   cover: "https://images.unsplash.com/photo-1551410224-699683e15636?w=120&h=80&fit=crop" },
  { id: "b4", title: "Les meilleures tables de Casablanca en 2026",           author: "Fatima Bousaid", category: "Gastronomie",   date: "01 Avr 2026", views: 6420, status: "publié",   cover: "https://images.unsplash.com/photo-1514190051997-0f6f39ca5cde?w=120&h=80&fit=crop" },
  { id: "b5", title: "Trek dans l'Atlas : itinéraire 5 jours",                author: "Malika Tamdy",   category: "Aventure",      date: "28 Mar 2026", views: 2870, status: "publié",   cover: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=120&h=80&fit=crop" },
  { id: "b6", title: "Coupe du Monde 2030 : préparer son séjour au Maroc",    author: "Safae Laakili",  category: "Fan Zone",      date: "—",           views: 0,    status: "brouillon", cover: "" },
  { id: "b7", title: "Parfums du Mellah — histoire d'une médina vivante",     author: "Karim Benali",   category: "Culture",       date: "—",           views: 0,    status: "révision",  cover: "" },
];

const CATEGORIES = ["Toutes", "Découverte", "Guide", "Artisanat", "Gastronomie", "Aventure", "Culture", "Fan Zone"];
const STATUSES   = ["Tous", "publié", "brouillon", "révision"];

const statusStyle: Record<string, { bg: string; color: string }> = {
  publié:    { bg: "#E6F3F0", color: "#1E6B5A" },
  brouillon: { bg: "#F4F4F2", color: "#897869" },
  révision:  { bg: "#FDF8EE", color: "#C49A3C" },
};

export default function AdminBlog() {
  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("Toutes");
  const [statusF, setStatusF]   = useState("Tous");
  const [menu, setMenu]         = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const filtered = ARTICLES.filter((a) => {
    const q = search.toLowerCase();
    return (
      (category === "Toutes" || a.category === category) &&
      (statusF === "Tous" || a.status === statusF) &&
      (a.title.toLowerCase().includes(q) || a.author.toLowerCase().includes(q))
    );
  });

  const published = ARTICLES.filter((a) => a.status === "publié").length;
  const totalViews = ARTICLES.reduce((s, a) => s + a.views, 0);

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Blog & Contenu</h1>
          <p className="text-pierre text-sm mt-0.5">{ARTICLES.length} articles sur la plateforme</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-rouge text-xs py-2 px-4">
          <Plus size={13} /> Nouvel article
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total",        value: ARTICLES.length, color: "#9B2419" },
          { label: "Publiés",      value: published,       color: "#1E6B5A" },
          { label: "En révision",  value: ARTICLES.filter(a => a.status === "révision").length, color: "#C49A3C" },
          { label: "Vues totales", value: `${(totalViews/1000).toFixed(1)}k`, color: "#2563EB" },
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
              placeholder="Titre ou auteur..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full"
            />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={statusF} onChange={(e) => setStatusF(e.target.value)} className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Articles grid */}
      <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Article</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Catégorie</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden md:table-cell">Auteur</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Vues</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide hidden lg:table-cell">Date</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-pierre-100">
              {filtered.map((a) => {
                const st = statusStyle[a.status] || statusStyle.brouillon;
                return (
                  <tr key={a.id} className="hover:bg-pierre-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {a.cover ? (
                          <img src={a.cover} alt={a.title} className="w-14 h-10 object-cover rounded-lg flex-shrink-0" />
                        ) : (
                          <div className="w-14 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#F4F4F2" }}>
                            <FileText size={16} className="text-pierre" />
                          </div>
                        )}
                        <div className="font-semibold text-encre text-sm leading-snug max-w-[220px] line-clamp-2">{a.title}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-pierre-100 text-pierre font-medium">{a.category}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-pierre text-xs">{a.author}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1.5 text-encre font-semibold text-xs">
                        <Eye size={10} className="text-pierre" />
                        {a.views > 0 ? a.views.toLocaleString("fr-FR") : "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1.5 text-pierre text-xs">
                        <Calendar size={10} />
                        {a.date}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full capitalize" style={{ background: st.bg, color: st.color }}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right relative">
                      <button onClick={() => setMenu(menu === a.id ? null : a.id)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors">
                        <MoreVertical size={15} />
                      </button>
                      {menu === a.id && (
                        <div className="absolute right-4 top-10 w-40 bg-white rounded-xl shadow-lg border border-pierre-200 py-1.5 z-10" onMouseLeave={() => setMenu(null)}>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Edit2 size={12} /> Modifier</button>
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-brun-700 hover:bg-pierre-100 transition-colors"><Eye size={12} /> Aperçu</button>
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
          <span className="text-xs text-pierre">{filtered.length} articles</span>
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
            <h2 className="text-lg font-bold text-encre mb-5" style={{ fontFamily: "var(--font-display)" }}>Nouvel article</h2>
            <div className="space-y-4">
              {[
                { label: "Titre",       placeholder: "Titre de l'article" },
                { label: "Catégorie",   placeholder: "Guide, Découverte..." },
                { label: "Auteur",      placeholder: "Nom de l'auteur" },
                { label: "Extrait",     placeholder: "Résumé court (160 caractères max)...", area: true },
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
              <button className="flex-1 btn btn-rouge py-2.5">Créer l'article</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
