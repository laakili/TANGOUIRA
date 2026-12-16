import { getTours } from "@/lib/server/repo";
import Link from "next/link";
import { Play, Eye, Clock, Video } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vidéos 360° du Maroc — TANGOUIRA",
  description: "Découvrez le Maroc en vidéo 360° immersive. Médinas, désert, montagne — vivez l'expérience avant votre voyage.",
};

export default function Videos360Page() {
  const virtualTours = getTours();
  const videos360 = virtualTours.filter((t) => t.type === "360_video");
  const allVideos = virtualTours;
  const displayed = videos360.length > 0 ? videos360 : allVideos;

  return (
    <div className="min-h-screen bg-moroccan-black pt-16">
      {/* Hero */}
      <div
        className="py-16 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Video size={18} className="text-ochre" />
            <span className="text-ochre text-sm font-semibold uppercase tracking-widest">
              Expérience Immersive
            </span>
          </div>
          <h1
            className="text-5xl lg:text-6xl font-black text-white mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Vidéos <span className="text-gradient-gold">360°</span>
          </h1>
          <p className="text-white/70 text-xl max-w-2xl mx-auto">
            Plongez dans l'ambiance du Maroc grâce à nos vidéos panoramiques 360°.
            Compatibles casque VR et smartphone.
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-10 mt-8">
            {[
              { value: `${displayed.length}+`, label: "Vidéos disponibles" },
              { value: "4K", label: "Résolution maximale" },
              { value: "VR", label: "Compatible casque" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-black text-ochre">{value}</div>
                <div className="text-white/60 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* VR Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div
          className="flex flex-col md:flex-row items-center gap-4 p-4 rounded-2xl border border-white/10"
          style={{ background: "rgba(255,255,255,0.05)" }}
        >
          <div className="text-3xl">🥽</div>
          <div className="flex-1 text-center md:text-left">
            <div className="text-white font-semibold text-sm">Compatible casques VR</div>
            <div className="text-white/50 text-xs">Meta Quest, Apple Vision Pro, Samsung Gear VR, Google Cardboard</div>
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            {["Meta Quest", "Apple Vision", "Google VR", "Cardboard"].map((device) => (
              <span key={device} className="px-3 py-1 bg-white/10 rounded-full text-white/70 text-xs font-medium border border-white/20">
                {device}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Videos Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-bold text-xl" style={{ fontFamily: "var(--font-display)" }}>
            Toutes les vidéos 360°
          </h2>
          <span className="text-white/50 text-sm">{displayed.length} vidéos</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((video) => (
            <Link key={video.id} href={`/360/visites/${video.id}`}>
              <div className="card-hover group rounded-2xl overflow-hidden bg-white/5 border border-white/10 cursor-pointer">
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Play button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/50 group-hover:scale-110 transition-transform">
                      <Play size={24} className="text-white fill-current ml-1" />
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="absolute top-3 left-3">
                    <span className="flex items-center gap-1 px-2.5 py-1 bg-primary/90 rounded-full text-white text-[11px] font-bold">
                      <Play size={9} className="fill-current" /> Vidéo 360°
                    </span>
                  </div>

                  {video.duration && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 bg-black/60 rounded-full text-white text-[11px]">
                      <Clock size={10} />
                      {video.duration}
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-white font-bold text-sm leading-tight line-clamp-2">
                      {video.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Eye size={11} className="text-white/60" />
                      <span className="text-white/60 text-xs">{(video.viewCount / 1000).toFixed(1)}k vues</span>
                      <span className="text-white/40 text-xs">· {video.destinationName}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link
            href="/360/visites"
            className="btn-primary px-8 py-3"
          >
            <Play size={16} className="fill-current" />
            Voir les visites virtuelles
          </Link>
        </div>
      </div>
    </div>
  );
}
