"use client";
import { useState } from "react";
import { TrendingUp, TrendingDown, Users, Eye, ShoppingBag, MapPin, Globe } from "lucide-react";

const MONTHS = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];

// Simulated monthly data (revenue in thousands)
const REVENUE   = [82, 95, 110, 124, 108, 142, 158, 167, 143, 189, 204, 288];
const USERS_M   = [120, 185, 210, 340, 290, 380, 420, 398, 361, 480, 510, 620];
const VIEWS     = [8.2, 9.1, 10.4, 12.8, 11.2, 14.6, 16.3, 17.8, 15.9, 19.2, 21.4, 28.5];

const TOP_DESTS = [
  { name: "Marrakech",   visits: 4820, pct: 92 },
  { name: "Fès",         visits: 3940, pct: 75 },
  { name: "Chefchaouen", visits: 2890, pct: 55 },
  { name: "Essaouira",   visits: 2110, pct: 40 },
  { name: "Merzouga",    visits: 1680, pct: 32 },
];

const TOP_PRODUCTS = [
  { name: "Tapis berbère 200×300",  sales: 84, revenue: "268 800 MAD" },
  { name: "Zellige 3 pièces",       sales: 121, revenue: "107 690 MAD" },
  { name: "Bijoux argent berbère",  sales: 97,  revenue: "106 700 MAD" },
  { name: "Tajine artisanal",       sales: 143, revenue: "92 950 MAD" },
  { name: "Coffret huile d'argan",  sales: 189, revenue: "90 720 MAD" },
];

const TRAFFIC = [
  { source: "Recherche organique", pct: 42, color: "#9B2419" },
  { source: "Réseaux sociaux",     pct: 28, color: "#C49A3C" },
  { source: "Référents",           pct: 18, color: "#1E6B5A" },
  { source: "Direct",              pct: 12, color: "#2563EB" },
];

type Period = "7j" | "30j" | "1an";

