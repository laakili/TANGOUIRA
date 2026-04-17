"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  User, Heart, Calendar, Star, Settings, Award, ShoppingBag,
  MapPin, Trophy, LayoutDashboard, Package, TrendingUp, Users,
  Eye, Edit2, Bell, Shield, LogOut, ChevronRight, Clock,
  Building2, BarChart2, Truck, Camera, Lock,
  Globe, Smartphone, CreditCard, HelpCircle,
} from "lucide-react";
import { destinations, products, itineraries } from "@/lib/data";

// ── Types ─────────────────────────────────────────────────────
type Role = "admin" | "artisan" | "voyageur" | "partenaire";
type StoredUser = { name: string; email: string; role: Role; initials: string };

const roleColor: Record<Role, string> = {
  admin: "#9B2419", artisan: "#C49A3C", voyageur: "#2563EB", partenaire: "#1E6B5A",
};
const roleBg: Record<Role, string> = {
  admin:      "linear-gradient(135deg,#9B2419,#C49A3C)",
  artisan:    "linear-gradient(135deg,#C49A3C,#8B6914)",
  voyageur:   "linear-gradient(135deg,#1D4ED8,#2563EB)",
  partenaire: "linear-gradient(135deg,#1E6B5A,#145C4B)",
};
const roleLabel: Record<Role, string> = {
  admin: "Administrateur", artisan: "Artisan", voyageur: "Voyageur", partenaire: "Partenaire",
};
const roleEmoji: Record<Role, string> = {
  admin: "⚙️", artisan: "🏺", voyageur: "✈️", partenaire: "🤝",
};

