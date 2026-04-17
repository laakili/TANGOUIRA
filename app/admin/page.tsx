"use client";
import { destinations, virtualTours, products, itineraries } from "@/lib/data";
import { TrendingUp, TrendingDown, Users, MapPin, ShoppingBag, Eye, Clock, CheckCircle, AlertCircle, XCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

const KPI = [
  { label: "Utilisateurs",    value: "15 842",  change: +12.4, icon: Users,       color: "#9B2419", bg: "#FEF1EF" },
  { label: "Revenus (MAD)",   value: "2 418 300", change: +8.7, icon: TrendingUp,  color: "#C49A3C", bg: "#FDF8EE" },
  { label: "Destinations",    value: String(destinations.length), change: 0,   icon: MapPin,       color: "#1E6B5A", bg: "#E6F3F0" },
  { label: "Visites 360°",    value: `${(virtualTours.reduce((s,t)=>s+t.viewCount,0)/1000).toFixed(1)}k`, change: +31.2, icon: Eye, color: "#2563EB", bg: "#EFF6FF" },
];

const ACTIVITY = [
  { icon: "👤", text: "Nouveau compte artisan — Fatima Bousaid (Meknès)",     time: "il y a 4 min",   type: "info" },
  { icon: "🛍️", text: "Commande #4821 confirmée — Zellige 3 pièces, 890 MAD",  time: "il y a 12 min",  type: "success" },
  { icon: "📍", text: "Destination 'Aïn Diab' soumise pour validation",         time: "il y a 28 min",  type: "warning" },
  { icon: "🔒", text: "Tentative de connexion suspecte — IP 185.22.x.x",       time: "il y a 1h",      type: "danger" },
  { icon: "⭐", text: "Nouvel avis 5★ — Itinéraire Fès & Meknès 7 jours",      time: "il y a 2h",      type: "success" },
  { icon: "📦", text: "Stock critique — Tajine artisanal (2 restants)",         time: "il y a 3h",      type: "warning" },
];

const RECENT_USERS = [
  { name: "Karim Benali",   email: "k.benali@gmail.com",  role: "Artisan",    status: "actif",   date: "15 Avr 2026" },
  { name: "Sophie Martin",  email: "s.martin@yahoo.fr",   role: "Voyageur",   status: "actif",   date: "14 Avr 2026" },
  { name: "Omar Tazi",      email: "o.tazi@outlook.com",  role: "Partenaire", status: "pending", date: "13 Avr 2026" },
  { name: "Lena Dubois",    email: "l.dubois@gmail.com",  role: "Voyageur",   status: "actif",   date: "12 Avr 2026" },
  { name: "Ahmed Fadili",   email: "a.fadili@gmail.com",  role: "Admin",      status: "actif",   date: "11 Avr 2026" },
];

const RECENT_ORDERS = [
  { id: "#4821", client: "Sophie Martin",  product: "Zellige 3 pièces",      total: "890 MAD",   status: "livré" },
  { id: "#4820", client: "Jean-Paul L.",   product: "Tapis berbère 200×300",  total: "3 200 MAD", status: "expédié" },
  { id: "#4819", client: "Maria García",   product: "Coffret huile d'argan",  total: "480 MAD",   status: "traitement" },
  { id: "#4818", client: "Yuki Tanaka",    product: "Tajine artisanal",       total: "650 MAD",   status: "livré" },
  { id: "#4817", client: "Emma Wilson",    product: "Bijoux argent berbère",  total: "1 100 MAD", status: "annulé" },
];

const BARS = [42, 58, 51, 75, 68, 84, 72, 91, 85, 96, 78, 88];

const statusStyle: Record<string, { bg: string; color: string; label: string }> = {
  livré:      { bg: "#E6F3F0", color: "#1E6B5A", label: "Livré" },
  expédié:    { bg: "#EFF6FF", color: "#2563EB", label: "Expédié" },
  traitement: { bg: "#FDF8EE", color: "#C49A3C", label: "En cours" },
  annulé:     { bg: "#FEF1EF", color: "#9B2419", label: "Annulé" },
  actif:      { bg: "#E6F3F0", color: "#1E6B5A", label: "Actif" },
  pending:    { bg: "#FDF8EE", color: "#C49A3C", label: "En attente" },
};

const roleStyle: Record<string, string> = {
  Admin: "#9B2419", Artisan: "#C49A3C", Partenaire: "#1E6B5A", Voyageur: "#2563EB",
};

export default function AdminDashboard() {
  return (
    <div className="p-6 space-y-6">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>
            Tableau de bord
          </h1>
          <p className="text-pierre text-sm mt-0.5">Mardi 15 avril 2026 — Bienvenue, Malika</p>
        </div>
        <Link href="/admin/analytics" className="btn btn-rouge text-xs py-2 px-4">
          Voir les analytiques <ArrowRight size={13} />
        </Link>
      </div>

      {/* ── KPI cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPI.map(({ label, value, change, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-pierre text-xs font-medium uppercase tracking-wide">{label}</p>
                <p className="text-2xl font-black text-encre mt-1">{value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <Icon size={18} style={{ color }} />
              </div>
            </div>
            {change !== 0 && (
              <div className={`flex items-center gap-1 text-xs font-semibold ${change > 0 ? "text-vert" : "text-rouge"}`}>
                {change > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {change > 0 ? "+" : ""}{change}% ce mois
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Chart + Activity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-encre text-sm">Revenus mensuels</h3>
              <p className="text-pierre text-xs mt-0.5">12 derniers mois — en milliers MAD</p>
            </div>
            <div className="flex gap-1.5">
              {["7j", "30j", "1an"].map((p, i) => (
                <button
                  key={p}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${i === 2 ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100"}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Bar chart */}
          <div className="flex items-end gap-2 h-36">
            {BARS.map((h, i) => {
              const months = ["Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc","Jan","Fév","Mar","Avr"];
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                  <div
                    className="w-full rounded-t-md transition-all group-hover:opacity-85 cursor-pointer"
                    style={{
                      height: `${h}%`,
                      background: i === BARS.length - 1
                        ? "linear-gradient(180deg,#9B2419,#C49A3C)"
                        : "#E2D4C4",
                    }}
                  />
                  <span className="text-[9px] text-pierre">{months[i]}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-pierre-100">
            <div>
              <span className="text-xs text-pierre">Total annuel</span>
              <div className="font-bold text-encre text-sm">2 418 300 MAD</div>
            </div>
            <div className="w-px h-8 bg-pierre-200" />
            <div>
              <span className="text-xs text-pierre">Meilleur mois</span>
              <div className="font-bold text-vert text-sm">Avril — 288k MAD</div>
            </div>
            <div className="w-px h-8 bg-pierre-200" />
            <div>
              <span className="text-xs text-pierre">Croissance</span>
              <div className="font-bold text-vert text-sm flex items-center gap-1"><TrendingUp size={12} /> +8.7%</div>
            </div>
          </div>
        </div>

        {/* Activity feed */}
        <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-encre text-sm">Activité récente</h3>
            <button className="text-xs text-rouge font-medium">Tout voir</button>
          </div>
          <div className="space-y-3">
            {ACTIVITY.map((a, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-base flex-shrink-0 mt-0.5">{a.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-brun-700 leading-snug">{a.text}</p>
                  <p className="text-[10px] text-pierre mt-0.5 flex items-center gap-1">
                    <Clock size={9} /> {a.time}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  {a.type === "success" && <CheckCircle size={13} className="text-vert" />}
                  {a.type === "warning" && <AlertCircle size={13} className="text-or" />}
                  {a.type === "danger"  && <XCircle size={13} className="text-rouge" />}
                  {a.type === "info"    && <div className="w-2 h-2 rounded-full bg-sky mt-0.5" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recent Users + Orders ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Recent Users */}
        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-pierre-100">
            <h3 className="font-bold text-encre text-sm">Nouveaux utilisateurs</h3>
            <Link href="/admin/users" className="text-xs text-rouge font-medium">Gérer →</Link>
          </div>
          <div className="divide-y divide-pierre-100">
            {RECENT_USERS.map((u) => {
              const st = statusStyle[u.status] || statusStyle.actif;
              return (
                <div key={u.email} className="flex items-center gap-3 px-5 py-3 hover:bg-pierre-100/40 transition-colors">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: roleStyle[u.role] || "#9B2419" }}
                  >
                    {u.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-encre truncate">{u.name}</div>
                    <div className="text-xs text-pierre truncate">{u.email}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: st.bg, color: st.color }}
                    >
                      {st.label}
                    </span>
                    <span className="text-[10px] text-pierre">{u.date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-pierre-100">
            <h3 className="font-bold text-encre text-sm">Commandes récentes</h3>
            <Link href="/admin/marketplace" className="text-xs text-rouge font-medium">Gérer →</Link>
          </div>
          <div className="divide-y divide-pierre-100">
            {RECENT_ORDERS.map((o) => {
              const st = statusStyle[o.status] || statusStyle.traitement;
              return (
                <div key={o.id} className="flex items-center gap-3 px-5 py-3 hover:bg-pierre-100/40 transition-colors">
                  <div className="text-xs font-bold text-pierre w-12 flex-shrink-0">{o.id}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-encre truncate">{o.client}</div>
                    <div className="text-xs text-pierre truncate">{o.product}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="text-sm font-bold text-encre">{o.total}</div>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: st.bg, color: st.color }}
                    >
                      {st.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <h3 className="font-bold text-encre text-sm mb-4">Actions rapides</h3>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "➕ Ajouter destination",   href: "/admin/destinations" },
            { label: "👤 Gérer utilisateurs",      href: "/admin/users" },
            { label: "📦 Voir commandes",          href: "/admin/marketplace" },
            { label: "🎬 Ajouter visite 360°",    href: "/admin/tours" },
            { label: "📊 Rapport analytique",     href: "/admin/analytics" },
            { label: "⚙️ Paramètres",              href: "/admin/parametres" },
          ].map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="px-4 py-2 rounded-xl text-sm font-medium text-brun-700 border border-pierre-200 hover:border-rouge/40 hover:text-rouge hover:bg-rouge/5 transition-all"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
