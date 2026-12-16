"use client";
import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Users, Eye, ShoppingBag, Calendar, Sparkles, Clock, MousePointerClick, Camera } from "lucide-react";
import { api, fmtMAD, fmtNum, fmtCompact } from "@/lib/client/api";
import { Loading, PageHeader, ExportButton, card, cardShadow } from "@/components/admin/ui";

type Period = "7j" | "30j" | "90j" | "1an";
type Kpi = { value: number; change: number | null };
type Share = { label: string; value: number; pct: number };
interface Stats {
  kpis: Record<"revenue" | "reservations" | "orders" | "newUsers" | "visits" | "pageViews" | "tours360" | "conversion", Kpi>;
  series: { label: string; revenue: number; reservations: number; orders: number; visits: number; users: number }[];
  topDestinations: { id: string; name: string; slug: string; bookings: number; views: number }[];
  topProducts: { id: string; name: string; qty: number; revenue: number; stock: number }[];
  topTours: { id: string; title: string; views: number }[];
  sources: Share[]; countries: Share[]; devices: Share[];
  reservationsByType: { type: string; count: number; revenue: number }[];
  engagement: { bounceRate: number; avgSessionSec: number; aiItineraries: number };
}

const COLORS = ["#9B2419", "#C49A3C", "#1E6B5A", "#2563EB", "#7C3AED", "#8A7A6A", "#DB2777", "#0891B2", "#65A30D"];
const TYPE_LABEL: Record<string, string> = { hebergement: "Hébergements", activite: "Activités", restaurant: "Restaurants", transport: "Transport", fan_pack: "Packs CDM 2030", itineraire: "Circuits" };
type Metric = "revenue" | "visits" | "reservations" | "users";
const METRICS: { key: Metric; label: string; fmt: (n: number) => string }[] = [
  { key: "revenue", label: "Revenus", fmt: fmtMAD },
  { key: "visits", label: "Visites", fmt: fmtNum },
  { key: "reservations", label: "Réservations", fmt: fmtNum },
  { key: "users", label: "Inscriptions", fmt: fmtNum },
];

function Donut({ data }: { data: Share[] }) {
  const ends = data.reduce<number[]>((a, d) => [...a, (a[a.length - 1] ?? 0) + d.pct], []);
  const stops = data.map((d, i) => `${COLORS[i % COLORS.length]} ${ends[i] - d.pct}% ${ends[i]}%`).join(", ");
  return <div className="w-28 h-28 rounded-full flex-shrink-0" style={{ background: `conic-gradient(${stops})`, mask: "radial-gradient(circle, transparent 52%, #000 53%)", WebkitMask: "radial-gradient(circle, transparent 52%, #000 53%)" }} aria-hidden />;
}

