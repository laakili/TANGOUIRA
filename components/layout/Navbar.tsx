"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Menu, X, ChevronDown, Sparkles, Eye, EyeOff, Mail, Lock, Search,
  UserPlus, LogIn, LayoutDashboard, LogOut, Settings, ShieldCheck, User, Globe2,
} from "lucide-react";
import { GlowButton } from "@/components/ui/buttons";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { api, toast } from "@/lib/client/api";
import { useSession, loginUser, registerUser, logoutUser, type SessionUser } from "@/lib/client/session";
import { cart, useCart } from "@/lib/client/cart";
import { ShoppingBag } from "lucide-react";

// ── Design tokens ─────────────────────────────────────────────
const WINE  = "#1C0505";
const WINE2 = "#2A0808";
const GOLD  = "#C9A227";
const CREAM = "#F5E6C8";
const CREAM2 = "#D4B896";

// ── Nav split: left 3 items, right 3 items ─────────────────────
const NAV_LEFT = [
  {
    label: "Explorer",
    href: "/explorer/destinations",
    sub: [
      { label: "Toutes les destinations", href: "/explorer/destinations" },
      { label: "Carte interactive",       href: "/explorer/carte" },
      { label: "Par catégorie",           href: "/explorer/categories" },
    ],
  },
  {
    label: "Visites 360°",
    href: "/360/visites",
    sub: [
      { label: "Visites virtuelles", href: "/360/visites" },
      { label: "Vidéos 360°",        href: "/360/videos" },
      { label: "Galerie photo",      href: "/360/galerie" },
    ],
  },
  {
    label: "Itinéraires",
    href: "/itineraires",
    sub: [
      { label: "Itinéraires recommandés", href: "/itineraires" },
      { label: "Créer avec l'IA",         href: "/itineraires/creer" },
    ],
  },
];

const NAV_RIGHT = [
  {
    label: "Réserver",
    href: "/reserver/hebergements",
    sub: [
      { label: "Hébergements", href: "/reserver/hebergements" },
      { label: "Activités",    href: "/reserver/activites" },
      { label: "Restaurants",  href: "/reserver/restaurants" },
      { label: "Transport",    href: "/reserver/transport" },
    ],
  },
  { label: "Marketplace", href: "/marketplace", sub: null },
  { label: "Fan 2030",    href: "/fan-experience-2030", sub: null, accent: true },
];

// ── Auth types ─────────────────────────────────────────────────
type AuthTab = "login" | "register";
type MockUser = {
  name: string; email: string;
  role: "admin" | "artisan" | "voyageur" | "partenaire";
  initials: string;
};

const DEMO_ACCOUNTS = !(process.env.NEXT_PUBLIC_DEMO === "1") ? [] : [
  { label: "Admin",    email: "admin@tangouira.ma",       password: "Tangouira2030!", initials: "AP", role: "admin" },
  { label: "Artisan",  email: "artisan@tangouira.ma",     password: "Voyage2030!",    initials: "FA", role: "artisan" },
  { label: "Voyageur", email: "voyageur@tangouira.ma",    password: "Voyage2030!",    initials: "SM", role: "voyageur" },
];

const ADMIN_ROLES = ["super_admin", "admin", "moderator"];
function toNavUser(u: SessionUser): MockUser {
  const role = ADMIN_ROLES.includes(u.role) ? "admin" : (u.role as MockUser["role"]);
  return { name: u.name, email: u.email, role, initials: u.avatar ?? u.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase() };
}

const roleColor: Record<string, string> = {
  admin: "#9B2419", artisan: "#C49A3C", voyageur: "#2563EB", partenaire: "#1E6B5A",
};

// ── Gold ornament ──────────────────────────────────────────────
function GoldDivider() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${GOLD}80)` }} />
      <svg width="10" height="10" viewBox="0 0 10 10"><path d="M5 0L6.2 3.8L10 5L6.2 6.2L5 10L3.8 6.2L0 5L3.8 3.8Z" fill={GOLD} /></svg>
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${GOLD}80)` }} />
    </div>
  );
}

