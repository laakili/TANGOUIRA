"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { TrendingUp, TrendingDown, Users, Eye, Clock, CheckCircle, AlertCircle, XCircle, ArrowRight, Calendar, ShoppingBag, Package } from "lucide-react";
import { api, fmtMAD, fmtNum, fmtCompact, fmtDate, timeAgo } from "@/lib/client/api";
import { getSession } from "@/lib/adminAuth";
import { Badge, Loading } from "@/components/admin/ui";

type Period = "7j" | "30j" | "90j" | "1an";
type Kpi = { value: number; change: number | null };
interface Stats {
  kpis: Record<"revenue" | "reservations" | "orders" | "newUsers" | "visits" | "tours360", Kpi>;
  series: { label: string; revenue: number; reservations: number; orders: number }[];
  activity: { text: string; at: string; tone: string; href: string }[];
  recentUsers: { id: string; name: string; email: string; role: string; status: string; createdAt: string; country: string }[];
  recentOrders: { id: string; ref: string; customerName: string; items: { name: string }[]; total: number; status: string }[];
  upcoming: { id: string; ref: string; customerName: string; itemName: string; startDate: string; guests: number; type: string }[];
  pending: { reservations: number; orders: number; reviews: number; messages: number; lowStock: { id: string; name: string; stock: number }[] };
  totals: { users: number; tourViews: number; avgRating: number; subscribers: number };
}

const PERIOD_LABEL: Record<Period, string> = { "7j": "7 derniers jours", "30j": "30 derniers jours", "90j": "90 derniers jours", "1an": "12 derniers mois" };
const ROLE_COLOR: Record<string, string> = { super_admin: "#9B2419", admin: "#9B2419", moderator: "#9B2419", artisan: "#C49A3C", partenaire: "#1E6B5A", voyageur: "#2563EB" };