// ── Shared UI ─────────────────────────────────────────────────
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
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}16` }}>
          <div style={{ color }}>{icon}</div>
        </div>
      </div>
      <div className="text-2xl font-black text-encre">{value}</div>
      <div className="text-pierre text-xs mt-0.5">{label}</div>
      {sub && <div className="text-[11px] font-semibold mt-1" style={{ color }}>{sub}</div>}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    "confirmé":   { bg: "#E6F3F0", color: "#1E6B5A" },
    "en attente": { bg: "#FDF8EE", color: "#C49A3C" },
    "annulé":     { bg: "#FEF1EF", color: "#9B2419" },
    "livré":      { bg: "#E6F3F0", color: "#1E6B5A" },
    "expédié":    { bg: "#EFF6FF", color: "#2563EB" },
    "traitement": { bg: "#FDF8EE", color: "#C49A3C" },
  };
  const s = map[status] || { bg: "#F4F4F2", color: "#897869" };
  return (
    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={s}>{status}</span>
  );
}

function NotificationsCard({ color }: { color: string }) {
  const [notifs, setNotifs] = useState({
    reservations: true,
    promos: false,
    rappels: true,
    newsletter: false,
  });
  const items: { key: keyof typeof notifs; label: string }[] = [
    { key: "reservations", label: "Confirmations de réservation" },
    { key: "promos",       label: "Offres et promotions" },
    { key: "rappels",      label: "Rappels de voyage" },
    { key: "newsletter",   label: "Newsletter mensuelle" },
  ];
  return (
    <SectionCard title="Notifications">
      <div className="divide-y divide-pierre-100">
        {items.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between px-5 py-3.5">
            <span className="text-sm text-brun-700">{label}</span>
            <button
              onClick={() => setNotifs((n) => ({ ...n, [key]: !n[key] }))}
              className="relative rounded-full flex-shrink-0 transition-colors"
              style={{ background: notifs[key] ? color : "#DDD0BC", height: "20px", width: "38px" }}
            >
              <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all"
                style={{ left: notifs[key] ? "calc(100% - 18px)" : "2px" }} />
            </button>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function MiniBar({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  return (
    <div className="flex items-end gap-1 h-16">
      {data.map((v, i) => (
        <div key={i} className="flex-1 rounded-t" style={{ height: `${(v / max) * 100}%`, background: i === data.length - 1 ? color : `${color}35` }} />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VOYAGEUR
// ─────────────────────────────────────────────────────────────
function VoyageurProfile({ user, color }: { user: StoredUser; color: string }) {
  const [tab, setTab] = useState("apercu");

  const TABS = [
    { id: "apercu",       label: "Aperçu",        icon: BarChart2 },
    { id: "reservations", label: "Réservations",  icon: Calendar },
    { id: "itineraires",  label: "Itinéraires",   icon: MapPin },
    { id: "favoris",      label: "Favoris",       icon: Heart },
    { id: "commandes",    label: "Commandes",     icon: ShoppingBag },
    { id: "fidelite",     label: "Fidélité",      icon: Trophy },
    { id: "compte",       label: "Mon compte",    icon: Settings },
  ];

  const points = 2840;
  const nextPts = 5000;

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Sidebar */}
      <aside className="lg:w-56 flex-shrink-0">
        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden sticky top-20" style={{ boxShadow: "0 2px 12px rgba(25,18,8,.07)" }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all text-left border-b border-pierre-100/60 last:border-0"
              style={tab === id ? { background: `${color}10`, color, boxShadow: `inset 3px 0 0 ${color}` } : { color: "#6B5B4E" }}
            >
              <Icon size={15} />
              {label}
              {tab === id && <ChevronRight size={12} className="ml-auto" />}
            </button>
          ))}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 space-y-5 min-w-0">

        {tab === "apercu" && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard icon={<MapPin size={16} />}       value={12}    label="Destinations"   color={color} sub="+2 ce mois" />
              <KpiCard icon={<Calendar size={16} />}     value={3}     label="Réservations"   color={color} sub="actives" />
              <KpiCard icon={<ShoppingBag size={16} />}  value={5}     label="Commandes"      color={color} sub="3 livrées" />
              <KpiCard icon={<Trophy size={16} />}       value="2 840" label="Points fidélité" color={color} sub="Explorateur 🌿" />
            </div>

            {/* Welcome + next trip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SectionCard title="Prochain voyage">
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <img src={destinations[0].image} alt="" className="w-14 h-12 object-cover rounded-xl flex-shrink-0" />
                    <div>
                      <div className="font-bold text-encre">{destinations[0].name}</div>
                      <div className="text-xs text-pierre mt-0.5">15 – 20 Mai 2026 · 5 nuits</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-pierre">Dans <span className="font-bold text-encre">32 jours</span></span>
                    <StatusBadge status="confirmé" />
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Activité récente">
                <div className="divide-y divide-pierre-100">
                  {[
                    { icon: "⭐", text: "Avis posté — Riad Fès", time: "il y a 2j" },
                    { icon: "❤️", text: "Favori ajouté — Chefchaouen", time: "il y a 5j" },
                    { icon: "🛍️", text: "Commande #4821 livrée", time: "il y a 8j" },
                  ].map((a, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3">
                      <span className="text-base">{a.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-encre truncate">{a.text}</div>
                        <div className="text-[11px] text-pierre">{a.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>

            {/* Recommended */}
            <SectionCard title="Destinations recommandées" action={<Link href="/explorer/destinations" className="text-xs font-semibold" style={{ color }}>Tout voir →</Link>}>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {destinations.slice(1, 4).map((d) => (
                  <Link key={d.id} href={`/explorer/destinations/${d.slug}`} className="group relative h-32 rounded-xl overflow-hidden block">
                    <img src={d.image} alt={d.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-encre/80 to-transparent" />
                    <div className="absolute bottom-2.5 left-3">
                      <div className="text-white text-sm font-bold">{d.name}</div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star size={10} className="text-or fill-current" />
                        <span className="text-white/80 text-[10px]">{d.rating}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </SectionCard>
          </>
        )}

        {tab === "reservations" && (
          <SectionCard title="Mes réservations">
            <div className="divide-y divide-pierre-100">
              {[
                { type: "Hébergement", icon: "🏠", name: "Riad Fès Palais Médiéval",   date: "15 – 20 Mai 2026", status: "confirmé",   price: "6 000 MAD", img: destinations[0].image },
                { type: "Activité",    icon: "🧭", name: "Excursion désert Merzouga",  date: "22 Mai 2026",       status: "en attente", price: "1 200 MAD", img: destinations[3]?.image || destinations[0].image },
                { type: "Restaurant",  icon: "🍽️", name: "Café Clock Fès — Déjeuner", date: "16 Mai 2026",       status: "confirmé",   price: "350 MAD",   img: destinations[1].image },
                { type: "Transport",   icon: "🚗", name: "Transfer Aéroport → Riad",   date: "15 Mai 2026",       status: "confirmé",   price: "350 MAD",   img: "" },
              ].map((b) => (
                <div key={b.name} className="flex items-center gap-4 px-5 py-4 hover:bg-pierre-50 transition-colors">
                  <div className="w-12 h-10 rounded-xl overflow-hidden flex-shrink-0" style={{ background: "#F2F0EC" }}>
                    {b.img ? <img src={b.img} alt="" className="w-full h-full object-cover" /> : <span className="w-full h-full flex items-center justify-center text-xl">{b.icon}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color }}>{b.type}</span>
                    </div>
                    <div className="font-semibold text-encre text-sm truncate">{b.name}</div>
                    <div className="flex items-center gap-1 text-pierre text-xs mt-0.5">
                      <Clock size={9} /> {b.date}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 space-y-1">
                    <div className="font-bold text-encre text-sm">{b.price}</div>
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-pierre-100 bg-pierre-50/50">
              <Link href="/reserver/hebergements" className="text-xs font-semibold" style={{ color }}>+ Nouvelle réservation</Link>
            </div>
          </SectionCard>
        )}

        {tab === "itineraires" && (
          <SectionCard title="Mes itinéraires" action={
            <Link href="/itineraires/creer" className="text-xs font-bold flex items-center gap-1 px-3 py-1.5 rounded-lg" style={{ background: `${color}14`, color }}>
              + Créer avec IA
            </Link>
          }>
            <div className="divide-y divide-pierre-100">
              {itineraries.slice(0, 4).map((it) => (
                <div key={it.id} className="flex items-center gap-4 px-5 py-4 hover:bg-pierre-50 transition-colors">
                  <img src={it.image} alt={it.title} className="w-14 h-10 object-cover rounded-xl flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-encre text-sm truncate">{it.title}</div>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-pierre">
                      <span className="flex items-center gap-1"><Clock size={9} /> {it.days} jours</span>
                      <span className="capitalize">{it.budget}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={11} className="text-or fill-current" />
                    <span className="text-sm font-bold text-encre">{it.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {tab === "favoris" && (
          <>
            <SectionCard title="Destinations favorites" action={<span className="text-xs text-pierre">{destinations.slice(0, 4).length} sauvegardées</span>}>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {destinations.slice(0, 4).map((d) => (
                  <Link key={d.id} href={`/explorer/destinations/${d.slug}`} className="flex gap-3 p-3 rounded-xl border border-pierre-200/40 hover:border-rouge/30 hover:shadow-sm transition-all group">
                    <img src={d.image} alt={d.name} className="w-16 h-14 object-cover rounded-lg flex-shrink-0 group-hover:scale-105 transition-transform" />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-encre text-sm">{d.name}</div>
                      <div className="text-xs text-pierre truncate mt-0.5">{d.tagline}</div>
                      <div className="flex items-center gap-1 mt-1.5">
                        <Star size={9} className="text-or fill-current" />
                        <span className="text-xs text-pierre">{d.rating}</span>
                        {d.unesco && <span className="text-[9px] font-bold px-1 py-0.5 rounded ml-1" style={{ background: "#FDF8EE", color: "#C49A3C" }}>UNESCO</span>}
                      </div>
                    </div>
                    <button onClick={(e) => e.preventDefault()} className="text-rouge flex-shrink-0 mt-0.5">
                      <Heart size={14} className="fill-current" />
                    </button>
                  </Link>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Produits sauvegardés">
              <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {products.slice(0, 4).map((p) => (
                  <Link key={p.id} href={`/marketplace/produit/${p.id}`} className="group block">
                    <div className="relative h-24 rounded-xl overflow-hidden mb-2">
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <button onClick={(e) => e.preventDefault()} className="absolute top-1.5 right-1.5 p-1 rounded-full bg-white/90 text-rouge">
                        <Heart size={10} className="fill-current" />
                      </button>
                    </div>
                    <div className="text-xs font-semibold text-encre truncate">{p.name}</div>
                    <div className="text-xs font-bold mt-0.5" style={{ color }}>{p.price} MAD</div>
                  </Link>
                ))}
              </div>
            </SectionCard>
          </>
        )}

        {tab === "commandes" && (
          <SectionCard title="Historique des commandes">
            <div className="divide-y divide-pierre-100">
              {products.slice(0, 5).map((p, i) => (
                <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-pierre-50 transition-colors">
                  <img src={p.images[0]} alt={p.name} className="w-12 h-10 object-cover rounded-lg flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-encre text-sm truncate">{p.name}</div>
                    <div className="text-xs text-pierre mt-0.5">{p.artisanName} · {p.region}</div>
                  </div>
                  <div className="text-right flex-shrink-0 space-y-1">
                    <div className="font-bold text-encre text-sm">{p.price} MAD</div>
                    <StatusBadge status={i === 2 ? "annulé" : i === 1 ? "expédié" : "livré"} />
                  </div>
                  <button className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors flex-shrink-0">
                    <Eye size={13} />
                  </button>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {tab === "fidelite" && (
          <>
            {/* Main card */}
            <div className="rounded-2xl p-6 text-white relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)` }}>
              <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full opacity-10 bg-white" />
              <div className="absolute -right-4 bottom-0 w-24 h-24 rounded-full opacity-10 bg-white" />
              <div className="relative">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <div className="text-white/70 text-xs uppercase tracking-widest mb-1">Niveau actuel</div>
                    <div className="text-3xl font-black">🌿 Explorateur</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white/70 text-xs mb-1">Vos points</div>
                    <div className="text-4xl font-black">{points.toLocaleString("fr-FR")}</div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-white/70 text-xs">
                    <span>Explorateur</span>
                    <span>{nextPts - points} pts restants → Ambassadeur</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/20">
                    <div className="h-full rounded-full bg-white transition-all" style={{ width: `${(points / nextPts) * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Tiers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: "Découvreur",  pts: "0 – 999",   emoji: "🌱", done: true  },
                { name: "Explorateur", pts: "1k – 4.9k", emoji: "🌿", current: true },
                { name: "Ambassadeur", pts: "5k – 14k",  emoji: "⭐", done: false },
                { name: "Légende",     pts: "15k+",       emoji: "👑", done: false },
              ].map(({ name, pts, emoji, current, done }) => (
                <div key={name} className="bg-white rounded-2xl p-4 text-center border transition-all"
                  style={{ borderColor: current ? color : "#E2D4C4", boxShadow: current ? `0 0 0 2px ${color}30` : "none" }}>
                  <div className="text-2xl mb-1.5">{emoji}</div>
                  <div className="text-sm font-bold text-encre">{name}</div>
                  <div className="text-pierre text-xs">{pts} pts</div>
                  {current && <div className="text-[10px] font-black mt-1.5 uppercase tracking-wide" style={{ color }}>✓ Votre niveau</div>}
                  {done && !current && <div className="text-[10px] font-medium mt-1.5 text-vert">Atteint ✓</div>}
                </div>
              ))}
            </div>

            {/* Benefits */}
            <SectionCard title="Vos avantages Explorateur">
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { emoji: "🏨", title: "10% réduction hébergements",    sub: "Sur tous les riads et hôtels partenaires" },
                  { emoji: "🎧", title: "Audioguides offerts",            sub: "Accès illimité à tous les guides audio" },
                  { emoji: "⚡", title: "Early booking exclusif",         sub: "Réservez 48h avant les autres membres" },
                  { emoji: "🎁", title: "Cadeau de bienvenue",            sub: "Coffret artisanal à la première réservation" },
                ].map(({ emoji, title, sub }) => (
                  <div key={title} className="flex items-start gap-3 p-3.5 rounded-xl" style={{ background: "#FAF8F4" }}>
                    <span className="text-xl flex-shrink-0">{emoji}</span>
                    <div>
                      <div className="text-sm font-semibold text-encre">{title}</div>
                      <div className="text-xs text-pierre mt-0.5">{sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </>
        )}

        {tab === "compte" && (
          <div className="space-y-4">
            {/* Profile edit */}
            <SectionCard title="Informations personnelles" action={
              <button className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: `${color}14`, color }}>
                <Edit2 size={11} /> Modifier
              </button>
            }>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { label: "Prénom",        value: user.name.split(" ")[0] || "—" },
                  { label: "Nom",           value: user.name.split(" ")[1] || "—" },
                  { label: "Email",         value: user.email },
                  { label: "Téléphone",     value: "+33 6 XX XX XX XX" },
                  { label: "Nationalité",   value: "Française" },
                  { label: "Langue",        value: "Français" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-[11px] text-pierre uppercase tracking-wide mb-1">{label}</div>
                    <div className="text-sm font-medium text-encre">{value}</div>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Security */}
            <SectionCard title="Sécurité">
              <div className="divide-y divide-pierre-100">
                {[
                  { icon: Lock,        label: "Mot de passe",               sub: "Dernière modification il y a 3 mois" },
                  { icon: Smartphone,  label: "Double authentification",     sub: "Non activée — recommandé" },
                  { icon: Shield,      label: "Sessions actives",            sub: "1 session active" },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="flex items-center gap-4 px-5 py-4">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}14` }}>
                      <Icon size={14} style={{ color }} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-encre">{label}</div>
                      <div className="text-xs text-pierre">{sub}</div>
                    </div>
                    <button className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-pierre-200 text-pierre hover:border-rouge/30 hover:text-rouge transition-colors">
                      Modifier
                    </button>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Notifications */}
            <NotificationsCard color={color} />

            {/* Danger zone */}
            <SectionCard title="Zone de danger">
              <div className="p-5 space-y-3">
                <p className="text-xs text-pierre">Ces actions sont irréversibles. Procédez avec précaution.</p>
                <div className="flex gap-3">
                  <button className="text-sm font-semibold px-4 py-2 rounded-xl border border-pierre-200 text-pierre hover:bg-pierre-100 transition-colors">
                    Exporter mes données
                  </button>
                  <button className="text-sm font-semibold px-4 py-2 rounded-xl border border-rouge/30 text-rouge hover:bg-rouge/5 transition-colors">
                    Supprimer mon compte
                  </button>
                </div>
              </div>
            </SectionCard>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ARTISAN