function ShareCard({ title, data }: { title: string; data: Share[] }) {
  return (
    <div className={`${card} p-5`} style={cardShadow}>
      <h3 className="font-bold text-encre text-sm mb-4">{title}</h3>
      <div className="flex items-center gap-5">
        <Donut data={data} />
        <ul className="flex-1 space-y-1.5 min-w-0">
          {data.slice(0, 6).map((d, i) => (
            <li key={d.label} className="flex items-center gap-2 text-xs">
              <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="flex-1 truncate text-brun-700">{d.label}</span>
              <span className="font-bold text-encre">{d.pct} %</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function AdminAnalytics() {
  const [period, setPeriod] = useState<Period>("1an");
  const [metric, setMetric] = useState<Metric>("revenue");
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => {
    let alive = true;
    setS(null);
    api<Stats>(`/api/admin/stats?period=${period}`).then((d) => alive && setS(d)).catch(() => {});
    return () => { alive = false; };
  }, [period]);

  const m = METRICS.find((x) => x.key === metric)!;

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Analytiques" subtitle="Performance de la plateforme, calculée depuis la base de données">
        <ExportButton collection="analytics_daily" />
        {(["7j", "30j", "90j", "1an"] as Period[]).map((p) => (
          <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${period === p ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100 border border-pierre-200 bg-white"}`}>{p}</button>
        ))}
      </PageHeader>

      {!s ? <Loading /> : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { label: "Revenus", value: fmtMAD(s.kpis.revenue.value), k: s.kpis.revenue, icon: TrendingUp, color: "#C49A3C", bg: "#FDF8EE" },
              { label: "Visites", value: fmtCompact(s.kpis.visits.value), k: s.kpis.visits, icon: Eye, color: "#2563EB", bg: "#EFF6FF" },
              { label: "Réservations", value: fmtNum(s.kpis.reservations.value), k: s.kpis.reservations, icon: Calendar, color: "#9B2419", bg: "#FEF1EF" },
              { label: "Commandes", value: fmtNum(s.kpis.orders.value), k: s.kpis.orders, icon: ShoppingBag, color: "#1E6B5A", bg: "#E6F3F0" },
              { label: "Nouveaux comptes", value: fmtNum(s.kpis.newUsers.value), k: s.kpis.newUsers, icon: Users, color: "#7C3AED", bg: "#F3EEFF" },
              { label: "Pages vues", value: fmtCompact(s.kpis.pageViews.value), k: s.kpis.pageViews, icon: MousePointerClick, color: "#0891B2", bg: "#E7F7FB" },
              { label: "Visites 360° lancées", value: fmtCompact(s.kpis.tours360.value), k: s.kpis.tours360, icon: Camera, color: "#C49A3C", bg: "#FDF8EE" },
              { label: "Taux de conversion", value: `${s.kpis.conversion.value.toFixed(2)} %`, k: null, icon: Sparkles, color: "#1E6B5A", bg: "#E6F3F0" },
            ].map(({ label, value, k, icon: Icon, color, bg }) => (
              <div key={label} className={`${card} p-5`} style={cardShadow}>
                <div className="flex items-start justify-between mb-3">
                  <div><p className="text-pierre text-xs font-medium uppercase tracking-wide">{label}</p><p className="text-2xl font-black text-encre mt-1">{value}</p></div>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}><Icon size={18} style={{ color }} /></div>
                </div>
                {k && k.change === null ? <div className="text-xs text-pierre">Pas de période de comparaison</div> : k && k.change !== null ? (
                  <div className={`flex items-center gap-1 text-xs font-semibold ${k.change >= 0 ? "text-vert" : "text-rouge"}`}>{k.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{k.change > 0 ? "+" : ""}{k.change}% <span className="text-pierre font-normal">vs période précédente</span></div>
                ) : <div className="text-xs text-pierre">Réservations + commandes / visites</div>}
              </div>
            ))}
          </div>

          <div className={`${card} p-5`} style={cardShadow}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h3 className="font-bold text-encre text-sm">Évolution — {m.label}</h3>
              <div className="flex gap-1">
                {METRICS.map((x) => (
                  <button key={x.key} onClick={() => setMetric(x.key)} className={`px-3 py-1 rounded-lg text-xs font-semibold ${metric === x.key ? "bg-encre text-white" : "text-pierre hover:bg-pierre-100"}`}>{x.label}</button>
                ))}
              </div>
            </div>
            {(() => {
              const vals = s.series.map((p) => p[metric]);
              const max = Math.max(1, ...vals);
              return (
                <div className="flex items-end gap-[3px] h-52">
                  {s.series.map((p, i) => (
                    <div key={i} className="flex-1 h-full flex flex-col justify-end items-center gap-1 group relative">
                      <div className="absolute -top-1 -translate-y-full hidden group-hover:block bg-encre text-white text-[10px] px-2 py-1 rounded-md whitespace-nowrap z-10">{p.label} : {m.fmt(p[metric])}</div>
                      <div className="w-full rounded-t-md group-hover:opacity-80 transition-all" style={{ height: `${Math.max(1.5, (p[metric] / max) * 100)}%`, background: "linear-gradient(180deg,#9B2419,#C49A3C)" }} />
                      {(s.series.length <= 14 || i % Math.ceil(s.series.length / 12) === 0) && <span className="text-[9px] text-pierre">{p.label}</span>}
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <ShareCard title="Sources de trafic" data={s.sources} />
            <ShareCard title="Pays des visiteurs" data={s.countries} />
            <ShareCard title="Appareils" data={s.devices} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className={`${card} p-5`} style={cardShadow}>
              <h3 className="font-bold text-encre text-sm mb-4">Destinations les plus réservées</h3>
              {(() => { const max = Math.max(1, ...s.topDestinations.map((d) => d.bookings)); return (
                <div className="space-y-3">
                  {s.topDestinations.map((d) => (
                    <div key={d.id}>
                      <div className="flex justify-between text-xs mb-1"><span className="font-semibold text-encre">{d.name}</span><span className="text-pierre">{d.bookings} rés. · {fmtCompact(d.views)} vues</span></div>
                      <div className="h-2 rounded-full bg-pierre-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${(d.bookings / max) * 100}%`, background: "linear-gradient(90deg,#9B2419,#C49A3C)" }} /></div>
                    </div>
                  ))}
                </div>
              ); })()}
            </div>
            <div className={`${card} overflow-hidden`} style={cardShadow}>
              <h3 className="font-bold text-encre text-sm px-5 pt-5 pb-3">Meilleures ventes marketplace</h3>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-pierre-100">
                  {s.topProducts.map((p, i) => (
                    <tr key={p.id}><td className="pl-5 py-2.5 text-xs font-black text-pierre w-6">{i + 1}</td><td className="py-2.5 text-encre font-medium truncate max-w-[220px]">{p.name}</td><td className="py-2.5 text-xs text-pierre text-right">{p.qty} vendus</td><td className="pr-5 py-2.5 text-xs font-bold text-right whitespace-nowrap">{fmtMAD(p.revenue)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className={`${card} p-5`} style={cardShadow}>
              <h3 className="font-bold text-encre text-sm mb-4">Réservations par type</h3>
              <ul className="space-y-2.5">
                {s.reservationsByType.sort((a, b) => b.revenue - a.revenue).map((t) => (
                  <li key={t.type} className="flex items-center justify-between text-xs"><span className="text-brun-700">{TYPE_LABEL[t.type] ?? t.type}</span><span><b className="text-encre">{t.count}</b> · {fmtMAD(t.revenue)}</span></li>
                ))}
              </ul>
            </div>
            <div className={`${card} p-5`} style={cardShadow}>
              <h3 className="font-bold text-encre text-sm mb-4">Visites 360° les plus vues</h3>
              <ul className="space-y-2.5">
                {s.topTours.map((t) => <li key={t.id} className="flex items-center justify-between gap-3 text-xs"><span className="text-brun-700 truncate">{t.title}</span><b className="text-encre">{fmtCompact(t.views)}</b></li>)}
              </ul>
            </div>
            <div className={`${card} p-5`} style={cardShadow}>
              <h3 className="font-bold text-encre text-sm mb-4">Engagement</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center justify-between"><span className="flex items-center gap-2 text-brun-700"><Clock size={14} className="text-or" /> Durée moyenne de session</span><b>{Math.floor(s.engagement.avgSessionSec / 60)} min {s.engagement.avgSessionSec % 60} s</b></li>
                <li className="flex items-center justify-between"><span className="flex items-center gap-2 text-brun-700"><TrendingDown size={14} className="text-or" /> Taux de rebond</span><b>{s.engagement.bounceRate} %</b></li>
                <li className="flex items-center justify-between"><span className="flex items-center gap-2 text-brun-700"><Sparkles size={14} className="text-or" /> Itinéraires IA générés</span><b>{fmtNum(s.engagement.aiItineraries)}</b></li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
