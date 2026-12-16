import Link from "next/link";
import { ArrowRight, Play, Headphones, Clock } from "lucide-react";
import type { PodcastItem } from "@/lib/types";
import { IconCircleButton } from "@/components/ui/buttons";

const GOLD = "#C9A227";
const WINE = "#1C0505";

export default function PodcastsPreview({ podcasts }: { podcasts: PodcastItem[] }) {
  return (
    <section className="py-20 relative overflow-hidden" style={{ background: "linear-gradient(160deg, #0E0101 0%, #1C0303 55%, #2A0606 100%)" }}>
      {/* Gold shimmer borders */}
      <div className="absolute top-0 inset-x-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}60, ${GOLD}, ${GOLD}60, transparent)` }} />
      {/* Subtle ambient glow */}
      <div className="absolute inset-0 opacity-8 pointer-events-none" style={{ background: `radial-gradient(ellipse 50% 60% at 20% 40%, rgba(201,162,39,.15), transparent)` }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8" style={{ background: GOLD }} />
              <span className="text-[10px] font-bold uppercase tracking-[.3em]" style={{ color: GOLD }}>Podcasts & Audioguides</span>
              <div className="h-px w-8" style={{ background: GOLD }} />
            </div>
            <h2 className="font-black leading-tight" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)", color: "rgba(245,230,200,.95)" }}>
              Écoutez le <span style={{ color: GOLD }}>Maroc</span>
            </h2>
            <p className="text-sm mt-3 max-w-md leading-relaxed" style={{ color: "rgba(245,230,200,.55)" }}>
              Podcasts culturels, audioguides géolocalisés, narrations historiques —
              le patrimoine marocain en audio haute qualité.
            </p>
          </div>
          <Link
            href="/podcasts"
            className="flex items-center gap-2 font-semibold text-sm hover:gap-3 transition-all group flex-shrink-0"
            style={{ color: GOLD }}
          >
            Tous les podcasts
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* ── Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {podcasts.map((pod) => (
            <Link key={pod.id} href={`/podcasts/${pod.id}`}>
              <div
                className="group rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: "rgba(255,255,255,.05)",
                  border: `1px solid rgba(201,162,39,.2)`,
                  boxShadow: "0 4px 20px rgba(0,0,0,.3)",
                  backdropFilter: "blur(8px)",
                }}
              >
                {/* Thumbnail */}
                <div className="relative h-44 overflow-hidden" style={{ background: "#2A0808" }}>
                  <img
                    src={pod.image} alt={pod.title}
                    className="w-full h-full object-cover opacity-75 transition-all duration-500 group-hover:opacity-95 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${WINE}CC, transparent)` }} />

                  {/* Play on hover */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center"
                      style={{ background: `rgba(201,162,39,.85)`, backdropFilter: "blur(8px)" }}
                    >
                      <Play size={16} className="fill-current ml-0.5" style={{ color: WINE }} />
                    </div>
                  </div>

                  <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full text-[10px]" style={{ background: `${WINE}90`, color: "rgba(245,230,200,.8)" }}>
                    <Clock size={9} /> {pod.duration}
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: `${GOLD}25`, color: GOLD, border: `1px solid ${GOLD}40` }}>
                      <Headphones size={8} /> {pod.episodes} ép.
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: GOLD }}>
                    {pod.series}
                  </div>
                  <h4 className="font-semibold text-sm leading-snug line-clamp-2 mb-1.5" style={{ color: "rgba(245,230,200,.9)" }}>
                    {pod.title}
                  </h4>
                  <p className="text-xs line-clamp-2" style={{ color: "rgba(245,230,200,.45)" }}>{pod.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* ── Mini player ── */}
        <div
          className="p-4 rounded-2xl flex items-center gap-4"
          style={{
            background: `linear-gradient(135deg, ${WINE}F0, #3A0A0AF0)`,
            border: `1px solid ${GOLD}30`,
            boxShadow: `0 4px 20px rgba(28,5,5,.2)`,
          }}
        >
          <div className="w-11 h-11 rounded-xl overflow-hidden flex-shrink-0">
            <img src={podcasts[0].image} alt={podcasts[0].title} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: GOLD }}>{podcasts[0].series}</div>
            <div className="font-medium text-sm truncate text-white">{podcasts[0].title}</div>
            {/* Progress bar */}
            <div className="mt-2 h-1 rounded-full" style={{ background: `${GOLD}25` }}>
              <div className="h-full rounded-full" style={{ width: "35%", background: GOLD }} />
            </div>
          </div>
          <IconCircleButton size={36} aria-label="Lecture">
            <Play size={14} className="fill-current ml-0.5" />
          </IconCircleButton>
        </div>
      </div>
    </section>
  );
}
