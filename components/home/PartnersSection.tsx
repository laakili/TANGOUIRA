import type { Partner } from "@/lib/types";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const GOLD = "#C9A227";
const WINE = "#1C0505";

export default function PartnersSection({ partners }: { partners: Partner[] }) {
  return (
    <section className="py-16" style={{ background: WINE, borderTop: `1px solid ${GOLD}20` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col md:flex-row items-center justify-between gap-10">
          {/* Title */}
          <div className="flex-shrink-0 text-center md:text-left">
            <div className="flex items-center gap-3 mb-2 justify-center md:justify-start">
              <div className="h-px w-6" style={{ background: `${GOLD}60` }} />
              <span className="text-[10px] font-bold uppercase tracking-[.3em]" style={{ color: `${GOLD}80` }}>Ils nous font confiance</span>
            </div>
            <h3 className="font-black text-white text-2xl" style={{ fontFamily: "var(--font-display)" }}>
              Partenaires <span style={{ color: GOLD }}>Officiels</span>
            </h3>
          </div>

          {/* Logos */}
          <div className="flex items-center gap-8 flex-wrap justify-center">
            {partners.map((p) => (
              <div
                key={p.name}
                className="flex flex-col items-center gap-1.5 group cursor-pointer opacity-40 hover:opacity-100 transition-all"
                title={p.description}
              >
                <div className="text-3xl group-hover:scale-110 transition-transform duration-200">
                  {p.logo}
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: `${GOLD}80` }}>
                  {p.name}
                </span>
              </div>
            ))}
          </div>

          <Link
            href="/partenaires"
            className="flex-shrink-0 flex items-center gap-2 text-sm font-semibold hover:gap-3 transition-all group whitespace-nowrap"
            style={{ color: GOLD }}
          >
            Devenir partenaire
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* ── Trust indicators ── */}
        <div
          className="mt-12 pt-8 grid grid-cols-2 sm:grid-cols-4 gap-6"
          style={{ borderTop: `1px solid ${GOLD}15` }}
        >
          {[
            { v: "15k+", l: "Voyageurs / mois",  icon: "✈️" },
            { v: "4.9★", l: "Note moyenne",        icon: "⭐" },
            { v: "100%", l: "Artisans certifiés",  icon: "🏅" },
            { v: "2026", l: "Fondé à Meknès",      icon: "🏙️" },
          ].map(({ v, l, icon }) => (
            <div key={l} className="flex items-center gap-3">
              <span className="text-2xl">{icon}</span>
              <div>
                <div className="text-xl font-black" style={{ color: GOLD }}>{v}</div>
                <div className="text-xs mt-0.5 uppercase tracking-wide" style={{ color: "rgba(245,230,200,.4)" }}>{l}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
