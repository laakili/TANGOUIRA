"use client";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import TourCard from "@/components/ui/TourCard";
import type { VirtualTour } from "@/lib/types";
import { useSlotCoordinator, slotStyle } from "@/lib/useRotatingSlot";

const GOLD = "#C9A227";
const WINE = "#1C0505";

// 1 large (slot 0) + 4 small (slots 1-4)
const SLOT_COUNT = 5;

export default function VirtualToursSection({ virtualTours }: { virtualTours: VirtualTour[] }) {
  const { indices, flippingSlot, flipOut } = useSlotCoordinator(virtualTours, SLOT_COUNT);

  return (
    <section className="py-20" style={{ background: `linear-gradient(180deg, ${WINE} 0%, #2A0808 100%)` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8" style={{ background: GOLD }} />
              <span className="text-[10px] font-bold uppercase tracking-[.3em]" style={{ color: GOLD }}>Immersif · 360°</span>
              <div className="h-px w-8" style={{ background: GOLD }} />
            </div>
            <h2 className="font-black text-white leading-tight" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)" }}>
              Visites Virtuelles <span style={{ color: GOLD }}>360°</span>
            </h2>
            <p className="text-sm mt-3 max-w-md leading-relaxed" style={{ color: "rgba(245,230,200,.5)" }}>
              Explorez les sites les plus emblématiques du Maroc depuis chez vous — en réalité virtuelle ou sur écran.
            </p>
          </div>

          <div className="flex items-center gap-8 flex-shrink-0">
            <div className="text-center">
              <div className="text-2xl font-black text-white">{virtualTours.length}+</div>
              <div className="text-xs mt-0.5" style={{ color: "rgba(245,230,200,.4)" }}>Sites virtuels</div>
            </div>
            <div className="w-px h-10" style={{ background: `${GOLD}30` }} />
            <div className="text-center">
              <div className="text-2xl font-black" style={{ color: GOLD }}>
                {(virtualTours.reduce((s, t) => s + t.viewCount, 0) / 1000).toFixed(0)}k
              </div>
              <div className="text-xs mt-0.5" style={{ color: "rgba(245,230,200,.4)" }}>Visiteurs</div>
            </div>
            <Link
              href="/360/visites"
              className="flex items-center gap-1.5 font-semibold text-sm hover:gap-2.5 transition-all group"
              style={{ color: GOLD }}
            >
              Voir tout
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* ── Cards — slot 0 = large (left), slots 1-4 = small (right grid) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-10">
          {/* Large slot */}
          <div className="lg:col-span-2" style={slotStyle(flippingSlot === 0, flipOut)}>
            <TourCard tour={virtualTours[indices[0] ?? 0]} size="large" />
          </div>

          {/* Small slots */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {indices.slice(1).map((tourIdx, i) => (
              <div key={i} style={slotStyle(flippingSlot === i + 1, flipOut)}>
                <TourCard tour={virtualTours[tourIdx]} />
              </div>
            ))}
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-5 pt-6"
          style={{ borderTop: `1px solid ${GOLD}20` }}
        >
          <div className="flex items-center gap-6 flex-wrap justify-center sm:justify-start">
            {[
              { icon: "🏙️", v: "12",   l: "Villes" },
              { icon: "🏛️", v: "8",    l: "UNESCO" },
              { icon: "🎧", v: "24",   l: "Audioguides" },
              { icon: "🥽", v: "100%", l: "Compatible VR" },
            ].map(({ icon, v, l }) => (
              <div key={l} className="flex items-center gap-2">
                <span className="text-lg">{icon}</span>
                <div>
                  <div className="text-white font-bold text-sm leading-none">{v}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: "rgba(245,230,200,.4)" }}>{l}</div>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/360/visites"
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all flex-shrink-0"
            style={{
              background: `${GOLD}18`,
              border: `1px solid ${GOLD}40`,
              color: GOLD,
            }}
          >
            <Play size={14} className="fill-current" />
            Lancer une visite virtuelle
          </Link>
        </div>
      </div>
    </section>
  );
}
