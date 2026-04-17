"use client";
import Link from "next/link";
import { MapPin, Mail, Phone, ArrowRight, Globe, Share2 } from "lucide-react";

const LINKS = [
  {
    title: "Explorer",
    items: [
      { label: "Destinations",      href: "/explorer/destinations" },
      { label: "Carte interactive", href: "/explorer/carte" },
      { label: "Visites 360°",      href: "/360/visites" },
      { label: "Podcasts",          href: "/podcasts" },
    ],
  },
  {
    title: "Planifier",
    items: [
      { label: "Itinéraires IA",  href: "/itineraires" },
      { label: "Hébergements",    href: "/reserver/hebergements" },
      { label: "Activités",       href: "/reserver/activites" },
      { label: "Restaurants",     href: "/reserver/restaurants" },
    ],
  },
  {
    title: "Acheter",
    items: [
      { label: "Marketplace",    href: "/marketplace" },
      { label: "Fan Zone 2030",  href: "/fan-experience-2030" },
      { label: "Partenaires",    href: "/partenaires" },
      { label: "Blog & guides",  href: "/blog" },
    ],
  },
];

export default function Footer() {
  return (
    <footer
      className="zellige-bg-dark"
      style={{ background: "linear-gradient(180deg, #120303 0%, #1C0505 100%)" }}
    >
      {/* ── Newsletter ── */}
      <div style={{ borderBottom: "1px solid rgba(201,162,39,.12)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <p className="tag text-or mb-2">Newsletter</p>
              <h3 className="text-xl font-bold text-white heading">
                Le Maroc dans votre boîte mail
              </h3>
              <p className="text-pierre-400 text-sm mt-1">
                Destinations, offres exclusives, guides culturels — chaque semaine.
              </p>
            </div>
            <form className="flex w-full max-w-md gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="votre@email.com"
                className="flex-1 px-4 py-2.5 rounded-xl text-sm text-white placeholder-pierre-400 outline-none transition-colors"
                style={{ background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.12)" }}
              />
              <button type="submit" className="btn btn-gold flex-shrink-0 text-sm py-2.5 px-5">
                S&apos;abonner <ArrowRight size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ── Links ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">

          {/* Brand */}
          <div className="md:col-span-2 space-y-5">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
              >
                <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1l1.8 4.6L15 5l-3.8 3.4 1.3 5-4.5-2.6L3.5 13.4l1.3-5L1 5l5.2.6L8 1z" fill="white"/>
                </svg>
              </div>
              <span className="text-xl font-bold heading" style={{ color: "#C9A227", fontFamily: "var(--font-display)" }}>TANGOUIRA</span>
            </div>

            <p className="text-pierre-400 text-sm leading-relaxed max-w-xs">
              Plateforme digitale de tourisme marocain — visites 360°, itinéraires IA,
              marketplace artisanale et bien plus encore.
            </p>

            <div className="space-y-2.5">
              {[
                { Icon: MapPin, text: "Meknès, Maroc" },
                { Icon: Mail,   text: "contact@tangouira.ma" },
                { Icon: Phone,  text: "+212 6 00 00 00 00" },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-pierre-400 text-sm">
                  <Icon size={14} className="text-or flex-shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {[Globe, Share2].map((Icon, i) => (
                <button
                  key={i}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-pierre-400 hover:text-white transition-colors"
                  style={{ background: "rgba(201,162,39,.08)", border: "1px solid rgba(201,162,39,.2)" }}
                >
                  <Icon size={16} />
                </button>
              ))}
              <span className="text-pierre-400 text-xs ml-2">🇲🇦 Fait au Maroc</span>
            </div>
          </div>

          {/* Columns */}
          {LINKS.map((col) => (
            <div key={col.title}>
              <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-pierre-400 hover:text-white text-sm transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bottom ── */}
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-pierre-400"
        style={{ borderTop: "1px solid rgba(255,255,255,.07)" }}
      >
        <span>© 2026 TANGOUIRA. Tous droits réservés.</span>
        <div className="flex items-center gap-4 flex-wrap justify-center">
          <Link href="/a-propos"    className="hover:text-white transition-colors">À propos</Link>
          <span className="opacity-30">·</span>
          <Link href="/partenaires" className="hover:text-white transition-colors">Partenaires</Link>
          <span className="opacity-30">·</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-vert inline-block" />
            Tous systèmes opérationnels
          </span>
        </div>
      </div>
    </footer>
  );
}
