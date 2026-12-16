import { getTours } from "@/lib/server/repo";
import TourCard from "@/components/ui/TourCard";
import { Camera, Play } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Visites Virtuelles 360° du Maroc",
  description: "Explorez les sites les plus emblématiques du Maroc en réalité virtuelle 360°. Médinas, désert, côtes — vivez le Maroc depuis chez vous.",
};

export default function VisitesPage() {
  const virtualTours = getTours();
  const totalViews = virtualTours.reduce((sum, t) => sum + t.viewCount, 0);
  const photos = virtualTours.filter((t) => t.type === "360_photo");
  const videos = virtualTours.filter((t) => t.type === "360_video");

  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div
        className="relative py-20 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Camera size={16} className="text-ochre" />
            <span className="text-ochre text-sm font-semibold uppercase tracking-widest">
              Immersion 360°
            </span>
          </div>
          <h1
            className="text-5xl lg:text-6xl font-black text-white mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Visites Virtuelles
          </h1>
          <p className="text-white/70 text-xl max-w-2xl mx-auto mb-10">
            {virtualTours.length} sites emblématiques du Maroc en panorama 360°,
            audioguides et compatibilité VR.
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-10 flex-wrap">
            {[
              { value: virtualTours.length + "+", label: "Sites virtuels", icon: "🏛️" },
              { value: `${(totalViews / 1000).toFixed(0)}k`, label: "Visiteurs virtuels", icon: "👁️" },
              { value: "8", label: "Sites UNESCO", icon: "🌍" },
              { value: "100%", label: "Compatible VR", icon: "🥽" },
            ].map(({ value, label, icon }) => (
              <div key={label} className="text-center">
                <div className="text-3xl mb-1">{icon}</div>
                <div className="text-white font-black text-2xl">{value}</div>
                <div className="text-white/50 text-xs">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Photo 360 section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
              style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
            >
              <Camera size={18} />
            </div>
            <div>
              <h2
                className="text-2xl font-bold text-moroccan-black"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Photos 360°
              </h2>
              <p className="text-moroccan-600 text-sm">{photos.length} panoramas interactifs</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        </div>

        {/* Video 360 section */}
        {videos.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
              >
                <Play size={18} className="fill-current" />
              </div>
              <div>
                <h2
                  className="text-2xl font-bold text-moroccan-black"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Vidéos 360°
                </h2>
                <p className="text-moroccan-600 text-sm">{videos.length} expériences vidéo immersives</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((tour) => (
                <TourCard key={tour.id} tour={tour} />
              ))}
            </div>
          </div>
        )}

        {/* VR Banner */}
        <div
          className="mt-14 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-6 text-white zellige-bg-dark"
          style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
        >
          <div className="text-6xl">🥽</div>
          <div className="flex-1 text-center md:text-left">
            <h3
              className="text-2xl font-bold mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Expérience VR Compatible
            </h3>
            <p className="text-white/70">
              Toutes nos visites sont compatibles avec les casques Meta Quest, Google Cardboard et
              HTC Vive via WebXR. Vivez le Maroc en réalité virtuelle totale.
            </p>
          </div>
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button className="px-6 py-2.5 bg-white text-indigo font-semibold rounded-xl text-sm hover:bg-moroccan-100 transition-colors">
              Tester en VR
            </button>
            <button className="px-6 py-2.5 bg-white/10 text-white font-semibold rounded-xl text-sm border border-white/20 hover:bg-white/15 transition-colors">
              En savoir plus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
