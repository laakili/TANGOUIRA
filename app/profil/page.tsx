"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  User, Heart, Calendar, Star, Settings, Award, ShoppingBag, MapPin, LayoutDashboard, Package,
  TrendingUp, LogOut, ChevronRight, Clock, Building2, BarChart2, Truck, Lock, Sparkles, XCircle,
  CheckCircle, Loader2, Eye,
} from "lucide-react";
import { api, toast, fmtMAD, fmtDate, fmtNum } from "@/lib/client/api";
import { useSession, logoutUser, requestLogin, setSessionUser, type SessionUser } from "@/lib/client/session";
import type { Reservation, Order, Review, Product } from "@/lib/types";

// ── Types ─────────────────────────────────────────────────────
type Role = "admin" | "artisan" | "voyageur" | "partenaire";
type Fav = { id: string; targetType: string; targetId: string; label: string; image: string; href: string };
type SavedItin = { id: string; title: string; days: number; destinations: string[]; image: string; createdAt?: string; budget: string };
type ArtisanPro = { kind: "artisan"; commission: number; products: Product[]; orders: Order[]; gross: number; net: number; units: number; months: { label: string; value: number }[] };
type PartnerPro = { kind: "partenaire"; establishment: { name: string; image: string; location?: string; rating: number; pricePerNight?: number } | null; bookings: Reservation[]; revenue: number; upcoming: number; pending: number; reviews: Review[] };
interface Account {
  user: SessionUser;
  reservations: Reservation[];
  orders: Order[];
  reviews: Review[];
  itineraries: SavedItin[];
  favorites: Fav[];
  pro: ArtisanPro | PartnerPro | null;
}

const toRole = (r: string): Role => (["super_admin", "admin", "moderator"].includes(r) ? "admin" : (r as Role));
const roleColor: Record<Role, string> = { admin: "#9B2419", artisan: "#C49A3C", voyageur: "#2563EB", partenaire: "#1E6B5A" };
const roleBg: Record<Role, string> = {
  admin: "linear-gradient(135deg,#9B2419,#C49A3C)", artisan: "linear-gradient(135deg,#C49A3C,#8B6914)",
  voyageur: "linear-gradient(135deg,#1D4ED8,#2563EB)", partenaire: "linear-gradient(135deg,#1E6B5A,#145C4B)",
};
const roleLabel: Record<Role, string> = { admin: "Administrateur", artisan: "Artisan", voyageur: "Voyageur", partenaire: "Partenaire" };
const roleEmoji: Record<Role, string> = { admin: "⚙️", artisan: "🏺", voyageur: "✈️", partenaire: "🤝" };
const TYPE_LABEL: Record<string, string> = { hebergement: "Hébergement", activite: "Activité", restaurant: "Restaurant", transport: "Transport", fan_pack: "Pack CDM 2030", itineraire: "Circuit" };
const TIERS = [{ name: "Explorateur", min: 0 }, { name: "Voyageur", min: 500 }, { name: "Ambassadeur", min: 1500 }, { name: "Légende", min: 4000 }];