// ── Dropdown item ──────────────────────────────────────────────
type NavItemData = { label: string; href: string; sub: { label: string; href: string }[] | null; accent?: boolean };
function NavItem({ item, align = "left" }: { item: NavItemData; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href={item.href}
        className="flex items-center gap-1 py-1 transition-all duration-200 group"
        style={{
          color: item.accent ? GOLD : open ? GOLD : "rgba(245,230,200,.75)",
          fontWeight: 700,
          fontSize: "0.6875rem",
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          textDecoration: "none",
        }}
      >
        {item.label}
        {item.sub && (
          <ChevronDown
            size={9}
            style={{ color: GOLD, opacity: 0.7 }}
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        )}
        {/* Underline on hover */}
        <span
          className="absolute bottom-0 left-0 right-0 h-px transition-all duration-200"
          style={{ background: GOLD, opacity: open ? 0.6 : 0, transformOrigin: align === "right" ? "right" : "left", transform: open ? "scaleX(1)" : "scaleX(0)" }}
        />
      </Link>

      {/* Dropdown */}
      {item.sub && open && (
        <div
          className="absolute top-full pt-3 w-56 z-50"
          style={{ [align === "right" ? "right" : "left"]: 0 }}
        >
          <div className="rounded-xl overflow-hidden" style={{ background: WINE, border: `1px solid ${GOLD}35`, boxShadow: `0 20px 60px rgba(0,0,0,.65), 0 0 0 1px ${GOLD}12` }}>
            <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}90, transparent)` }} />
            {item.sub.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="flex items-center gap-2.5 px-4 py-3 text-xs transition-colors hover:bg-white/5"
                style={{ color: CREAM, borderBottom: `1px solid ${GOLD}10`, letterSpacing: "0.06em" }}
              >
                <span style={{ color: GOLD, fontSize: "0.35rem" }}>◆</span>
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Auth Modal ─────────────────────────────────────────────────
function AuthModal({ onClose, initialTab = "login", onLogin }: {
  onClose: () => void;
  initialTab?: AuthTab;
  onLogin: (user: MockUser) => void;
}) {
  const [tab, setTab]           = useState<AuthTab>(initialTab);
  const [showPwd, setShowPwd]   = useState(false);
  const [showPwd2, setShowPwd2] = useState(false);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [busy, setBusy]         = useState(false);
  const [reg, setReg]           = useState({ name: "", email: "", password: "", confirm: "", country: "", terms: false, newsletter: true });

  const doLogin = async (mail: string, pwd: string) => {
    setError(""); setBusy(true);
    try {
      const u = await loginUser(mail, pwd);
      onLogin(toNavUser(u));
      toast.success(`Bienvenue ${u.name.split(" ")[0]} !`);
      onClose();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };

  const handleLogin = (e: React.SyntheticEvent) => {
    e.preventDefault();
    doLogin(email, password);
  };

  const handleRegister = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError("");
    if (reg.password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (reg.password !== reg.confirm) return setError("Les mots de passe ne correspondent pas.");
    if (!reg.terms) return setError("Veuillez accepter les conditions d'utilisation.");
    setBusy(true);
    try {
      const u = await registerUser({ name: reg.name, email: reg.email, password: reg.password, country: reg.country, newsletter: reg.newsletter });
      onLogin(toNavUser(u));
      toast.success("Compte créé ! 100 points de bienvenue offerts 🎁");
      onClose();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 backdrop-blur-sm" style={{ background: "rgba(28,5,5,.8)" }} onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl" style={{ background: WINE, border: `1px solid ${GOLD}45` }}>
        <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-full z-10" style={{ color: CREAM2 }}><X size={16} /></button>

        {/* Logo */}
        <div className="flex flex-col items-center pt-8 pb-5 px-8">
          <img src="/logo.png" alt="Tangouira" width={70} height={69} className="mb-2" style={{ filter: "drop-shadow(0 0 10px rgba(201,162,39,.5))" }} />
          <GoldDivider />
        </div>

        {/* Tabs */}
        <div className="flex mx-8 mb-5 rounded-xl overflow-hidden" style={{ border: `1px solid ${GOLD}30`, background: WINE2 }}>
          {(["login", "register"] as AuthTab[]).map((t) => (
            <button key={t} onClick={() => { setTab(t); setError(""); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold transition-all"
              style={tab === t
                ? { background: `linear-gradient(135deg, ${GOLD}, #A07818)`, color: WINE, borderRadius: "10px" }
                : { color: CREAM2 }}
            >
              {t === "login" ? <LogIn size={13} /> : <UserPlus size={13} />}
              {t === "login" ? "Connexion" : "S'inscrire"}
            </button>
          ))}
        </div>

        <div className="px-8 pb-8">
          {tab === "login" ? (
            <form className="space-y-4" onSubmit={handleLogin}>
              {error && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium" style={{ background: "rgba(155,36,25,.15)", color: "#E88" }}>
                  <X size={13} /> {error}
                </div>
              )}
              {[
                { label: "Email", type: "email", icon: Mail, value: email, onChange: setEmail, placeholder: "vous@example.com" },
                { label: "Mot de passe", type: showPwd ? "text" : "password", icon: Lock, value: password, onChange: setPassword, placeholder: "••••••••" },
              ].map(({ label, type, icon: Icon, value: val, onChange, placeholder }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: GOLD }}>{label}</label>
                    {label === "Mot de passe" && (
                      <button type="button" onClick={() => toast.info("Contactez contact@tangouira.ma pour réinitialiser votre mot de passe.")} className="text-[11px] font-medium hover:underline" style={{ color: CREAM2 }}>Mot de passe oublié ?</button>
                    )}
                  </div>
                  <div className="relative">
                    <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: GOLD }} />
                    <input type={type} placeholder={placeholder} value={val} onChange={(e) => onChange(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none transition-colors"
                      style={{ background: WINE2, border: `1px solid ${GOLD}35`, color: CREAM }} />
                    {label === "Mot de passe" && (
                      <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: CREAM2 }}>
                        {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <GlowButton type="submit" label={busy ? "CONNEXION…" : "SE CONNECTER"} icon={<LogIn size={15} />} variant="gold" fullWidth />
              {(process.env.NEXT_PUBLIC_DEMO === "1") && <>
              <div className="py-1"><GoldDivider /></div>
              <p className="text-center text-xs mb-2" style={{ color: CREAM2 }}>Accès rapide démo</p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <button key={account.label} type="button" disabled={busy} onClick={() => doLogin(account.email, account.password)}
                    className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl border transition-all hover:scale-[1.03]"
                    style={{ borderColor: `${GOLD}30`, background: `${GOLD}08` }}>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black" style={{ background: roleColor[account.role], color: "#fff" }}>
                      {account.initials}
                    </div>
                    <span className="text-[11px] font-bold" style={{ color: GOLD }}>{account.label}</span>
                  </button>
                ))}
              </div>
              </>}
              <p className="text-center text-xs pt-1" style={{ color: CREAM2 }}>
                Pas de compte ?{" "}
                <button type="button" onClick={() => setTab("register")} className="font-semibold hover:underline" style={{ color: GOLD }}>S'inscrire gratuitement</button>
              </p>
            </form>
          ) : (
            <form className="space-y-3.5" onSubmit={handleRegister}>
              {error && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium" style={{ background: "rgba(155,36,25,.15)", color: "#E88" }}>
                  <X size={13} /> {error}
                </div>
              )}
              {[
                { label: "Nom complet", type: "text",  icon: User, placeholder: "Prénom Nom", key: "name" as const },
                { label: "Email",       type: "email", icon: Mail, placeholder: "vous@example.com", key: "email" as const },
              ].map(({ label, type, icon: Icon, placeholder, key }) => (
                <div key={label}>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: GOLD }}>{label}</label>
                  <div className="relative">
                    <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: GOLD }} />
                    <input type={type} placeholder={placeholder} required value={reg[key]} onChange={(e) => setReg({ ...reg, [key]: e.target.value })}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                      style={{ background: WINE2, border: `1px solid ${GOLD}35`, color: CREAM }} />
                  </div>
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: GOLD }}>Pays de résidence</label>
                <select value={reg.country} onChange={(e) => setReg({ ...reg, country: e.target.value })} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background: WINE2, border: `1px solid ${GOLD}35`, color: CREAM }}>
                  <option value="">Sélectionner…</option>
                  {["Maroc", "France", "Belgique", "Suisse", "Canada", "Espagne", "Allemagne", "Royaume-Uni", "États-Unis", "Italie", "Autre"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              {[
                { label: "Mot de passe", show: showPwd,  toggle: () => setShowPwd(!showPwd),   placeholder: "8 caractères minimum", key: "password" as const },
                { label: "Confirmer",    show: showPwd2, toggle: () => setShowPwd2(!showPwd2), placeholder: "Répéter le mot de passe", key: "confirm" as const },
              ].map(({ label, show, toggle, placeholder, key }) => (
                <div key={label}>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: GOLD }}>{label}</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: GOLD }} />
                    <input type={show ? "text" : "password"} placeholder={placeholder} required minLength={8} autoComplete="new-password"
                      value={reg[key]} onChange={(e) => setReg({ ...reg, [key]: e.target.value })}
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none"
                      style={{ background: WINE2, border: `1px solid ${GOLD}35`, color: CREAM }} />
                    <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: CREAM2 }}>
                      {show ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              ))}
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={reg.terms} onChange={(e) => setReg({ ...reg, terms: e.target.checked })} className="mt-0.5 flex-shrink-0 w-3.5 h-3.5" style={{ accentColor: GOLD }} />
                <span className="text-xs leading-relaxed" style={{ color: CREAM2 }}>J&apos;accepte les <a href="/mentions-legales" target="_blank" className="underline">conditions</a> et la <a href="/confidentialite" target="_blank" className="underline">politique de confidentialité</a></span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={reg.newsletter} onChange={(e) => setReg({ ...reg, newsletter: e.target.checked })} className="mt-0.5 flex-shrink-0 w-3.5 h-3.5" style={{ accentColor: GOLD }} />
                <span className="text-xs leading-relaxed" style={{ color: CREAM2 }}>Recevoir les bons plans et inspirations par email</span>
              </label>
              <GlowButton type="submit" label={busy ? "CRÉATION…" : "CRÉER MON COMPTE"} icon={<UserPlus size={15} />} variant="gold" fullWidth />
              <p className="text-center text-xs" style={{ color: CREAM2 }}>
                Déjà inscrit ?{" "}
                <button type="button" onClick={() => setTab("login")} className="font-semibold hover:underline" style={{ color: GOLD }}>Se connecter</button>
              </p>
            </form>
          )}
        </div>
        <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
      </div>
    </div>
  );
}

