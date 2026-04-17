"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, MapPin, Users, ShoppingBag, Camera,
  Map, Calendar, Headphones, FileText, BarChart3,
  Settings, LogOut, ChevronRight, Globe, Trophy,
} from "lucide-react";

const NAV = [
  { section: "Principal" },
  { label: "Tableau de bord",  href: "/admin",                icon: LayoutDashboard },
  { label: "Analytiques",      href: "/admin/analytics",       icon: BarChart3 },
  { section: "Contenu" },
  { label: "Destinations",     href: "/admin/destinations",    icon: MapPin },
  { label: "Visites 360°",     href: "/admin/tours",           icon: Camera },
  { label: "Itinéraires",      href: "/admin/itineraires",     icon: Map },
  { label: "Podcasts",         href: "/admin/podcasts",        icon: Headphones },
  { label: "Blog",             href: "/admin/blog",            icon: FileText },
  { section: "Commerce" },
  { label: "Marketplace",      href: "/admin/marketplace",     icon: ShoppingBag },
  { label: "Réservations",     href: "/admin/reservations",    icon: Calendar },
  { label: "Fan Zone 2030",    href: "/admin/fan-experience",  icon: Trophy },
  { section: "Gestion" },
  { label: "Utilisateurs",     href: "/admin/users",           icon: Users },
  { label: "Partenaires",      href: "/admin/partenaires",     icon: Globe },
  { label: "Paramètres",       href: "/admin/parametres",      icon: Settings },
];

export default function AdminSidebar() {
  const path = usePathname();

  return (
    <aside
      className="w-60 flex-shrink-0 h-full flex flex-col overflow-y-auto"
      style={{ background: "#1C1410", borderRight: "1px solid rgba(255,255,255,.06)" }}
    >
      {/* Logo */}
      <Link href="/admin" className="flex items-center gap-3 px-5 py-4 border-b border-white/6 flex-shrink-0">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "linear-gradient(135deg,#9B2419,#C49A3C)" }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M8 1l1.8 4.6L15 5l-3.8 3.4 1.3 5-4.5-2.6L3.5 13.4l1.3-5L1 5l5.2.6L8 1z" fill="white"/>
          </svg>
        </div>
        <div>
          <div className="text-white text-sm font-bold" style={{ fontFamily: "var(--font-display)" }}>
            TANGOUIRA
          </div>
          <div className="text-white/35 text-[9px] uppercase tracking-widest font-medium">Admin Panel</div>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map((item, i) => {
          if ("section" in item) {
            return (
              <p key={i} className="px-3 pt-4 pb-1.5 text-[9px] font-bold uppercase tracking-widest text-white/25">
                {item.section}
              </p>
            );
          }
          const active = item.href === "/admin"
            ? path === "/admin"
            : path.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                active
                  ? "text-white"
                  : "text-white/45 hover:text-white hover:bg-white/6"
              }`}
              style={active ? { background: "rgba(155,36,25,.6)", boxShadow: "inset 1px 0 0 #C49A3C" } : {}}
            >
              <item.icon size={15} className={active ? "text-or" : "text-white/40 group-hover:text-white/80"} />
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRight size={12} className="text-white/40" />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 pb-4 pt-3 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,.06)" }}>
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-1 bg-white/5">
          <div className="w-8 h-8 rounded-full bg-rouge flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            MT
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-xs font-semibold truncate">Malika Tamdy</div>
            <div className="text-white/35 text-[10px]">Super Admin</div>
          </div>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/35 hover:text-white/70 text-xs transition-colors"
        >
          <LogOut size={13} />
          Retour au site
        </Link>
      </div>
    </aside>
  );
}