export default function AdminAnalytics() {
  const [period, setPeriod] = useState<Period>("1an");

  const maxRev = Math.max(...REVENUE);

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Analytiques</h1>
          <p className="text-pierre text-sm mt-0.5">Données de performance — Plateforme Tangouira</p>
        </div>
        <div className="flex gap-1.5">
          {(["7j", "30j", "1an"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${period === p ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100 border border-pierre-200 bg-white"}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Revenus (MAD)",  value: "2 418 300",  change: +8.7,  icon: TrendingUp, color: "#C49A3C", bg: "#FDF8EE" },
          { label: "Utilisateurs",   value: "15 842",     change: +12.4, icon: Users,      color: "#9B2419", bg: "#FEF1EF" },
          { label: "Pages vues",     value: "184k",       change: +31.2, icon: Eye,        color: "#2563EB", bg: "#EFF6FF" },
          { label: "Commandes",      value: "4 821",      change: -2.1,  icon: ShoppingBag, color: "#1E6B5A", bg: "#E6F3F0" },
        ].map(({ label, value, change, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-pierre text-xs font-medium uppercase tracking-wide">{label}</p>
                <p className="text-2xl font-black text-encre mt-1">{value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <Icon size={18} style={{ color }} />
              </div>
            </div>
            <div className={`flex items-center gap-1 text-xs font-semibold ${change > 0 ? "text-vert" : "text-rouge"}`}>
              {change > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {change > 0 ? "+" : ""}{change}% vs mois précédent
            </div>
          </div>
        ))}
      </div>

      {/* Revenue chart + Traffic sources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-encre text-sm">Revenus mensuels</h3>
              <p className="text-pierre text-xs mt-0.5">12 derniers mois — en milliers MAD</p>
            </div>
            <div className="text-xs text-pierre">Total: <span className="font-bold text-encre">2 418 300 MAD</span></div>
          </div>

          {/* Bars */}
          <div className="flex items-end gap-1.5 h-40">
            {REVENUE.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group cursor-pointer">
                <div
                  className="w-full rounded-t-md transition-all group-hover:opacity-80 relative"
                  style={{
                    height: `${(v / maxRev) * 100}%`,
                    background: i === REVENUE.length - 1
                      ? "linear-gradient(180deg, #9B2419, #C49A3C)"
                      : i >= REVENUE.length - 3
                        ? "#C49A3C40"
                        : "#E2D4C4",
                    border: i === REVENUE.length - 1 ? "none" : "1px solid transparent",
                  }}
                />
                <span className="text-[8px] text-pierre">{MONTHS[i]}</span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-4 pt-4 border-t border-pierre-100 text-xs">
            <div><span className="text-pierre">Meilleur mois</span><div className="font-bold text-vert mt-0.5">Avr — 288k MAD</div></div>
            <div className="w-px bg-pierre-200" />
            <div><span className="text-pierre">Moy. mensuelle</span><div className="font-bold text-encre mt-0.5">{(REVENUE.reduce((a,b)=>a+b,0)/12).toFixed(0)}k MAD</div></div>
            <div className="w-px bg-pierre-200" />
            <div><span className="text-pierre">Croissance annuelle</span><div className="font-bold text-vert flex items-center gap-1 mt-0.5"><TrendingUp size={11} />+8.7%</div></div>
          </div>
        </div>

        {/* Traffic sources */}
        <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center gap-2 mb-5">
            <Globe size={15} className="text-pierre" />
            <h3 className="font-bold text-encre text-sm">Sources de trafic</h3>
          </div>

          {/* Donut placeholder */}
          <div className="flex items-center justify-center mb-5">
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 36 36" className="w-28 h-28 -rotate-90">
                {(() => {
                  let offset = 0;
                  return TRAFFIC.map(({ pct, color }) => {
                    const dash = (pct / 100) * 100;
                    const gap = 100 - dash;
                    const el = (
                      <circle
                        key={color}
                        cx="18" cy="18" r="15.9"
                        fill="none"
                        stroke={color}
                        strokeWidth="3.5"
                        strokeDasharray={`${dash} ${gap}`}
                        strokeDashoffset={-offset}
                      />
                    );
                    offset += dash;
                    return el;
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-xl font-black text-encre">184k</div>
                <div className="text-[9px] text-pierre">vues</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {TRAFFIC.map(({ source, pct, color }) => (
              <div key={source} className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                <div className="flex-1 text-xs text-brun-700">{source}</div>
                <div className="text-xs font-bold text-encre">{pct}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Destinations + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Top Destinations */}
        <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center gap-2 mb-5">
            <MapPin size={15} className="text-rouge" />
            <h3 className="font-bold text-encre text-sm">Destinations populaires</h3>
          </div>
          <div className="space-y-4">
            {TOP_DESTS.map(({ name, visits, pct }, i) => (
              <div key={name}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white" style={{ background: i === 0 ? "#C49A3C" : "#DDD0BC", color: i === 0 ? "white" : "#897869" }}>
                      {i + 1}
                    </span>
                    <span className="text-sm font-semibold text-encre">{name}</span>
                  </div>
                  <span className="text-xs text-pierre">{visits.toLocaleString("fr-FR")} visites</span>
                </div>
                <div className="h-1.5 rounded-full bg-pierre-100">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, background: i === 0 ? "linear-gradient(90deg,#9B2419,#C49A3C)" : "#DDD0BC" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center gap-2 mb-5">
            <ShoppingBag size={15} className="text-rouge" />
            <h3 className="font-bold text-encre text-sm">Produits les plus vendus</h3>
          </div>
          <div className="space-y-3">
            {TOP_PRODUCTS.map(({ name, sales, revenue }, i) => (
              <div key={name} className="flex items-center gap-3 py-2 border-b border-pierre-100 last:border-0">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black text-white flex-shrink-0" style={{ background: i < 2 ? "#9B2419" : "#DDD0BC", color: i < 2 ? "white" : "#897869" }}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-encre truncate">{name}</div>
                  <div className="text-xs text-pierre">{sales} ventes</div>
                </div>
                <div className="text-sm font-bold text-encre flex-shrink-0">{revenue}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Users growth chart */}
      <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-encre text-sm">Croissance utilisateurs</h3>
            <p className="text-pierre text-xs mt-0.5">Nouveaux comptes par mois</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-vert">
            <TrendingUp size={13} /> +12.4% ce mois
          </div>
        </div>

        {/* Line chart mockup */}
        <div className="relative h-24">
          <svg viewBox="0 0 600 96" className="w-full h-full" preserveAspectRatio="none">
            {/* Grid lines */}
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1="0" y1={i * 32} x2="600" y2={i * 32} stroke="#F2F0EC" strokeWidth="1" />
            ))}
            {/* Area fill */}
            <defs>
              <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9B2419" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#9B2419" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`M 0,${96 - (USERS_M[0] / 620) * 96} ${USERS_M.map((v, i) => `L ${(i / 11) * 600},${96 - (v / 620) * 96}`).join(" ")} L 600,96 L 0,96 Z`}
              fill="url(#userGrad)"
            />
            {/* Line */}
            <path
              d={`M 0,${96 - (USERS_M[0] / 620) * 96} ${USERS_M.map((v, i) => `L ${(i / 11) * 600},${96 - (v / 620) * 96}`).join(" ")}`}
              fill="none"
              stroke="#9B2419"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="flex justify-between mt-2">
          {MONTHS.map((m) => (
            <span key={m} className="text-[9px] text-pierre">{m}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