// ─────────────────────────────────────────────────────────────
function ArtisanProfile({ user, color }: { user: StoredUser; color: string }) {
  const [tab, setTab] = useState("apercu");
  const myProducts = products.slice(0, 5);

  const TABS = [
    { id: "apercu",    label: "Aperçu",       icon: BarChart2 },
    { id: "boutique",  label: "Ma boutique",  icon: Package },
    { id: "commandes", label: "Commandes",    icon: Truck },
    { id: "revenus",   label: "Revenus",      icon: TrendingUp },
    { id: "compte",    label: "Mon compte",   icon: Settings },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <aside className="lg:w-56 flex-shrink-0">
        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden sticky top-20" style={{ boxShadow: "0 2px 12px rgba(25,18,8,.07)" }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all text-left border-b border-pierre-100/60 last:border-0"
              style={tab === id ? { background: `${color}10`, color, boxShadow: `inset 3px 0 0 ${color}` } : { color: "#6B5B4E" }}>
              <Icon size={15} />
              {label}
              {tab === id && <ChevronRight size={12} className="ml-auto" />}
            </button>
          ))}
        </div>
      </aside>

      <div className="flex-1 space-y-5 min-w-0">

        {tab === "apercu" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard icon={<Package size={16} />}     value={myProducts.length} label="Produits"       color={color} sub="en ligne" />
              <KpiCard icon={<ShoppingBag size={16} />} value={47}                label="Ventes totales" color={color} sub="+8 ce mois" />
              <KpiCard icon={<Star size={16} />}        value="4.8"               label="Note moyenne"   color={color} sub="38 avis" />
              <KpiCard icon={<TrendingUp size={16} />}  value="22.4k"             label="MAD générés"    color={color} sub="+12% ce mois" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SectionCard title="Revenus (8 derniers mois)">
                <div className="p-5">
                  <MiniBar data={[30, 45, 60, 52, 70, 85, 78, 92]} color={color} />
                  <div className="flex justify-between text-[10px] text-pierre mt-2">
                    {["Sep","Oct","Nov","Déc","Jan","Fév","Mar","Avr"].map((m) => <span key={m}>{m}</span>)}
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Commandes récentes">
                <div className="divide-y divide-pierre-100">
                  {[
                    { client: "Sophie M.",  product: "Zellige 3 pièces",   total: "890 MAD",   status: "livré" },
                    { client: "Yuki T.",    product: "Tajine artisanal",   total: "650 MAD",   status: "expédié" },
                    { client: "Jean-Paul", product: "Tapis berbère",       total: "3 200 MAD", status: "traitement" },
                  ].map((o) => (
                    <div key={o.client} className="flex items-center gap-3 px-4 py-3">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white flex-shrink-0" style={{ background: color }}>
                        {o.client[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-encre truncate">{o.client}</div>
                        <div className="text-xs text-pierre truncate">{o.product}</div>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>

            <SectionCard title="Mes produits vedettes" action={<Link href="/marketplace" className="text-xs font-semibold" style={{ color }}>Voir boutique →</Link>}>
              <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {myProducts.slice(0, 4).map((p) => (
                  <div key={p.id} className="group">
                    <div className="relative h-28 rounded-xl overflow-hidden mb-2">
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <div className="absolute inset-0 bg-gradient-to-t from-encre/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                        <button className="w-full text-white text-[10px] font-bold py-1 rounded-lg" style={{ background: `${color}cc` }}>Modifier</button>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-encre truncate">{p.name}</div>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-xs font-bold" style={{ color }}>{p.price} MAD</span>
                      <span className="text-[10px] text-pierre">stock: {p.stock}</span>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </>
        )}

        {tab === "boutique" && (
          <SectionCard title="Mes produits" action={
            <button className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg text-white" style={{ background: color }}>
              + Ajouter un produit
            </button>
          }>
            <div className="divide-y divide-pierre-100">
              {myProducts.map((p) => (
                <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-pierre-50 transition-colors group">
                  <img src={p.images[0]} alt={p.name} className="w-14 h-12 object-cover rounded-xl flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-encre text-sm">{p.name}</div>
                    <div className="text-xs text-pierre mt-0.5">{p.category} · {p.region}</div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-pierre">
                      <span className="flex items-center gap-0.5"><Star size={9} className="text-or fill-current" /> {p.rating}</span>
                      <span>Stock : <span className={p.stock < 5 ? "text-rouge font-bold" : "text-encre font-medium"}>{p.stock}</span></span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-encre">{p.price} MAD</div>
                    <div className="text-xs text-pierre mt-0.5">{p.reviewCount} avis</div>
                  </div>
                  <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 rounded-lg hover:bg-pierre-100 text-pierre hover:text-encre transition-colors"><Edit2 size={13} /></button>
                    <button className="p-1.5 rounded-lg hover:bg-pierre-100 text-pierre hover:text-rouge transition-colors"><Eye size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {tab === "commandes" && (
          <SectionCard title="Commandes reçues">
            <div className="divide-y divide-pierre-100">
              {[
                { id: "#4821", client: "Sophie Martin",  product: "Zellige 3 pièces",      date: "14 Avr", total: "890 MAD",   status: "livré" },
                { id: "#4818", client: "Yuki Tanaka",    product: "Tajine artisanal",      date: "12 Avr", total: "650 MAD",   status: "expédié" },
                { id: "#4815", client: "Jean-Paul L.",   product: "Tapis berbère 200×300", date: "10 Avr", total: "3 200 MAD", status: "traitement" },
                { id: "#4810", client: "Maria García",   product: "Coffret huile d'argan", date: "08 Avr", total: "480 MAD",   status: "livré" },
              ].map((o) => (
                <div key={o.id} className="flex items-center gap-4 px-5 py-4 hover:bg-pierre-50 transition-colors">
                  <div className="text-xs font-bold text-pierre w-12 flex-shrink-0">{o.id}</div>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: color }}>
                    {o.client[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-encre text-sm">{o.client}</div>
                    <div className="text-xs text-pierre">{o.product} · {o.date}</div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="font-bold text-encre text-sm">{o.total}</div>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {tab === "revenus" && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <KpiCard icon={<TrendingUp size={16} />}  value="22 400 MAD" label="Revenus totaux"  color={color} sub="+12% ce mois" />
              <KpiCard icon={<ShoppingBag size={16} />} value={47}         label="Ventes totales"  color={color} />
              <KpiCard icon={<Award size={16} />}       value="8%"         label="Commission Tangouira" color={color} />
            </div>

            <SectionCard title="Évolution mensuelle">
              <div className="p-5">
                <MiniBar data={[30, 45, 60, 52, 70, 85, 78, 92, 88, 96, 82, 100]} color={color} />
                <div className="flex justify-between text-[10px] text-pierre mt-2">
                  {["M","J","J","A","S","O","N","D","J","F","M","A"].map((m, i) => <span key={i}>{m}</span>)}
                </div>
                <div className="flex items-center gap-6 mt-4 pt-4 border-t border-pierre-100 text-xs">
                  <div><span className="text-pierre">Meilleur mois</span><div className="font-bold text-encre mt-0.5">Avr — 3 400 MAD</div></div>
                  <div className="w-px h-8 bg-pierre-200" />
                  <div><span className="text-pierre">Moy. mensuelle</span><div className="font-bold text-encre mt-0.5">1 867 MAD</div></div>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Prochains versements">
              <div className="divide-y divide-pierre-100">
                {[
                  { date: "30 Avr 2026", amount: "2 340 MAD", status: "En cours" },
                  { date: "31 Mar 2026", amount: "1 890 MAD", status: "Versé" },
                ].map((v) => (
                  <div key={v.date} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <div className="text-sm font-semibold text-encre">{v.date}</div>
                      <div className="text-xs text-pierre">Virement IBAN · Maroc</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-encre">{v.amount}</div>
                      <StatusBadge status={v.status === "Versé" ? "livré" : "en attente"} />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </>
        )}

        {tab === "compte" && (
          <div className="space-y-4">
            <SectionCard title="Profil artisan">
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { label: "Nom",              value: user.name },
                  { label: "Email",            value: user.email },
                  { label: "Spécialité",       value: "Poterie & Zellige" },
                  { label: "Ville",            value: "Fès" },
                  { label: "Coopérative",      value: "Coop. Artisans de Fès" },
                  { label: "Membre depuis",    value: "Février 2026" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-[11px] text-pierre uppercase tracking-wide mb-1">{label}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-encre">{value}</span>
                      <button className="text-xs font-semibold hover:underline" style={{ color }}>Modifier</button>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Paiement & Banque">
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-3 p-3.5 rounded-xl border border-pierre-200">
                  <CreditCard size={18} className="text-pierre flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-encre">IBAN marocain</div>
                    <div className="text-xs text-pierre">MA•• •••• •••• ••42</div>
                  </div>
                  <button className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-pierre-200 text-pierre hover:text-rouge hover:border-rouge/30 transition-colors">Modifier</button>
                </div>
              </div>
            </SectionCard>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────────────────────
function AdminProfile({ user, color }: { user: StoredUser; color: string }) {
  const [tab, setTab] = useState("apercu");

  const TABS = [
    { id: "apercu",   label: "Aperçu",       icon: BarChart2 },
    { id: "activite", label: "Activité",      icon: Bell },
    { id: "acces",    label: "Accès rapides", icon: LayoutDashboard },
    { id: "compte",   label: "Mon compte",   icon: Settings },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <aside className="lg:w-56 flex-shrink-0">
        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden sticky top-20" style={{ boxShadow: "0 2px 12px rgba(25,18,8,.07)" }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all text-left border-b border-pierre-100/60 last:border-0"
              style={tab === id ? { background: `${color}10`, color, boxShadow: `inset 3px 0 0 ${color}` } : { color: "#6B5B4E" }}>
              <Icon size={15} />
              {label}
              {tab === id && <ChevronRight size={12} className="ml-auto" />}
            </button>
          ))}
        </div>
      </aside>

      <div className="flex-1 space-y-5 min-w-0">

        {tab === "apercu" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard icon={<Users size={16} />}       value="15 842"   label="Utilisateurs"   color={color} sub="+12% ce mois" />
              <KpiCard icon={<MapPin size={16} />}      value={12}       label="Destinations"   color={color} />
              <KpiCard icon={<ShoppingBag size={16} />} value="4 821"    label="Commandes"      color={color} sub="ce mois" />
              <KpiCard icon={<TrendingUp size={16} />}  value="2.4M MAD" label="Revenus annuels" color={color} sub="+8.7%" />
            </div>

            <SectionCard title="Revenus 2026 (mensuels)">
              <div className="p-5">
                <MiniBar data={[82, 95, 110, 124, 108, 142, 158, 167, 143, 189, 204, 288]} color={color} />
                <div className="flex justify-between text-[10px] text-pierre mt-2">
                  {["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"].map((m) => <span key={m}>{m}</span>)}
                </div>
              </div>
            </SectionCard>
          </>
        )}

        {tab === "activite" && (
          <SectionCard title="Activité récente de la plateforme">
            <div className="divide-y divide-pierre-100">
              {[
                { icon: "👤", text: "Nouveau compte artisan — Fatima Bousaid (Meknès)",    time: "il y a 4 min",   type: "info" },
                { icon: "🛍️", text: "Commande #4821 confirmée — Zellige 3 pièces, 890 MAD", time: "il y a 12 min",  type: "success" },
                { icon: "📍", text: "Destination 'Aïn Diab' soumise pour validation",       time: "il y a 28 min",  type: "warning" },
                { icon: "🔒", text: "Tentative de connexion suspecte — IP 185.22.x.x",     time: "il y a 1h",      type: "danger" },
                { icon: "⭐", text: "Nouvel avis 5★ — Itinéraire Fès & Meknès 7 jours",    time: "il y a 2h",      type: "success" },
                { icon: "📦", text: "Stock critique — Tajine artisanal (2 restants)",       time: "il y a 3h",      type: "warning" },
              ].map((a, i) => (
                <div key={i} className="flex items-start gap-3 px-5 py-3.5 hover:bg-pierre-50 transition-colors">
                  <span className="text-base flex-shrink-0 mt-0.5">{a.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-brun-700 leading-snug">{a.text}</p>
                    <p className="text-[11px] text-pierre mt-0.5">{a.time}</p>
                  </div>
                  <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{
                    background: a.type === "success" ? "#1E6B5A" : a.type === "warning" ? "#C49A3C" : a.type === "danger" ? "#9B2419" : "#2563EB"
                  }} />
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {tab === "acces" && (
          <SectionCard title="Modules d'administration">
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { label: "Tableau de bord",    href: "/admin",                icon: LayoutDashboard, desc: "Vue globale & KPIs" },
                { label: "Utilisateurs",       href: "/admin/users",          icon: Users,           desc: "Gestion des comptes" },
                { label: "Destinations",       href: "/admin/destinations",   icon: MapPin,          desc: "Contenu & statuts" },
                { label: "Marketplace",        href: "/admin/marketplace",    icon: ShoppingBag,     desc: "Produits & commandes" },
                { label: "Réservations",       href: "/admin/reservations",   icon: Calendar,        desc: "Hébergements, activités..." },
                { label: "Analytiques",        href: "/admin/analytics",      icon: BarChart2,       desc: "Trafic & performances" },
                { label: "Visites 360°",       href: "/admin/tours",          icon: Eye,             desc: "Contenu immersif" },
                { label: "Itinéraires",        href: "/admin/itineraires",    icon: Globe,           desc: "Parcours & IA" },
                { label: "Blog",               href: "/admin/blog",           icon: HelpCircle,      desc: "Articles & contenu" },
                { label: "Fan Zone 2030",      href: "/admin/fan-experience", icon: Trophy,          desc: "Événements Coupe du Monde" },
                { label: "Partenaires",        href: "/admin/partenaires",    icon: Building2,       desc: "Réseau partenaires" },
                { label: "Paramètres",         href: "/admin/parametres",     icon: Settings,        desc: "Config. plateforme" },
              ].map(({ label, href, icon: Icon, desc }) => (
                <Link key={href} href={href}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-pierre-200/60 hover:border-rouge/30 hover:bg-rouge/3 transition-all group">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors" style={{ background: `${color}14` }}>
                    <Icon size={15} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-encre group-hover:text-rouge transition-colors">{label}</div>
                    <div className="text-xs text-pierre">{desc}</div>
                  </div>
                  <ChevronRight size={13} className="text-pierre group-hover:text-rouge transition-colors" />
                </Link>
              ))}
            </div>
          </SectionCard>
        )}

        {tab === "compte" && (
          <div className="space-y-4">
            <SectionCard title="Informations du compte admin">
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { label: "Nom",              value: user.name },
                  { label: "Email",            value: user.email },
                  { label: "Rôle",             value: "Administrateur principal" },
                  { label: "Dernière connexion", value: "Aujourd'hui à 09:14" },
                  { label: "2FA",              value: "Activée" },
                  { label: "Sessions actives", value: "1" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-[11px] text-pierre uppercase tracking-wide mb-1">{label}</div>
                    <span className="text-sm font-medium text-encre">{value}</span>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Sécurité admin">
              <div className="divide-y divide-pierre-100">
                {[
                  { icon: Lock,       label: "Mot de passe admin",    sub: "Modifié il y a 14 jours" },
                  { icon: Shield,     label: "Double authentification", sub: "Activée — application TOTP" },
                  { icon: Smartphone, label: "Clés API",               sub: "3 clés actives" },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="flex items-center gap-4 px-5 py-4">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}14` }}>
                      <Icon size={14} style={{ color }} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-encre">{label}</div>
                      <div className="text-xs text-pierre">{sub}</div>
                    </div>
                    <button className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-pierre-200 text-pierre hover:border-rouge/30 hover:text-rouge transition-colors">
                      Gérer
                    </button>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PARTENAIRE
// ─────────────────────────────────────────────────────────────
function PartenaireProfile({ user, color }: { user: StoredUser; color: string }) {
  const [tab, setTab] = useState("apercu");

  const TABS = [
    { id: "apercu",       label: "Aperçu",        icon: BarChart2 },
    { id: "reservations", label: "Réservations",  icon: Calendar },
    { id: "revenus",      label: "Revenus",       icon: TrendingUp },
    { id: "compte",       label: "Mon compte",    icon: Settings },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <aside className="lg:w-56 flex-shrink-0">
        <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden sticky top-20" style={{ boxShadow: "0 2px 12px rgba(25,18,8,.07)" }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all text-left border-b border-pierre-100/60 last:border-0"
              style={tab === id ? { background: `${color}10`, color, boxShadow: `inset 3px 0 0 ${color}` } : { color: "#6B5B4E" }}>
              <Icon size={15} />
              {label}
              {tab === id && <ChevronRight size={12} className="ml-auto" />}
            </button>
          ))}
        </div>
      </aside>

      <div className="flex-1 space-y-5 min-w-0">

        {tab === "apercu" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard icon={<Calendar size={16} />}   value={12}        label="Réservations"   color={color} sub="ce mois" />
              <KpiCard icon={<Users size={16} />}      value={38}        label="Voyageurs"      color={color} sub="accueillis" />
              <KpiCard icon={<TrendingUp size={16} />} value="48.6k MAD" label="Revenus"        color={color} sub="+9% ce mois" />
              <KpiCard icon={<Star size={16} />}       value="4.6"       label="Note moyenne"   color={color} sub="24 avis" />
            </div>

            <SectionCard title="Taux d'occupation (8 mois)">
              <div className="p-5">
                <MiniBar data={[40, 55, 48, 70, 65, 80, 72, 88]} color={color} />
                <div className="flex justify-between text-[10px] text-pierre mt-2">
                  {["Sep","Oct","Nov","Déc","Jan","Fév","Mar","Avr"].map((m) => <span key={m}>{m}</span>)}
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Prochaines arrivées">
              <div className="divide-y divide-pierre-100">
                {[
                  { client: "Sophie Martin",  service: "5 nuits — Suite Impériale", date: "20 Avr", guests: 2 },
                  { client: "Jean-Paul L.",   service: "3 nuits — Chambre Riad",    date: "18 Avr", guests: 4 },
                  { client: "Yuki Tanaka",    service: "3 nuits — Suite Jardin",    date: "02 Mai", guests: 2 },
                ].map((r) => (
                  <div key={r.client} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: color }}>
                      {r.client[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-encre text-sm">{r.client}</div>
                      <div className="text-xs text-pierre">{r.service} · {r.guests} pers.</div>
                    </div>
                    <div className="flex items-center gap-1.5 text-pierre text-xs">
                      <Clock size={10} /> {r.date}
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </>
        )}

        {tab === "reservations" && (
          <SectionCard title="Réservations reçues">
            <div className="divide-y divide-pierre-100">
              {[
                { client: "Sophie Martin",  service: "Suite Impériale, 5 nuits",    date: "20–25 Avr", total: "4 200 MAD", status: "confirmé" },
                { client: "Jean-Paul L.",   service: "Chambre Riad, 3 nuits",       date: "18–21 Avr", total: "7 800 MAD", status: "confirmé" },
                { client: "Yuki Tanaka",    service: "Suite Jardin, 3 nuits",       date: "02–05 Mai", total: "6 300 MAD", status: "en attente" },
                { client: "Maria García",   service: "Chambre Patio, 2 nuits",      date: "15–17 Avr", total: "2 800 MAD", status: "livré" },
              ].map((r) => (
                <div key={r.client} className="flex items-center gap-4 px-5 py-4 hover:bg-pierre-50 transition-colors">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0" style={{ background: color }}>
                    {r.client[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-encre text-sm">{r.client}</div>
                    <div className="text-xs text-pierre">{r.service} · {r.date}</div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="font-bold text-encre text-sm">{r.total}</div>
                    <StatusBadge status={r.status} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {tab === "revenus" && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <KpiCard icon={<TrendingUp size={16} />} value="48 600 MAD" label="Revenus totaux"  color={color} sub="+9% ce mois" />
              <KpiCard icon={<Calendar size={16} />}   value={12}         label="Réservations"    color={color} />
              <KpiCard icon={<Award size={16} />}      value="15%"        label="Commission"      color={color} />
            </div>

            <SectionCard title="Revenus par mois">
              <div className="p-5">
                <MiniBar data={[40, 55, 48, 70, 65, 80, 72, 88]} color={color} />
                <div className="flex justify-between text-[10px] text-pierre mt-2">
                  {["Sep","Oct","Nov","Déc","Jan","Fév","Mar","Avr"].map((m) => <span key={m}>{m}</span>)}
                </div>
              </div>
            </SectionCard>
          </>
        )}

        {tab === "compte" && (
          <div className="space-y-4">
            <SectionCard title="Profil partenaire">
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { label: "Nom",            value: user.name },
                  { label: "Email",          value: user.email },
                  { label: "Établissement",  value: "Atlas Outdoor" },
                  { label: "Type",           value: "Activités & Tours" },
                  { label: "Ville",          value: "Marrakech" },
                  { label: "Commission",     value: "15%" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-[11px] text-pierre uppercase tracking-wide mb-1">{label}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-encre">{value}</span>
                      <button className="text-xs font-semibold hover:underline" style={{ color }}>Modifier</button>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// NOT LOGGED IN
// ─────────────────────────────────────────────────────────────
function GuestProfile() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-24 h-24 rounded-3xl flex items-center justify-center mb-6" style={{ background: "linear-gradient(135deg,#FEF1EF,#FDF8EE)" }}>
        <User size={36} style={{ color: "#9B2419" }} />
      </div>
      <h2 className="text-2xl font-bold text-encre mb-3" style={{ fontFamily: "var(--font-display)" }}>
        Vous n'êtes pas connecté
      </h2>
      <p className="text-pierre text-sm mb-8 max-w-xs leading-relaxed">
        Connectez-vous pour accéder à votre profil, vos réservations, vos favoris et bien plus.
      </p>
      <div className="flex gap-3">
        <button
          onClick={() => window.dispatchEvent(new CustomEvent("openAuth", { detail: "login" }))}
          className="btn btn-rouge px-8 py-3"
        >
          Se connecter
        </button>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent("openAuth", { detail: "register" }))}
          className="px-8 py-3 rounded-xl border border-pierre-200 text-sm font-semibold text-brun-700 hover:bg-pierre-100 transition-colors"
        >
          S'inscrire
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PAGE ROOT
// ─────────────────────────────────────────────────────────────
export default function ProfilPage() {
  const [user, setUser]     = useState<StoredUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [, setEditPhoto] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("tg_user");
      if (stored) setUser(JSON.parse(stored));
    } catch {}
    setLoaded(true);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("tg_user");
    setUser(null);
  };

  if (!loaded) return <div className="min-h-screen pt-16" style={{ background: "#F2F0EC" }} />;

  const color = user ? roleColor[user.role] : "#9B2419";
  const bg    = user ? roleBg[user.role]    : "linear-gradient(135deg,#191208,#2C1A10)";

  return (
    <div className="min-h-screen pt-16" style={{ background: "#F2F0EC" }}>

      {/* ── Banner ── */}
      <div className="relative overflow-hidden" style={{ background: bg }}>
        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23fff' fill-opacity='1'%3E%3Cpath d='M20 0l5 10 10 2-7 8 2 11-10-5-10 5 2-11-7-8 10-2z'/%3E%3C/g%3E%3C/svg%3E\")" }} />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {user ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
              {/* Avatar */}
              <div className="relative group flex-shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl font-black text-white border-2 border-white/20"
                  style={{ background: "rgba(255,255,255,.15)", backdropFilter: "blur(12px)" }}>
                  {user.initials}
                </div>
                <button onClick={() => setEditPhoto(true)} className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity" style={{ background: "rgba(0,0,0,.5)" }}>
                  <Camera size={18} className="text-white" />
                </button>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
                    {user.name}
                  </h1>
                  <span className="text-lg">{roleEmoji[user.role]}</span>
                </div>
                <p className="text-white/60 text-sm">{user.email}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: "rgba(255,255,255,.18)", color: "white" }}>
                    {roleLabel[user.role]}
                  </span>
                  <span className="text-white/50 text-xs">Membre depuis Avril 2026</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 sm:ml-auto flex-shrink-0">
                <button className="p-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors" title="Notifications">
                  <Bell size={18} />
                </button>
                <button className="p-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors" title="Sécurité">
                  <Shield size={18} />
                </button>
                {user.role === "admin" && (
                  <Link href="/admin" className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-colors" style={{ background: "rgba(255,255,255,.15)", color: "white" }}>
                    <LayoutDashboard size={14} /> Admin
                  </Link>
                )}
                <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                  <LogOut size={15} /> <span className="hidden sm:inline">Déconnexion</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: "rgba(255,255,255,.1)" }}>
                <User size={32} className="text-white/50" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>Mon espace</h1>
                <p className="text-white/50 text-sm mt-1">Connectez-vous pour accéder à votre profil</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!user                       && <GuestProfile />}
        {user?.role === "voyageur"   && <VoyageurProfile   user={user} color={color} />}
        {user?.role === "artisan"    && <ArtisanProfile    user={user} color={color} />}
        {user?.role === "admin"      && <AdminProfile      user={user} color={color} />}
        {user?.role === "partenaire" && <PartenaireProfile user={user} color={color} />}
      </div>
    </div>
  );
}