// ── User menu ──────────────────────────────────────────────────
function UserMenu({ user, onLogout }: { user: MockUser; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 py-1 transition-all"
        style={{ color: "rgba(245,230,200,.75)" }}
      >
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black" style={{ background: roleColor[user.role], color: "#fff" }}>
          {user.initials}
        </div>
        <span className="hidden xl:block text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: CREAM }}>{user.name.split(" ")[0]}</span>
        <ChevronDown size={9} className={`transition-transform ${open ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-3 w-60 rounded-2xl overflow-hidden z-50"
          style={{ background: WINE, border: `1px solid ${GOLD}35`, boxShadow: `0 20px 60px rgba(0,0,0,.65)` }}>
          <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
          <div className="px-4 py-4" style={{ borderBottom: `1px solid ${GOLD}20` }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black" style={{ background: roleColor[user.role], color: "#fff" }}>
                {user.initials}
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color: CREAM }}>{user.name}</div>
                <div className="text-xs" style={{ color: CREAM2 }}>{user.email}</div>
              </div>
            </div>
            <div className="mt-2.5">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: `${roleColor[user.role]}25`, color: roleColor[user.role] }}>
                {user.role}
              </span>
            </div>
          </div>
          <div className="py-1.5">
            <Link href="/profil" onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors hover:bg-white/5" style={{ color: CREAM }}>
              <User size={14} style={{ color: GOLD }} /> Mon profil
            </Link>
            {user.role === "admin" && (
              <>
                <div className="mx-3 my-1" style={{ borderTop: `1px solid ${GOLD}20` }} />
                <Link href="/admin" onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white/5" style={{ color: GOLD }}>
                  <LayoutDashboard size={14} /> Tableau de bord admin
                </Link>
                <Link href="/admin/users" onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors hover:bg-white/5" style={{ color: CREAM2 }}>
                  <ShieldCheck size={14} style={{ color: GOLD }} /> Gestion utilisateurs
                </Link>
                <Link href="/admin/parametres" onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors hover:bg-white/5" style={{ color: CREAM2 }}>
                  <Settings size={14} style={{ color: GOLD }} /> Paramètres
                </Link>
              </>
            )}
          </div>
          <div className="mx-3" style={{ borderTop: `1px solid ${GOLD}20` }}>
            <button onClick={() => { onLogout(); setOpen(false); }}
              className="flex items-center gap-2.5 w-full px-3 py-3 text-sm transition-colors hover:bg-white/5 rounded-xl my-1" style={{ color: CREAM2 }}>
              <LogOut size={14} style={{ color: "#E88" }} /> Se déconnecter
            </button>
          </div>
          <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
        </div>
      )}
    </div>
  );
}

// ── Main Navbar ────────────────────────────────────────────────
export default function Navbar() {
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [authModal, setAuthModal]     = useState<AuthTab | null>(null);
  const session                       = useSession();
  const { count: cartCount }          = useCart();
  const user: MockUser | null         = session.user ? toNavUser(session.user) : null;
  const setUser = (u: MockUser | null) => { if (!u) logoutUser().then(() => toast.info("Vous êtes déconnecté")); };
  const router                        = useRouter();
  const [q, setQ]                     = useState("");
  const [hits, setHits]               = useState<{ type: string; label: string; sub: string; href: string; image?: string }[]>([]);
  const [scrolled, setScrolled]       = useState(false);
  const [searchOpen, setSearchOpen]   = useState(false);
  const [lang, setLang]               = useState("FR");
  const [langOpen, setLangOpen]       = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const open = (e: Event) => setAuthModal(((e as CustomEvent).detail as AuthTab) ?? "login");
    window.addEventListener("tgr:auth", open);
    return () => window.removeEventListener("tgr:auth", open);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return; }
    const t = setTimeout(() => api<typeof hits>(`/api/search?q=${encodeURIComponent(q)}`).then(setHits).catch(() => {}), 180);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = authModal ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [authModal]);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{
          boxShadow: scrolled ? "0 2px 40px rgba(0,0,0,.5)" : "0 0px 0px rgba(0,0,0,0)",
          backdropFilter: scrolled ? "blur(16px)" : "blur(0px)",
        }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        style={{ background: WINE }}
      >
        {/* ── Top gold rule ── */}
        <div className="h-px" style={{ background: `linear-gradient(90deg, transparent 0%, ${GOLD}60 20%, ${GOLD} 50%, ${GOLD}60 80%, transparent 100%)` }} />

        {/* ── Search overlay ── */}
        {searchOpen && (
          <div className="absolute inset-x-0 top-0 bottom-0 z-20 flex items-center px-8" style={{ background: WINE }}>
            <div className="h-px absolute top-0 inset-x-0" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
            <Search size={16} className="flex-shrink-0 mr-3" style={{ color: GOLD }} />
            <input
              ref={searchRef}
              type="text"
              placeholder="Destination, activité, site culturel..."
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: CREAM, caretColor: GOLD, letterSpacing: "0.04em" }}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") { setSearchOpen(false); setQ(""); }
                if (e.key === "Enter" && hits[0]) { router.push(hits[0].href); setSearchOpen(false); setQ(""); }
              }}
            />
            <button onClick={() => { setSearchOpen(false); setQ(""); }} className="ml-4 p-1.5" style={{ color: CREAM2 }}><X size={16} /></button>
            {q.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full max-w-3xl mx-auto rounded-b-2xl overflow-hidden shadow-2xl max-h-[70vh] overflow-y-auto" style={{ background: WINE, border: `1px solid ${GOLD}35`, borderTop: "none" }}>
                {hits.length === 0 ? (
                  <p className="px-6 py-4 text-sm" style={{ color: CREAM2 }}>Aucun résultat pour « {q} »</p>
                ) : hits.map((h, i) => (
                  <Link key={i} href={h.href} onClick={() => { setSearchOpen(false); setQ(""); }} className="flex items-center gap-3 px-6 py-2.5 hover:bg-white/5">
                    {h.image && <img src={h.image} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold truncate" style={{ color: CREAM }}>{h.label}</span>
                      <span className="block text-xs truncate" style={{ color: CREAM2 }}>{h.sub}</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider flex-shrink-0" style={{ color: GOLD }}>{h.type}</span>
                  </Link>
                ))}
              </div>
            )}
            <div className="h-px absolute bottom-0 inset-x-0" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
          </div>
        )}

        {/* ── Desktop nav ── */}
        <div className="hidden lg:block relative" style={{ height: "85px" }}>

          {/* Centered logo + tagline */}
          <Link
            href="/"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex-shrink-0 flex flex-col items-center"
            style={{ filter: "drop-shadow(0 2px 20px rgba(201,162,39,.55))" }}
          >
            <img
              src="/logo.png"
              alt="Tangouira"
              width={100}
              height={99}
              style={{ display: "block" }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "-30px" }}>
              <div style={{ width: "20px", height: "1px", background: `linear-gradient(to right, transparent, ${GOLD})` }} />
              <span
                style={{
                  color: GOLD,
                  fontSize: "7.5px",
                  fontWeight: 700,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                From Tanga To Lagouira
              </span>
              <div style={{ width: "20px", height: "1px", background: `linear-gradient(to left, transparent, ${GOLD})` }} />
            </div>
          </Link>

          {/* Left + right nav split — same flex row, logo gap in center */}
          <div className="h-full flex items-center px-8 xl:px-14">

            {/* LEFT nav — right-aligned */}
            <nav className="flex-1 flex items-center justify-end gap-7 pr-20 xl:pr-28">
              {NAV_LEFT.map((item) => (
                <NavItem key={item.label} item={{ ...item, accent: false }} align="left" />
              ))}
            </nav>

            {/* Logo spacer */}
            <div style={{ width: "116px" }} className="flex-shrink-0" />

            {/* RIGHT nav — left-aligned */}
            <nav className="flex-1 flex items-center justify-start gap-7 pl-20 xl:pl-28">
              {NAV_RIGHT.map((item) => (
                <NavItem key={item.label} item={item} align="right" />
              ))}

              {/* Vertical divider */}
              <div className="h-5 w-px mx-1 flex-shrink-0" style={{ background: `${GOLD}30` }} />

              {/* Language switcher */}
              <div className="relative" onClick={e => e.stopPropagation()}>
                <button
                  onClick={() => setLangOpen(v => !v)}
                  className="flex items-center gap-1 px-2.5 h-8 rounded-full text-[12px] font-bold uppercase tracking-[.1em] transition-colors hover:bg-white/8"
                  style={{ color: "rgba(245,230,200,.65)" }}
                >
                  <Globe2 size={11} style={{ color: GOLD }} />
                  {lang}
                  <ChevronDown size={9} style={{ color: `${GOLD}80`, transform: langOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
                </button>
                {langOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 py-1.5 rounded-xl shadow-xl z-50 min-w-[72px]"
                    style={{ background: WINE2, border: `1px solid ${GOLD}30` }}
                  >
                    {["FR", "EN", "AR", "ES"].map(l => (
                      <button
                        key={l}
                        onClick={() => { setLang(l); setLangOpen(false); }}
                        className="w-full px-4 py-2 text-[12px] font-bold uppercase transition-colors hover:bg-white/8 text-left"
                        style={{ color: l === lang ? GOLD : "rgba(245,230,200,.55)", letterSpacing: ".1em" }}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Search */}
              <button
                onClick={() => setSearchOpen(true)}
                className="p-1 transition-colors"
                style={{ color: "rgba(245,230,200,.6)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = GOLD)}
                onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(245,230,200,.6)")}
                aria-label="Rechercher"
              >
                <Search size={15} />
              </button>

              {/* Panier */}
              <button onClick={cart.open} className="relative p-1 transition-colors" style={{ color: "rgba(245,230,200,.6)" }} aria-label={`Panier (${cartCount})`}>
                <ShoppingBag size={16} />
                {cartCount > 0 && <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center" style={{ background: GOLD, color: WINE }}>{cartCount}</span>}
              </button>

              {/* Auth / User */}
              {user ? (
                <UserMenu user={user} onLogout={() => setUser(null)} />
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setAuthModal("login")}
                    className="flex items-center gap-1.5 transition-all"
                    style={{ color: "rgba(245,230,200,.7)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}
                  >
                    <User size={13} style={{ color: GOLD }} />
                    Connexion
                  </button>
                  <GlowButton
                    onClick={() => setAuthModal("register")}
                    label="S'inscrire"
                    variant="gold"
                  />
                </div>
              )}
            </nav>
          </div>
        </div>

        {/* ── Bottom gold rule ── */}
        <div className="h-px hidden lg:block" style={{ background: `linear-gradient(90deg, transparent 0%, ${GOLD}60 20%, ${GOLD} 50%, ${GOLD}60 80%, transparent 100%)` }} />

        {/* ── Mobile header ── */}
        <div className="lg:hidden flex items-center justify-between px-5 h-[60px]">
          <Link href="/" style={{ filter: "drop-shadow(0 1px 8px rgba(201,162,39,.35))" }}>
            <img src="/logo.png" alt="Tangouira" width={50} height={49} />
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={() => setSearchOpen(true)} className="p-1" style={{ color: CREAM2 }} aria-label="Rechercher"><Search size={18} /></button>
            <button onClick={cart.open} className="relative p-1" style={{ color: CREAM2 }} aria-label={`Panier (${cartCount})`}>
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className="absolute -top-1 -right-1.5 min-w-4 h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center" style={{ background: GOLD, color: WINE }}>{cartCount}</span>}
            </button>
            {user && (
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black" style={{ background: roleColor[user.role], color: "#fff" }}>
                {user.initials}
              </div>
            )}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2" style={{ color: GOLD }}>
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile bottom rule */}
        <div className="h-px lg:hidden" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}60, transparent)` }} />
      </motion.header>

      {/* ── Mobile Drawer ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0" style={{ background: "rgba(0,0,0,.7)", backdropFilter: "blur(4px)" }} onClick={() => setMobileOpen(false)} />
          <aside
            className="absolute top-0 right-0 bottom-0 w-[300px] flex flex-col overflow-y-auto"
            style={{ background: WINE, borderLeft: `1px solid ${GOLD}30`, boxShadow: `-8px 0 60px rgba(0,0,0,.6)` }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${GOLD}25` }}>
              <img src="/logo.png" alt="Tangouira" width={56} height={55} style={{ filter: "drop-shadow(0 0 8px rgba(201,162,39,.4))" }} />
              <button onClick={() => setMobileOpen(false)} style={{ color: GOLD }}><X size={20} /></button>
            </div>

            {user && (
              <div className="flex items-center gap-3 px-5 py-4" style={{ background: `${GOLD}08`, borderBottom: `1px solid ${GOLD}20` }}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black" style={{ background: roleColor[user.role], color: "#fff" }}>
                  {user.initials}
                </div>
                <div>
                  <div className="font-bold text-sm" style={{ color: CREAM }}>{user.name}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5" style={{ color: GOLD }}>{user.role}</div>
                </div>
              </div>
            )}

            <nav className="flex-1 py-4 px-3">
              {[...NAV_LEFT, ...NAV_RIGHT].map((item) => (
                <div key={item.label}>
                  <Link href={item.href} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-[0.12em] transition-all mb-0.5"
                    style={{ color: "accent" in item && item.accent ? GOLD : CREAM }}>
                    <span style={{ color: GOLD, fontSize: "0.35rem" }}>◆</span>
                    {item.label}
                  </Link>
                  {item.sub && (
                    <div className="pl-8 mb-1">
                      {item.sub.map((s) => (
                        <Link key={s.href} href={s.href} onClick={() => setMobileOpen(false)}
                          className="block px-4 py-2 rounded-lg text-sm transition-colors" style={{ color: CREAM2 }}>
                          {s.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {user?.role === "admin" && (
                <>
                  <div className="my-3 mx-2" style={{ borderTop: `1px solid ${GOLD}20` }} />
                  <Link href="/admin" onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-[0.12em]"
                    style={{ background: `${GOLD}15`, color: GOLD }}>
                    <LayoutDashboard size={15} /> Admin Dashboard
                  </Link>
                </>
              )}
            </nav>

            <div className="px-4 pb-6 pt-3 space-y-3" style={{ borderTop: `1px solid ${GOLD}25` }}>
              {user ? (
                <>
                  <Link href="/profil" onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold uppercase tracking-[0.12em] transition-colors"
                    style={{ border: `1px solid ${GOLD}35`, color: CREAM }}>
                    <User size={14} style={{ color: GOLD }} /> Mon profil
                  </Link>
                  <button onClick={() => { setUser(null); setMobileOpen(false); }}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold border transition-colors"
                    style={{ borderColor: `${GOLD}25`, color: CREAM2 }}>
                    <LogOut size={14} /> Se déconnecter
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => { setMobileOpen(false); setAuthModal("login"); }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wide border transition-colors"
                    style={{ borderColor: `${GOLD}35`, color: CREAM }}>
                    <User size={14} style={{ color: GOLD }} /> Connexion
                  </button>
                  <button onClick={() => { setMobileOpen(false); setAuthModal("register"); }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wide transition-colors"
                    style={{ background: `linear-gradient(135deg, ${GOLD}, #A07818)`, color: WINE }}>
                    S'inscrire
                  </button>
                </div>
              )}
              <Link href="/itineraires/creer" onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold uppercase tracking-wide"
                style={{ background: `linear-gradient(135deg, ${GOLD}, #A07818)`, color: WINE }}>
                <Sparkles size={14} /> Planifier mon voyage
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* ── Auth Modal ── */}
      {authModal && (
        <AuthModal initialTab={authModal} onClose={() => setAuthModal(null)} onLogin={() => {}} />
      )}
    </>
  );
}
