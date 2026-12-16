"use client";
import type { PodcastItem } from "@/lib/types";
import { useState } from "react";
import { Play, Pause, Download, Clock, SkipForward, SkipBack, Volume2 } from "lucide-react";

const series = ["Toutes", "Villes Impériales", "Artisanat Marocain", "Gastronomie", "Histoire", "Musique"];

export default function PodcastsPage({ podcasts }: { podcasts: PodcastItem[] }) {
  const [playing, setPlaying] = useState<string | null>(null);
  const [progress, setProgress] = useState(35);

  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div
        className="py-14 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
            <span className="text-xs font-bold uppercase tracking-[.28em]" style={{ color: "#C9A227" }}>Audio & Immersion</span>
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
          </div>
          <h1
            className="text-5xl font-black mb-3"
            style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}
          >
            Podcasts & Audioguides
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "rgba(245,230,200,.6)" }}>
            Écoutez le Maroc — narrations culturelles, guides historiques,
            ambiances sonores — par des médiateurs professionnels.
          </p>
        </div>
      </div>

      {/* Persistent mini-player */}
      {playing && (
        <div
          className="sticky top-16 z-30"
          style={{ background: "#1C0505", borderBottom: "1px solid rgba(201,162,39,.2)" }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
              <img src={podcasts[0].image} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white font-medium text-sm truncate">{podcasts.find((p) => p.id === playing)?.title}</div>
              <div className="audio-progress mt-1" onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setProgress(Math.round(((e.clientX - rect.left) / rect.width) * 100));
              }}>
                <div className="audio-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-white/70 hover:text-white"><SkipBack size={18} /></button>
              <button
                onClick={() => setPlaying(null)}
                className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
              >
                <Pause size={15} />
              </button>
              <button className="text-white/70 hover:text-white"><SkipForward size={18} /></button>
              <Volume2 size={16} className="text-white/60 ml-2" />
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Series filter */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {series.map((s) => (
            <button
              key={s}
              className="px-4 py-2 rounded-full text-sm font-medium border border-moroccan-200 text-moroccan-600 hover:border-teal/40 hover:text-teal transition-all"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Podcasts grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {podcasts.map((podcast) => (
            <div
              key={podcast.id}
              className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200 group"
              style={{ boxShadow: "0 4px 20px rgba(26, 20, 16, 0.08)" }}
            >
              {/* Thumbnail */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={podcast.image}
                  alt={podcast.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <button
                  onClick={() => setPlaying(podcast.id === playing ? null : podcast.id)}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 border-white/70 backdrop-blur-sm transition-all group-hover:scale-110 ${
                    playing === podcast.id ? "bg-primary" : "bg-black/30"
                  }`}>
                    {playing === podcast.id ? (
                      <Pause size={20} className="text-white" />
                    ) : (
                      <Play size={20} className="text-white fill-current ml-1" />
                    )}
                  </div>
                </button>
                <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 bg-black/50 rounded-full text-white text-[11px]">
                  <Clock size={10} />
                  {podcast.duration}
                </div>
                <div className="absolute top-2 left-2">
                  <span className="px-2 py-1 bg-teal/90 text-white text-[10px] font-bold rounded-full">
                    {podcast.episodes} épisodes
                  </span>
                </div>
              </div>

              <div className="p-4">
                <div className="text-teal text-[11px] font-bold uppercase tracking-wider mb-1">
                  {podcast.series}
                </div>
                <h3 className="font-semibold text-moroccan-800 text-sm leading-tight mb-2 line-clamp-2">
                  {podcast.title}
                </h3>
                <p className="text-moroccan-600 text-xs line-clamp-2 mb-3">{podcast.description}</p>

                {playing === podcast.id && (
                  <div className="mb-3">
                    <div className="audio-progress cursor-pointer" onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setProgress(Math.round(((e.clientX - rect.left) / rect.width) * 100));
                    }}>
                      <div className="audio-progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="flex justify-between text-[10px] text-moroccan-600 mt-1">
                      <span>{Math.floor(progress * 0.42)} min</span>
                      <span>{podcast.duration}</span>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => setPlaying(podcast.id === playing ? null : podcast.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                      playing === podcast.id
                        ? "bg-primary text-white"
                        : "bg-teal/10 text-teal hover:bg-teal/20"
                    }`}
                  >
                    {playing === podcast.id ? <><Pause size={12} /> Pause</> : <><Play size={12} className="fill-current" /> Écouter</>}
                  </button>
                  <button className="w-9 h-9 rounded-xl border border-moroccan-200 flex items-center justify-center text-moroccan-600 hover:text-teal hover:border-teal/30 transition-colors">
                    <Download size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Audioguide feature */}
        <div
          className="mt-12 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-6 zellige-bg"
          style={{ background: "linear-gradient(135deg, #F5EDE0, #E8D5B7)" }}
        >
          <div className="text-5xl">🗺️</div>
          <div className="flex-1 text-center md:text-left">
            <h3
              className="text-2xl font-bold text-moroccan-black mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Audioguides Géolocalisés
            </h3>
            <p className="text-moroccan-600">
              Nos audioguides s&apos;activent automatiquement lorsque vous approchez d&apos;un site.
              Téléchargez-les avant votre départ pour une écoute offline.
            </p>
          </div>
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button className="btn-primary px-6 py-2.5 text-sm">
              <Download size={15} />
              Télécharger offline
            </button>
            <button className="px-6 py-2.5 rounded-xl border border-moroccan-600/30 text-moroccan-700 text-sm font-medium hover:border-primary/30 hover:text-primary transition-all">
              En savoir plus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