// ── UI partagée ───────────────────────────────────────────────
function SectionCard({ title, action, children }: { title?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(25,18,8,.07)" }}>
      {title && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-pierre-100">
          <h3 className="font-bold text-encre text-sm">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

function KpiCard({ icon, value, label, color, sub }: { icon: React.ReactNode; value: string | number; label: string; color: string; sub?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-pierre-200/60 p-4" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}16`, color }}>{icon}</div>
      <div className="text-2xl font-black text-encre">{value}</div>
      <div className="text-pierre text-xs mt-0.5">{label}</div>
      {sub && <div className="text-[11px] font-semibold mt-1" style={{ color }}>{sub}</div>}
    </div>
  );
}

const BADGE: Record<string, [string, string]> = {
  "confirmé": ["#E6F3F0", "#1E6B5A"], "livrée": ["#E6F3F0", "#1E6B5A"], "publié": ["#E6F3F0", "#1E6B5A"],
  "en attente": ["#FDF8EE", "#C49A3C"], "en préparation": ["#FDF8EE", "#C49A3C"],
  "expédiée": ["#EFF6FF", "#2563EB"], "terminé": ["#F4F4F2", "#6B5D50"],
  "annulé": ["#FEF1EF", "#9B2419"], "annulée": ["#FEF1EF", "#9B2419"], "rejeté": ["#FEF1EF", "#9B2419"],
};
function StatusBadge({ status }: { status: string }) {
  const [bg, color] = BADGE[status] ?? ["#F4F4F2", "#897869"];
  return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize whitespace-nowrap" style={{ background: bg, color }}>{status}</span>;
}

function Empty({ text, cta }: { text: string; cta?: React.ReactNode }) {
  return <div className="px-5 py-10 text-center text-sm text-pierre">{text}{cta && <div className="mt-3">{cta}</div>}</div>;
}

function MiniBar({ data, color }: { data: { label: string; value: number }[]; color: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-2 h-28">
      {data.map((d, i) => (
        <div key={i} className="flex-1 h-full flex flex-col justify-end items-center gap-1" title={`${d.label} : ${fmtMAD(d.value)}`}>
          <div className="w-full rounded-t" style={{ height: `${Math.max(3, (d.value / max) * 100)}%`, background: i === data.length - 1 ? color : `${color}40` }} />
          <span className="text-[10px] text-pierre">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function Tabs({ tabs, tab, setTab, color }: { tabs: { id: string; label: string; icon: typeof User; count?: number }[]; tab: string; setTab: (t: string) => void; color: string }) {
  return (
    <div className="lg:w-56 flex-shrink-0">
      <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden flex lg:flex-col overflow-x-auto" style={{ boxShadow: "0 2px 12px rgba(25,18,8,.07)" }}>
        {tabs.map(({ id, label, icon: Icon, count }) => (
          <button key={id} onClick={() => setTab(id)} className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors"
            style={tab === id ? { background: `${color}10`, color, boxShadow: `inset 3px 0 0 ${color}` } : { color: "#6B5B4E" }}>
            <Icon size={15} /> {label}
            {count !== undefined && count > 0 && <span className="ml-auto text-[10px] px-1.5 rounded-full" style={{ background: `${color}18`, color }}>{count}</span>}
            {tab === id && count === undefined && <ChevronRight size={12} className="ml-auto hidden lg:block" />}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Listes réutilisables ──────────────────────────────────────
function ReservationsList({ rows, onCancel, limit }: { rows: Reservation[]; onCancel?: (r: Reservation) => void; limit?: number }) {
  const today = new Date().toISOString().slice(0, 10);
  const list = limit ? rows.slice(0, limit) : rows;
  if (!list.length) return <Empty text="Aucune réservation pour le moment." cta={<Link href="/reserver/hebergements" className="btn-primary px-4 py-2 text-xs">Réserver un séjour</Link>} />;
  return (
    <div className="divide-y divide-pierre-100">
      {list.map((r) => {
        const cancellable = onCancel && (r.status === "en attente" || r.status === "confirmé") && Date.parse(r.startDate) - Date.now() > 48 * 3_600_000;
        return (
          <div key={r.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4">
            <div className="w-12 text-center flex-shrink-0">
              <div className="text-[10px] uppercase text-pierre">{new Date(r.startDate).toLocaleDateString("fr-FR", { month: "short" })}</div>
              <div className="text-xl font-black leading-none" style={{ color: r.startDate >= today ? "#9B2419" : "#8A7A6A" }}>{new Date(r.startDate).getDate()}</div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-encre text-sm truncate">{r.itemName}</div>
              <div className="text-xs text-pierre">{TYPE_LABEL[r.type]} · {r.ref} · {r.guests} pers.{r.endDate && ` · jusqu'au ${fmtDate(r.endDate)}`}{r.time && ` · ${r.time}`}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-encre whitespace-nowrap">{fmtMAD(r.total)}</span>
              <StatusBadge status={r.status} />
              {cancellable && <button onClick={() => onCancel!(r)} className="text-xs text-pierre hover:text-rouge flex items-center gap-1"><XCircle size={13} /> Annuler</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function OrdersList({ rows }: { rows: Order[] }) {
  if (!rows.length) return <Empty text="Aucune commande." cta={<Link href="/marketplace" className="btn-primary px-4 py-2 text-xs">Découvrir la marketplace</Link>} />;
  const STEPS = ["en attente", "en préparation", "expédiée", "livrée"];
  return (
    <div className="divide-y divide-pierre-100">
      {rows.map((o) => {
        const step = STEPS.indexOf(o.status);
        return (
          <div key={o.id} className="px-5 py-4">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div><span className="font-bold text-encre text-sm">{o.ref}</span><span className="text-xs text-pierre ml-2">{fmtDate(o.createdAt)}</span></div>
              <div className="flex items-center gap-2"><span className="font-bold text-sm">{fmtMAD(o.total)}</span><StatusBadge status={o.status} /></div>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {o.items.map((l, i) => (
                <div key={i} className="flex items-center gap-2 bg-[#FAF8F4] rounded-lg pr-3 flex-shrink-0">
                  {l.image && <img src={l.image} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                  <span className="text-xs text-brun-700 max-w-[180px] truncate">{l.quantity}× {l.name}</span>
                </div>
              ))}
            </div>
            {o.status !== "annulée" && (
              <div className="flex items-center gap-1 mt-3">
                {STEPS.map((s, i) => <div key={s} className="flex-1 h-1.5 rounded-full" style={{ background: i <= step ? "#1E6B5A" : "#E7DFD3" }} title={s} />)}
              </div>
            )}
            {o.trackingNumber && <div className="text-[11px] text-pierre mt-1.5 flex items-center gap-1"><Truck size={11} /> Suivi : {o.trackingNumber}</div>}
          </div>
        );
      })}
    </div>
  );
}

function AccountSettings({ user, color, onSaved }: { user: SessionUser; color: string; onSaved: (u: SessionUser) => void }) {
  const [f, setF] = useState({ name: user.name, phone: user.phone ?? "", country: user.country ?? "", city: user.city ?? "", language: user.language ?? "fr" });
  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);
  const cls = "w-full px-3 py-2.5 rounded-xl text-sm text-brun-800 outline-none border border-pierre-200 focus:border-or bg-white";

  const save = async (body: Record<string, unknown>, msg: string) => {
    setBusy(true);
    try { const u = await api<SessionUser>("/api/account", { method: "PATCH", body }); onSaved(u); toast.success(msg); setPwd({ currentPassword: "", newPassword: "" }); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <SectionCard title="Informations personnelles">
        <form onSubmit={(e) => { e.preventDefault(); save(f, "Profil mis à jour"); }} className="p-5 grid sm:grid-cols-2 gap-4">
          <label className="text-xs font-semibold text-brun-700">Nom<input className={`${cls} mt-1`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="text-xs font-semibold text-brun-700">Email<input className={`${cls} mt-1 bg-[#FAF8F4]`} value={user.email} disabled /></label>
          <label className="text-xs font-semibold text-brun-700">Téléphone<input className={`${cls} mt-1`} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
          <label className="text-xs font-semibold text-brun-700">Pays<input className={`${cls} mt-1`} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></label>
          <label className="text-xs font-semibold text-brun-700">Ville<input className={`${cls} mt-1`} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></label>
          <label className="text-xs font-semibold text-brun-700">Langue<select className={`${cls} mt-1`} value={f.language} onChange={(e) => setF({ ...f, language: e.target.value })}>{[["fr", "Français"], ["ar", "العربية"], ["en", "English"], ["es", "Español"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <div className="sm:col-span-2"><button disabled={busy} className="px-5 py-2.5 rounded-xl text-white text-sm font-bold" style={{ background: color }}>Enregistrer</button></div>
        </form>
      </SectionCard>
      <SectionCard title="Sécurité">
        <form onSubmit={(e) => { e.preventDefault(); save(pwd, "Mot de passe modifié"); }} className="p-5 grid sm:grid-cols-2 gap-4">
          <label className="text-xs font-semibold text-brun-700">Mot de passe actuel<input required type="password" autoComplete="current-password" className={`${cls} mt-1`} value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} /></label>
          <label className="text-xs font-semibold text-brun-700">Nouveau mot de passe<input required minLength={8} type="password" autoComplete="new-password" className={`${cls} mt-1`} value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} /></label>
          <div className="sm:col-span-2"><button disabled={busy} className="px-5 py-2.5 rounded-xl border border-pierre-200 text-sm font-bold text-brun-700 flex items-center gap-1.5"><Lock size={13} /> Changer le mot de passe</button></div>
        </form>
      </SectionCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VOYAGEUR (et socle commun des autres rôles)
// ─────────────────────────────────────────────────────────────
function VoyageurProfile({ data, color, reload, onUser }: { data: Account; color: string; reload: () => void; onUser: (u: SessionUser) => void }) {
  const [tab, setTab] = useState(() => (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tab")) || "apercu");
  const { user, reservations, orders, favorites, itineraries, reviews } = data;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = reservations.filter((r) => r.startDate >= today && r.status !== "annulé").sort((a, b) => a.startDate.localeCompare(b.startDate));
  const points = user.points ?? 0;
  const tier = [...TIERS].reverse().find((t) => points >= t.min)!;
  const next = TIERS[TIERS.indexOf(tier) + 1];

  const cancel = async (r: Reservation) => {
    if (!confirm(`Annuler la réservation ${r.ref} ?`)) return;
    try { await api(`/api/reservations/${r.id}`, { method: "DELETE" }); toast.success("Réservation annulée"); reload(); }
    catch (e) { toast.error((e as Error).message); }
  };
  const unfav = async (f: Fav) => {
    try { await api("/api/favorites", { body: { targetType: f.targetType, targetId: f.targetId } }); toast.success("Retiré des favoris"); reload(); }
    catch (e) { toast.error((e as Error).message); }
  };

  const TABS = [
    { id: "apercu", label: "Aperçu", icon: BarChart2 },
    { id: "reservations", label: "Réservations", icon: Calendar, count: reservations.length },
    { id: "commandes", label: "Commandes", icon: ShoppingBag, count: orders.length },
    { id: "itineraires", label: "Itinéraires", icon: MapPin, count: itineraries.length },
    { id: "favoris", label: "Favoris", icon: Heart, count: favorites.length },
    { id: "avis", label: "Mes avis", icon: Star, count: reviews.length },
    { id: "fidelite", label: "Fidélité", icon: Award },
    { id: "compte", label: "Mon compte", icon: Settings },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <Tabs tabs={TABS} tab={tab} setTab={setTab} color={color} />
      <div className="flex-1 min-w-0 space-y-5">
        {tab === "apercu" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard icon={<Calendar size={17} />} value={reservations.filter((r) => r.status !== "annulé").length} label="Réservations" color={color} sub={upcoming.length ? `${upcoming.length} à venir` : undefined} />
              <KpiCard icon={<ShoppingBag size={17} />} value={orders.length} label="Commandes" color="#C49A3C" />
              <KpiCard icon={<Heart size={17} />} value={favorites.length} label="Favoris" color="#9B2419" />
              <KpiCard icon={<Award size={17} />} value={fmtNum(points)} label="Points fidélité" color="#1E6B5A" sub={tier.name} />
            </div>
            <SectionCard title="Prochains départs" action={<button onClick={() => setTab("reservations")} className="text-xs font-medium" style={{ color }}>Tout voir →</button>}>
              <ReservationsList rows={upcoming} limit={4} onCancel={cancel} />
            </SectionCard>
            <div className="grid md:grid-cols-2 gap-5">
              <SectionCard title="Dernière commande"><OrdersList rows={orders.slice(0, 1)} /></SectionCard>
              <SectionCard title="Planifier mon prochain voyage">
                <div className="p-5 space-y-3">
                  <p className="text-sm text-brun-700">Composez un itinéraire jour par jour selon vos envies, puis réservez chaque étape.</p>
                  <Link href="/itineraires/creer" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-bold" style={{ background: color }}><Sparkles size={14} /> Créer un itinéraire</Link>
                </div>
              </SectionCard>
            </div>
          </>
        )}

        {tab === "reservations" && <SectionCard title={`Mes réservations (${reservations.length})`}><ReservationsList rows={reservations} onCancel={cancel} /></SectionCard>}
        {tab === "commandes" && <SectionCard title={`Mes commandes (${orders.length})`}><OrdersList rows={orders} /></SectionCard>}

        {tab === "itineraires" && (
          <SectionCard title="Itinéraires sauvegardés" action={<Link href="/itineraires/creer" className="text-xs font-medium" style={{ color }}>+ Nouveau</Link>}>
            {itineraries.length === 0 ? <Empty text="Aucun itinéraire sauvegardé." cta={<Link href="/itineraires/creer" className="btn-primary px-4 py-2 text-xs">Créer avec l&apos;IA</Link>} /> : (
              <div className="grid sm:grid-cols-2 gap-4 p-5">
                {itineraries.map((it) => (
                  <Link key={it.id} href={`/itineraires/${it.id}`} className="rounded-xl overflow-hidden border border-pierre-200 hover:shadow-md transition-shadow">
                    {it.image && <img src={it.image} alt="" className="w-full h-28 object-cover" />}
                    <div className="p-3"><div className="font-semibold text-sm text-encre line-clamp-1">{it.title}</div><div className="text-xs text-pierre">{it.days} jours · {it.destinations.join(" → ")}</div></div>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === "favoris" && (
          <SectionCard title="Mes favoris">
            {favorites.length === 0 ? <Empty text="Ajoutez des destinations et des produits à vos favoris avec le ♥." /> : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
                {favorites.map((f) => (
                  <div key={f.id} className="relative rounded-xl overflow-hidden border border-pierre-200 group">
                    <Link href={f.href}><img src={f.image} alt="" className="w-full h-28 object-cover" /><div className="p-3 text-sm font-semibold text-encre line-clamp-1">{f.label}</div></Link>
                    <button onClick={() => unfav(f)} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-rouge" aria-label="Retirer"><Heart size={14} className="fill-current" /></button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === "avis" && (
          <SectionCard title="Mes avis">
            {reviews.length === 0 ? <Empty text="Vous n'avez pas encore laissé d'avis." /> : (
              <div className="divide-y divide-pierre-100">
                {reviews.map((r) => (
                  <div key={r.id} className="px-5 py-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={12} className={i <= r.rating ? "fill-or text-or" : "text-pierre-200"} />)}</span>
                      <span className="text-sm font-semibold text-encre">{r.targetName}</span>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="text-sm text-brun-700">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === "fidelite" && (
          <SectionCard title="Programme de fidélité">
            <div className="p-6">
              <div className="flex items-center justify-between mb-2"><span className="font-black text-2xl" style={{ color }}>{fmtNum(points)} pts</span><span className="text-sm font-bold text-encre">Niveau {tier.name}</span></div>
              {next ? (
                <>
                  <div className="h-2.5 rounded-full bg-pierre-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${((points - tier.min) / (next.min - tier.min)) * 100}%`, background: color }} /></div>
                  <p className="text-xs text-pierre mt-2">Encore {fmtNum(next.min - points)} points pour atteindre le niveau {next.name}.</p>
                </>
              ) : <p className="text-sm text-vert font-semibold">Niveau maximal atteint 🎉</p>}
              <ul className="mt-6 grid sm:grid-cols-2 gap-3 text-sm text-brun-700">
                <li className="p-3 rounded-xl bg-[#FAF8F4]">🧾 1 point pour 20 MAD dépensés</li>
                <li className="p-3 rounded-xl bg-[#FAF8F4]">🗺️ 20 points par itinéraire sauvegardé</li>
                <li className="p-3 rounded-xl bg-[#FAF8F4]">🎁 100 points offerts à l&apos;inscription</li>
                <li className="p-3 rounded-xl bg-[#FAF8F4]">👑 Avantages exclusifs dès le niveau Ambassadeur</li>
              </ul>
            </div>
          </SectionCard>
        )}

        {tab === "compte" && <AccountSettings user={user} color={color} onSaved={onUser} />}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ARTISAN
// ─────────────────────────────────────────────────────────────
function ArtisanProfile({ data, color, reload, onUser }: { data: Account; color: string; reload: () => void; onUser: (u: SessionUser) => void }) {
  const [tab, setTab] = useState("apercu");
  const pro = data.pro as ArtisanPro;
  const TABS = [
    { id: "apercu", label: "Tableau de bord", icon: BarChart2 },
    { id: "boutique", label: "Ma boutique", icon: Package, count: pro.products.length },
    { id: "ventes", label: "Ventes", icon: ShoppingBag, count: pro.orders.length },
    { id: "voyage", label: "Mes voyages", icon: Calendar },
    { id: "compte", label: "Mon compte", icon: Settings },
  ];
  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <Tabs tabs={TABS} tab={tab} setTab={setTab} color={color} />
      <div className="flex-1 min-w-0 space-y-5">
        {tab === "apercu" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard icon={<TrendingUp size={17} />} value={fmtMAD(pro.net)} label="Revenus nets" color={color} sub={`Commission ${pro.commission} %`} />
              <KpiCard icon={<ShoppingBag size={17} />} value={pro.orders.length} label="Commandes" color="#9B2419" />
              <KpiCard icon={<Package size={17} />} value={pro.units} label="Pièces vendues" color="#1E6B5A" />
              <KpiCard icon={<Star size={17} />} value={(pro.products.reduce((a, p) => a + p.rating, 0) / Math.max(1, pro.products.length)).toFixed(1)} label="Note moyenne" color="#2563EB" />
            </div>
            <SectionCard title="Chiffre d'affaires — 6 derniers mois"><div className="p-5"><MiniBar data={pro.months} color={color} /></div></SectionCard>
            <SectionCard title="Dernières ventes"><OrdersList rows={pro.orders.slice(0, 3)} /></SectionCard>
          </>
        )}
        {tab === "boutique" && (
          <SectionCard title="Mes produits en ligne">
            <div className="divide-y divide-pierre-100">
              {pro.products.map((p) => (
                <div key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <img src={p.images[0]} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0"><div className="text-sm font-semibold text-encre truncate">{p.name}</div><div className="text-xs text-pierre">{fmtMAD(p.price)} · {p.category}</div></div>
                  <span className={`text-xs font-bold ${p.stock <= 5 ? "text-rouge" : "text-vert"}`}>Stock {p.stock}</span>
                  <Link href={`/marketplace/produit/${p.id}`} className="p-1.5 text-pierre hover:text-encre" aria-label="Voir"><Eye size={14} /></Link>
                </div>
              ))}
            </div>
            <p className="px-5 py-3 text-xs text-pierre border-t border-pierre-100">Pour ajouter un produit ou modifier un stock, contactez l&apos;équipe marketplace via la page <Link href="/contact?type=partenariat" className="underline">Contact</Link>.</p>
          </SectionCard>
        )}
        {tab === "ventes" && <SectionCard title="Commandes contenant mes pièces"><OrdersList rows={pro.orders} /></SectionCard>}
        {tab === "voyage" && <VoyageurProfile data={data} color={color} reload={reload} onUser={onUser} />}
        {tab === "compte" && <AccountSettings user={data.user} color={color} onSaved={onUser} />}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PARTENAIRE
// ─────────────────────────────────────────────────────────────
function PartenaireProfile({ data, color, reload, onUser }: { data: Account; color: string; reload: () => void; onUser: (u: SessionUser) => void }) {
  const [tab, setTab] = useState("apercu");
  const [busy, setBusy] = useState<string | null>(null);
  const pro = data.pro as PartnerPro | null;
  if (!pro) return <AccountSettings user={data.user} color={color} onSaved={onUser} />;

  const act = async (r: Reservation, status: "confirmé" | "annulé") => {
    setBusy(r.id);
    try { await api(`/api/account/bookings/${r.id}`, { method: "PATCH", body: { status } }); toast.success(status === "confirmé" ? "Réservation confirmée" : "Réservation refusée"); reload(); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(null); }
  };

  const TABS = [
    { id: "apercu", label: "Tableau de bord", icon: BarChart2 },
    { id: "reservations", label: "Réservations reçues", icon: Calendar, count: pro.pending },
    { id: "avis", label: "Avis clients", icon: Star, count: pro.reviews.length },
    { id: "compte", label: "Mon compte", icon: Settings },
  ];
  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <Tabs tabs={TABS} tab={tab} setTab={setTab} color={color} />
      <div className="flex-1 min-w-0 space-y-5">
        {tab === "apercu" && (
          <>
            {pro.establishment && (
              <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden flex items-center gap-4 p-4">
                <img src={pro.establishment.image} alt="" className="w-20 h-20 rounded-xl object-cover" />
                <div><div className="flex items-center gap-2 font-bold text-encre"><Building2 size={15} style={{ color }} /> {pro.establishment.name}</div><div className="text-xs text-pierre">{pro.establishment.location} · ★ {pro.establishment.rating}</div></div>
              </div>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard icon={<TrendingUp size={17} />} value={fmtMAD(pro.revenue)} label="Chiffre d'affaires" color={color} />
              <KpiCard icon={<Calendar size={17} />} value={pro.bookings.length} label="Réservations" color="#9B2419" />
              <KpiCard icon={<Clock size={17} />} value={pro.pending} label="À confirmer" color="#C49A3C" />
              <KpiCard icon={<MapPin size={17} />} value={pro.upcoming} label="Arrivées à venir" color="#2563EB" />
            </div>
          </>
        )}
        {(tab === "apercu" || tab === "reservations") && (
          <SectionCard title={tab === "apercu" ? "Dernières réservations" : "Toutes les réservations"}>
            <div className="divide-y divide-pierre-100">
              {(tab === "apercu" ? pro.bookings.slice(0, 6) : pro.bookings).map((r) => (
                <div key={r.id} className="flex flex-col sm:flex-row sm:items-center gap-2 px-5 py-3">
                  <div className="flex-1 min-w-0"><div className="text-sm font-semibold text-encre">{r.customerName} <span className="text-xs text-pierre font-normal">· {r.ref}</span></div><div className="text-xs text-pierre">{fmtDate(r.startDate)}{r.endDate && ` → ${fmtDate(r.endDate)}`} · {r.guests} pers.{r.notes && ` · « ${r.notes} »`}</div></div>
                  <span className="text-sm font-bold">{fmtMAD(r.total)}</span>
                  <StatusBadge status={r.status} />
                  {r.status === "en attente" && (
                    <div className="flex gap-1">
                      <button disabled={busy === r.id} onClick={() => act(r, "confirmé")} className="p-1.5 rounded-lg text-vert hover:bg-[#E6F3F0]" title="Confirmer">{busy === r.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}</button>
                      <button disabled={busy === r.id} onClick={() => act(r, "annulé")} className="p-1.5 rounded-lg text-rouge hover:bg-[#FEF1EF]" title="Refuser"><XCircle size={14} /></button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>
        )}
        {tab === "avis" && (
          <SectionCard title="Avis publiés sur mon établissement">
            {pro.reviews.length === 0 ? <Empty text="Aucun avis publié." /> : (
              <div className="divide-y divide-pierre-100">
                {pro.reviews.map((r) => <div key={r.id} className="px-5 py-3"><div className="text-sm font-semibold text-encre">{"★".repeat(r.rating)} {r.author} <span className="text-xs text-pierre font-normal">{fmtDate(r.createdAt)}</span></div><p className="text-sm text-brun-700">{r.comment}</p></div>)}
              </div>
            )}
          </SectionCard>
        )}
        {tab === "compte" && <AccountSettings user={data.user} color={color} onSaved={onUser} />}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────────────────────
export default function ProfilPage() {
  const { user, loaded } = useSession();
  const [data, setData] = useState<Account | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(() => {
    api<Account>("/api/account").then((d) => { setData(d); setErr(null); }).catch((e) => setErr(e.message));
  }, []);

  useEffect(() => { if (user) load(); else setData(null); }, [user, load]);

  const onUser = (u: SessionUser) => { setSessionUser(u); setData((d) => (d ? { ...d, user: u } : d)); };
  const logout = async () => { await logoutUser(); toast.info("Vous êtes déconnecté"); };

  const role = user ? toRole(user.role) : "voyageur";
  const color = roleColor[role];
  const bg = user ? roleBg[role] : "linear-gradient(135deg,#191208,#2C1A10)";

  return (
    <div className="min-h-screen pt-16" style={{ background: "#F2F0EC" }}>
      <div className="relative overflow-hidden" style={{ background: bg }}>
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23fff' fill-opacity='1'%3E%3Cpath d='M20 0l5 10 10 2-7 8 2 11-10-5-10 5 2-11-7-8 10-2z'/%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {user ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl font-black text-white border-2 border-white/20" style={{ background: "rgba(255,255,255,.15)" }}>
                {user.avatar ?? user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>{user.name}</h1>
                  <span className="text-lg">{roleEmoji[role]}</span>
                </div>
                <p className="text-white/60 text-sm">{user.email}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: "rgba(255,255,255,.18)", color: "white" }}>{roleLabel[role]}</span>
                  {user.createdAt && <span className="text-white/50 text-xs">Membre depuis {new Date(user.createdAt).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 sm:ml-auto flex-shrink-0">
                {role === "admin" && (
                  <Link href="/admin" className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold" style={{ background: "rgba(255,255,255,.15)", color: "white" }}>
                    <LayoutDashboard size={14} /> Back-office
                  </Link>
                )}
                <button onClick={logout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                  <LogOut size={15} /> <span className="hidden sm:inline">Déconnexion</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: "rgba(255,255,255,.1)" }}><User size={32} className="text-white/50" /></div>
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>Mon espace</h1>
                <p className="text-white/50 text-sm mt-1">Connectez-vous pour retrouver vos réservations, commandes et favoris</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!loaded ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-rouge" /></div>
        ) : !user ? (
          <div className="bg-white rounded-3xl p-10 text-center max-w-xl mx-auto">
            <h2 className="text-2xl font-black text-encre mb-2" style={{ fontFamily: "var(--font-display)" }}>Bienvenue sur TANGOUIRA</h2>
            <p className="text-pierre text-sm mb-6">Créez un compte gratuit pour sauvegarder vos itinéraires, suivre vos réservations et cumuler des points de fidélité.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => requestLogin("login")} className="btn-primary px-6 py-2.5 text-sm">Se connecter</button>
              <button onClick={() => requestLogin("register")} className="px-6 py-2.5 rounded-xl border border-pierre-200 text-sm font-semibold text-brun-700">Créer un compte</button>
            </div>
            {(process.env.NEXT_PUBLIC_DEMO === "1") && <p className="text-xs text-pierre mt-6">Compte de démonstration : voyageur@tangouira.ma / Voyage2030!</p>}
            <Link href="/reservation" className="inline-flex items-center gap-1 text-xs text-rouge mt-3">Suivre une réservation sans compte →</Link>
          </div>
        ) : err ? (
          <p className="text-center text-rouge text-sm">{err}</p>
        ) : !data ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-rouge" /></div>
        ) : role === "artisan" && data.pro?.kind === "artisan" ? (
          <ArtisanProfile data={data} color={color} reload={load} onUser={onUser} />
        ) : role === "partenaire" ? (
          <PartenaireProfile data={data} color={color} reload={load} onUser={onUser} />
        ) : (
          <VoyageurProfile data={data} color={color} reload={load} onUser={onUser} />
        )}
      </div>
    </div>
  );
}
