"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { logout, type AdminUser } from "@/lib/adminAuth";
import {
  LayoutDashboard, MapPin, Users, ShoppingBag, Camera,
  Map, Calendar, Headphones, FileText, BarChart3,
  Settings, LogOut, ChevronRight, Globe, Trophy, ExternalLink, Image,
  Star, Mail, Hotel,
} from "lucide-react";

const navItemVariants: Variants = {
  hidden:  { opacity: 0, x: -14 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { type: "spring" as const, damping: 24, stiffness: 200, delay: i * 0.04 },
  }),
};

const NAV = [
  { section: "Principal" },
  { label: "Tableau de bord", href: "/admin",               icon: LayoutDashboard },
  { label: "Analytiques",     href: "/admin/analytics",      icon: BarChart3 },
  { section: "Contenu" },
  { label: "Destinations",    href: "/admin/destinations",   icon: MapPin },
  { label: "Hero 360°",       href: "/admin/hero",           icon: Image },
  { label: "Visites 360°",    href: "/admin/tours",          icon: Camera },
  { label: "Itinéraires",     href: "/admin/itineraires",    icon: Map },
  { label: "Podcasts",        href: "/admin/podcasts",       icon: Headphones },
  { label: "Blog",            href: "/admin/blog",           icon: FileText },
  { section: "Commerce" },
  { label: "Réservations",    href: "/admin/reservations",   icon: Calendar,    badge: "reservations" },
  { label: "Prestations",     href: "/admin/prestations",    icon: Hotel },
  { label: "Marketplace",     href: "/admin/marketplace",    icon: ShoppingBag, badge: "orders" },
  { label: "Fan Zone 2030",   href: "/admin/fan-experience", icon: Trophy },
  { section: "Communauté" },
  { label: "Avis",            href: "/admin/avis",           icon: Star,        badge: "reviews" },
  { label: "Messages",        href: "/admin/messages",       icon: Mail,        badge: "messages" },
  { section: "Gestion" },
  { label: "Utilisateurs",    href: "/admin/users",          icon: Users },
  { label: "Partenaires",     href: "/admin/partenaires",    icon: Globe },
  { label: "Paramètres",      href: "/admin/parametres",     icon: Settings },
];

const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  admin:       "Administrateur",
  moderator:   "Modérateur",
};

interface Props {
  user?: AdminUser | null;
  counts?: Record<string, number>;
}

export default function AdminSidebar({ user, counts = {} }: Props) {
  const path   = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/admin/login");
  };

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
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map((item, i) => {
          if ("section" in item) {
            return (
              <motion.p
                key={i}
                custom={i}
                variants={navItemVariants}
                initial="hidden"
                animate="visible"
                className="px-3 pt-4 pb-1.5 text-[9px] font-bold uppercase tracking-widest text-white/25"
              >
                {item.section}
              </motion.p>
            );
          }
          const active = item.href === "/admin"
            ? path === "/admin"
            : path.startsWith(item.href);

          return (
            <motion.div
              key={item.href}
              custom={i}
              variants={navItemVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", damping: 22, stiffness: 300 }}
            >
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors group ${
                  active
                    ? "text-white"
                    : "text-white/45 hover:text-white hover:bg-white/6"
                }`}
                style={active ? { background: "rgba(155,36,25,.6)", boxShadow: "inset 1px 0 0 #C49A3C" } : {}}
              >
                <item.icon
                  size={15}
                  className={active ? "text-or" : "text-white/40 group-hover:text-white/80"}
                />
                <span className="flex-1">{item.label}</span>
                {"badge" in item && item.badge && counts[item.badge] > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center" style={{ background: "#C49A3C", color: "#1C1410" }}>
                    {counts[item.badge] > 99 ? "99+" : counts[item.badge]}
                  </span>
                )}
                {active && (
                  <motion.span layoutId="active-indicator" transition={{ type: "spring", damping: 24, stiffness: 260 }}>
                    <ChevronRight size={12} className="text-white/40" />
                  </motion.span>
                )}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* Bottom user zone */}
      <div className="px-3 pb-4 pt-3 flex-shrink-0 space-y-1" style={{ borderTop: "1px solid rgba(255,255,255,.06)" }}>
        {/* User card */}
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #9B2419, #C49A3C)" }}
          >
            {user?.avatar ?? "?"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-xs font-semibold truncate">
              {user?.name ?? "—"}
            </div>
            <div className="text-white/35 text-[10px]">
              {user ? ROLE_LABEL[user.role] : ""}
            </div>
          </div>
        </div>

        {/* View site */}
        <a
          href="/"
          target="_blank"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/35 hover:text-white/70 text-xs transition-colors"
        >
          <ExternalLink size={13} />
          Voir le site
        </a>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-white/35 hover:text-rouge hover:bg-rouge/10 text-xs transition-colors"
        >
          <LogOut size={13} />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}