export default function AdminDashboard() {
  const [period, setPeriod] = useState<Period>("30j");
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const firstName = getSession()?.name.split(" ")[0] ?? "";

  useEffect(() => {
    let alive = true;
    api<Stats>(`/api/admin/stats?period=${period}`).then((d) => alive && setS(d)).catch((e) => alive && setErr(e.message));
    return () => { alive = false; };
  }, [period]);

  if (err) return <div className="p-6 text-rouge text-sm">{err}</div>;
  if (!s) return <Loading />;

  const max = Math.max(1, ...s.series.map((p) => p.revenue));
  const total = s.series.reduce((a, p) => a + p.revenue, 0);
  const best = s.series.reduce((a, p) => (p.revenue > a.revenue ? p : a), s.series[0]);

  const KPI = [
    { label: "Revenus", value: fmtMAD(s.kpis.revenue.value), change: s.kpis.revenue.change, icon: TrendingUp, color: "#C49A3C", bg: "#FDF8EE" },
    { label: "Réservations", value: fmtNum(s.kpis.reservations.value), change: s.kpis.reservations.change, icon: Calendar, color: "#9B2419", bg: "#FEF1EF" },
    { label: "Commandes", value: fmtNum(s.kpis.orders.value), change: s.kpis.orders.change, icon: ShoppingBag, color: "#1E6B5A", bg: "#E6F3F0" },
    { label: "Visites du site", value: fmtCompact(s.kpis.visits.value), change: s.kpis.visits.change, icon: Eye, color: "#2563EB", bg: "#EFF6FF" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Tableau de bord</h1>
          <p className="text-pierre text-sm mt-0.5 first-letter:uppercase">
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}{firstName && ` — Bienvenue, ${firstName}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(["7j", "30j", "90j", "1an"] as Period[]).map((p) => (
            <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${period === p ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100 border border-pierre-200 bg-white"}`}>{p}</button>
          ))}
          <Link href="/admin/analytics" className="btn btn-rouge text-xs py-2 px-4 hidden md:inline-flex">Analytiques <ArrowRight size={13} /></Link>
        </div>
      </div>

      {/* À traiter */}
      {(s.pending.reservations + s.pending.reviews + s.pending.messages + s.pending.lowStock.length) > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { n: s.pending.reservations, l: "réservations à confirmer", h: "/admin/reservations?status=en%20attente", c: "#9B2419" },
            { n: s.pending.orders, l: "commandes à préparer", h: "/admin/marketplace?tab=commandes", c: "#1E6B5A" },
            { n: s.pending.reviews, l: "avis à modérer", h: "/admin/avis", c: "#C49A3C" },
            { n: s.pending.messages, l: "messages non lus", h: "/admin/messages", c: "#2563EB" },
          ].map(({ n, l, h, c }) => (
            <Link key={l} href={h} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-pierre-200/60 hover:border-or transition-colors">
              <span className="text-2xl font-black" style={{ color: c }}>{n}</span>
              <span className="text-xs text-brun-700 leading-tight">{l}</span>
            </Link>
          ))}
        </div>
      )}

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
            {change === null ? <div className="text-xs text-pierre">Pas de période de comparaison</div> : (
              <div className={`flex items-center gap-1 text-xs font-semibold ${change >= 0 ? "text-vert" : "text-rouge"}`}>
                {change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {change > 0 ? "+" : ""}{change}% <span className="text-pierre font-normal">vs période précédente</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-encre text-sm">Revenus (réservations + marketplace)</h3>
              <p className="text-pierre text-xs mt-0.5">{PERIOD_LABEL[period]} — en MAD</p>
            </div>
          </div>
          <div className="flex items-end gap-[3px] h-40">
            {s.series.map((p, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group h-full justify-end relative">
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full hidden group-hover:block bg-encre text-white text-[10px] px-2 py-1 rounded-md whitespace-nowrap z-10">
                  {p.label} : {fmtMAD(p.revenue)} · {p.reservations} rés. · {p.orders} cmd.
                </div>
                <div className="w-full rounded-t-md transition-all group-hover:opacity-80" style={{ height: `${Math.max(2, (p.revenue / max) * 100)}%`, background: i === s.series.length - 1 ? "linear-gradient(180deg,#9B2419,#C49A3C)" : "#E2D4C4" }} />
                {(s.series.length <= 14 || i % Math.ceil(s.series.length / 10) === 0) && <span className="text-[9px] text-pierre">{p.label}</span>}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-pierre-100">
            <div><span className="text-xs text-pierre">Total période</span><div className="font-bold text-encre text-sm">{fmtMAD(total)}</div></div>
            <div className="w-px h-8 bg-pierre-200" />
            <div><span className="text-xs text-pierre">Meilleur point</span><div className="font-bold text-vert text-sm">{best.label} — {fmtMAD(best.revenue)}</div></div>
            <div className="w-px h-8 bg-pierre-200" />
            <div><span className="text-xs text-pierre">Évolution</span>
              {s.kpis.revenue.change === null ? <div className="font-bold text-sm text-pierre">—</div> : (
                <div className={`font-bold text-sm flex items-center gap-1 ${s.kpis.revenue.change >= 0 ? "text-vert" : "text-rouge"}`}>{s.kpis.revenue.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {s.kpis.revenue.change > 0 ? "+" : ""}{s.kpis.revenue.change}%</div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <h3 className="font-bold text-encre text-sm mb-4">Activité récente</h3>
          <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
            {s.activity.map((a, i) => (
              <Link key={i} href={a.href} className="flex items-start gap-3 group">
                <div className="flex-shrink-0 mt-0.5">
                  {a.tone === "success" && <CheckCircle size={13} className="text-vert" />}
                  {a.tone === "warning" && <AlertCircle size={13} className="text-or" />}
                  {a.tone === "danger" && <XCircle size={13} className="text-rouge" />}
                  {a.tone === "info" && <div className="w-2 h-2 rounded-full mt-1 ml-0.5" style={{ background: "#2563EB" }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-brun-700 leading-snug group-hover:text-rouge">{a.text}</p>
                  <p className="text-[10px] text-pierre mt-0.5 flex items-center gap-1"><Clock size={9} /> {timeAgo(a.at)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-pierre-100">
            <h3 className="font-bold text-encre text-sm">Nouveaux inscrits</h3>
            <Link href="/admin/users" className="text-xs text-rouge font-medium">Gérer →</Link>
          </div>
          <div className="divide-y divide-pierre-100">
            {s.recentUsers.map((u) => (
              <div key={u.id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: ROLE_COLOR[u.role] ?? "#9B2419" }}>{u.name.charAt(0)}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-encre truncate">{u.name}</div>
                  <div className="text-xs text-pierre truncate">{u.country} · {u.role}</div>
                </div>
                <span className="text-[10px] text-pierre whitespace-nowrap">{timeAgo(u.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-pierre-100">
            <h3 className="font-bold text-encre text-sm">Commandes récentes</h3>
            <Link href="/admin/marketplace?tab=commandes" className="text-xs text-rouge font-medium">Gérer →</Link>
          </div>
          <div className="divide-y divide-pierre-100">
            {s.recentOrders.map((o) => (
              <div key={o.id} className="flex items-center gap-3 px-5 py-3">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-encre truncate">{o.customerName}</div>
                  <div className="text-xs text-pierre truncate">{o.ref} · {o.items.map((i) => i.name).join(", ")}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="text-sm font-bold text-encre whitespace-nowrap">{fmtMAD(o.total)}</div>
                  <Badge value={o.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-pierre-100">
            <h3 className="font-bold text-encre text-sm">Prochaines arrivées</h3>
            <Link href="/admin/reservations" className="text-xs text-rouge font-medium">Planning →</Link>
          </div>
          <div className="divide-y divide-pierre-100">
            {s.upcoming.map((r) => (
              <div key={r.id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-11 text-center flex-shrink-0">
                  <div className="text-[10px] uppercase text-pierre">{new Date(r.startDate).toLocaleDateString("fr-FR", { month: "short" })}</div>
                  <div className="text-lg font-black text-rouge leading-none">{new Date(r.startDate).getDate()}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-encre truncate">{r.customerName}</div>
                  <div className="text-xs text-pierre truncate">{r.itemName} · {r.guests} pers.</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <h3 className="font-bold text-encre text-sm mb-4">Plateforme en chiffres</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Users, l: "Comptes", v: fmtNum(s.totals.users) },
              { icon: Eye, l: "Vues visites 360°", v: fmtCompact(s.totals.tourViews) },
              { icon: CheckCircle, l: "Note moyenne", v: `${s.totals.avgRating} / 5` },
              { icon: Package, l: "Abonnés newsletter", v: fmtNum(s.totals.subscribers) },
            ].map(({ icon: Icon, l, v }) => (
              <div key={l} className="flex items-center gap-3">
                <Icon size={18} className="text-or" />
                <div><div className="font-black text-encre">{v}</div><div className="text-[11px] text-pierre">{l}</div></div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-pierre-200/60" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <h3 className="font-bold text-encre text-sm mb-3">Stock faible</h3>
          {s.pending.lowStock.length === 0 ? <p className="text-xs text-pierre">Aucun produit sous le seuil de 5 unités.</p> : (
            <ul className="space-y-2">
              {s.pending.lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-xs">
                  <Link href={`/admin/marketplace?q=${encodeURIComponent(p.name)}`} className="text-brun-700 hover:text-rouge truncate">{p.name}</Link>
                  <span className={`font-bold ${p.stock === 0 ? "text-rouge" : "text-or"}`}>{p.stock} restant(s)</span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[10px] text-pierre mt-3">Mis à jour {fmtDate(new Date().toISOString(), true)}</p>
        </div>
      </div>
    </div>
  );
}
