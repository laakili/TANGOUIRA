"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTransition from "@/components/admin/AdminTransition";
import { fetchSession, getSession, type AdminUser } from "@/lib/adminAuth";
import { api, timeAgo } from "@/lib/client/api";
import { Bell, Search, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  admin:       "Administrateur",
  moderator:   "Modérateur",
};

type Notifs = { counts: Record<string, number>; total: number; feed: { text: string; at: string; href: string; tone: string }[] };
type Hit = { type: string; label: string; sub: string; href: string };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router     = useRouter();
  const pathname   = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser]             = useState<AdminUser | null>(null);
  const [checking, setChecking]     = useState(true);
  const [notifs, setNotifs]         = useState<Notifs | null>(null);
  const [bellOpen, setBellOpen]     = useState(false);
  const [q, setQ]                   = useState("");
  const [hits, setHits]             = useState<Hit[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    if (isLogin) return;
    const cached = getSession();
    if (cached) { setUser(cached); setChecking(false); }
    fetchSession().then((u) => {
      if (!u) router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
      else { setUser(u); setChecking(false); }
    });
  }, [isLogin, pathname, router]);

  const loadNotifs = useCallback(() => {
    api<Notifs>("/api/admin/notifications").then(setNotifs).catch(() => {});
  }, []);

  useEffect(() => {
    if (isLogin || checking) return;
    loadNotifs();
    const t = setInterval(loadNotifs, 30_000);
    return () => clearInterval(t);
  }, [isLogin, checking, pathname, loadNotifs]);

  // Raccourci ⌘K / Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return; }
    const t = setTimeout(() => api<Hit[]>(`/api/admin/search?q=${encodeURIComponent(q)}`).then(setHits).catch(() => {}), 200);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => { setMobileOpen(false); setBellOpen(false); setSearchOpen(false); }, [pathname]);

  if (isLogin) return <>{children}</>;

  if (checking) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-[200]" style={{ background: "#F2F0EC" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#1C0505,#2A0808)" }}>
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
              <path d="M8 1l1.8 4.6L15 5l-3.8 3.4 1.3 5-4.5-2.6L3.5 13.4l1.3-5L1 5l5.2.6L8 1z" fill="#C9A227"/>
            </svg>
          </div>
          <div className="w-5 h-5 border-2 border-pierre-200 border-t-rouge rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const counts = notifs?.counts ?? {};

  return (
    <div className="fixed inset-0 z-[100] flex overflow-hidden" style={{ background: "#F2F0EC", fontFamily: "var(--font-body)" }}>

      <div className="hidden lg:block h-full">
        <AdminSidebar user={user} counts={counts} />
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-50 lg:hidden flex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="absolute inset-0 bg-encre/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.div className="relative h-full" initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }} transition={{ type: "spring", damping: 28, stiffness: 260 }}>
              <AdminSidebar user={user} counts={counts} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex-shrink-0 flex items-center justify-between px-5 h-14 border-b relative z-20" style={{ background: "rgba(253,250,244,.97)", backdropFilter: "blur(12px)", borderColor: "#E2D4C4" }}>
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-1.5 rounded-lg text-pierre hover:bg-pierre-100 transition-colors" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            {/* Recherche globale */}
            <div className="relative hidden sm:block">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm" style={{ background: "#EDE4D6", border: "1px solid #DDD0BC" }}>
                <Search size={14} className="text-pierre" />
                <input
                  ref={searchRef}
                  type="text"
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
                  onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) { router.push(hits[0].href); setQ(""); } if (e.key === "Escape") (e.target as HTMLInputElement).blur(); }}
                  placeholder="Réservation, client, produit…"
                  className="bg-transparent outline-none text-brun-700 placeholder-pierre w-60 text-sm"
                />
                <kbd className="text-[10px] text-pierre px-1.5 py-0.5 rounded bg-white border border-pierre-200 font-mono">⌘K</kbd>
              </div>
              {searchOpen && q.trim().length >= 2 && (
                <div className="absolute top-11 left-0 w-[420px] bg-white rounded-xl shadow-xl border border-pierre-200 py-2 max-h-[60vh] overflow-y-auto">
                  {hits.length === 0 ? <p className="px-4 py-3 text-sm text-pierre">Aucun résultat pour « {q} »</p> : hits.map((h, i) => (
                    <Link key={i} href={h.href} onClick={() => setQ("")} className="flex items-center gap-3 px-4 py-2 hover:bg-[#FAF8F4]">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-or w-20 flex-shrink-0">{h.type}</span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-encre truncate">{h.label}</span>
                        <span className="block text-xs text-pierre truncate">{h.sub}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button onClick={() => setBellOpen((o) => !o)} className="relative p-2 rounded-xl text-pierre hover:bg-pierre-100 transition-colors" aria-label="Notifications">
                <Bell size={17} />
                {notifs && notifs.total > 0 && (
                  <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-rouge text-white text-[9px] font-bold flex items-center justify-center">{notifs.total > 99 ? "99+" : notifs.total}</span>
                )}
              </button>
              {bellOpen && notifs && (
                <div className="absolute right-0 top-11 w-[360px] bg-white rounded-xl shadow-xl border border-pierre-200 overflow-hidden">
                  <div className="px-4 py-3 border-b border-pierre-100 font-bold text-sm text-encre">À traiter</div>
                  <div className="grid grid-cols-2 gap-px bg-pierre-100">
                    {[
                      { k: "reservations", l: "Réservations en attente", h: "/admin/reservations?status=en%20attente" },
                      { k: "orders", l: "Commandes à préparer", h: "/admin/marketplace?tab=commandes" },
                      { k: "reviews", l: "Avis à modérer", h: "/admin/avis" },
                      { k: "messages", l: "Nouveaux messages", h: "/admin/messages" },
                    ].map(({ k, l, h }) => (
                      <Link key={k} href={h} className="bg-white px-4 py-3 hover:bg-[#FAF8F4]">
                        <div className="text-lg font-black text-rouge">{notifs.counts[k] ?? 0}</div>
                        <div className="text-[11px] text-pierre">{l}</div>
                      </Link>
                    ))}
                  </div>
                  <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-wide text-pierre border-t border-pierre-100">Activité récente</div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-pierre-100">
                    {notifs.feed.map((f, i) => (
                      <Link key={i} href={f.href} className="block px-4 py-2.5 hover:bg-[#FAF8F4]">
                        <p className="text-xs text-brun-700 leading-snug">{f.text}</p>
                        <p className="text-[10px] text-pierre mt-0.5">{timeAgo(f.at)}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <a href="/" target="_blank" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-pierre hover:text-encre hover:bg-pierre-100 transition-all">
              Voir le site →
            </a>

            {user && (
              <Link href="/admin/parametres" className="flex items-center gap-2 ml-1 pl-2 border-l border-pierre-200">
                <div className="hidden sm:block text-right">
                  <div className="text-xs font-semibold text-brun-700 leading-none">{user.name}</div>
                  <div className="text-[10px] text-pierre mt-0.5">{ROLE_LABEL[user.role]}</div>
                </div>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "linear-gradient(135deg, #9B2419, #C49A3C)" }} title={user.email}>
                  {user.avatar}
                </div>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <AdminTransition>{children}</AdminTransition>
        </main>
      </div>
    </div>
  );
}
