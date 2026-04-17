"use client";
import { virtualTours, destinations } from "@/lib/data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { use, useState } from "react";
import {
  ArrowLeft, Play, Pause, Volume2, Maximize, Share2,
  Headphones, Info, MapPin, Eye, Award, Calendar, ChevronRight
} from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

export default function TourViewerPage({ params }: Props) {
  const { id } = use(params);
  const tour = virtualTours.find((t) => t.id === id);
  if (!tour) notFound();

  const destination = destinations.find((d) => d.id === tour.destinationId);
  const relatedTours = virtualTours.filter((t) => t.destinationId === tour.destinationId && t.id !== id);

  return <TourViewer tour={tour} destination={destination} relatedTours={relatedTours} />;
}

function TourViewer({ tour, destination, relatedTours }: any) {
  const [playing, setPlaying] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-moroccan-black pt-16">
      {/* Back */}
      <div className="bg-moroccan-black/90 border-b border-white/10 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/360/visites"
            className="flex items-center gap-2 text-white/70 hover:text-white text-sm transition-colors"
          >
            <ArrowLeft size={16} />
            Retour aux visites
          </Link>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg text-white/70 hover:text-white text-xs transition-colors">
              <Share2 size={13} />
              Partager
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg text-white/70 hover:text-white text-xs transition-colors">
              <Maximize size={13} />
              Plein écran
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary rounded-lg text-white text-xs font-semibold">
              🥽 Mode VR
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Viewer area */}
          <div className="lg:col-span-2">
            {/* 360 viewer */}
            <div className="relative rounded-2xl overflow-hidden bg-moroccan-800" style={{ aspectRatio: "16/9" }}>
              {/* Background image simulating 360 view */}
              <img
                src={tour.thumbnail}
                alt={tour.title}
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.85)" }}
              />

              {/* 360 indicator */}
              <div className="absolute top-4 left-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded-full text-white text-xs font-bold">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  360° LIVE
                </div>
              </div>

              {/* Navigation arrows */}
              <button className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-colors">
                ‹
              </button>
              <button className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-colors">
                ›
              </button>

              {/* Hotspots */}
              {tour.hotspots.map((hotspot: any, i: number) => (
                <button
                  key={i}
                  onClick={() => setActiveHotspot(activeHotspot === i ? null : i)}
                  className="absolute group"
                  style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%`, transform: "translate(-50%, -50%)" }}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-lg text-white transition-all ${
                      hotspot.type === "info"
                        ? "bg-sky/80"
                        : hotspot.type === "audio"
                        ? "bg-teal/80"
                        : "bg-primary/80"
                    }`}
                  >
                    {hotspot.type === "info" ? <Info size={14} /> : hotspot.type === "audio" ? <Headphones size={14} /> : <ChevronRight size={14} />}
                  </div>
                  <div className="absolute w-2 h-2 rounded-full bg-white/30 animate-ping" style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} />

                  {/* Tooltip */}
                  {activeHotspot === i && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-white rounded-xl shadow-lg p-3 pointer-events-none">
                      <p className="text-moroccan-800 text-xs font-semibold">{hotspot.label}</p>
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45" style={{ marginTop: "-4px" }} />
                    </div>
                  )}
                </button>
              ))}

              {/* Controls overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {tour.type === "360_video" && (
                      <button
                        onClick={() => setPlaying(!playing)}
                        className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
                      >
                        {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5 fill-current" />}
                      </button>
                    )}
                    <button
                      onClick={() => setAudioEnabled(!audioEnabled)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        audioEnabled ? "bg-teal text-white" : "bg-white/20 text-white hover:bg-white/30"
                      }`}
                    >
                      <Headphones size={12} />
                      Audioguide {audioEnabled ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-white/60 text-xs">
                      <Eye size={12} className="inline mr-1" />
                      {(tour.viewCount / 1000).toFixed(1)}k vues
                    </div>
                  </div>
                </div>
              </div>

              {/* Drag hint */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div className="flex flex-col items-center gap-2 text-white/50 text-xs">
                  <div className="text-3xl opacity-40">↔️</div>
                  <span>Cliquez et faites glisser pour explorer</span>
                </div>
              </div>
            </div>

            {/* Minimap */}
            <div className="mt-4 flex items-start gap-4">
              <div
                className="w-32 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 border-primary/30"
              >
                <img src={tour.thumbnail} alt="Minimap" className="w-full h-full object-cover opacity-60" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <MapPin size={14} className="text-primary" />
                </div>
              </div>
              <div>
                <h2
                  className="text-white font-bold text-lg"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {tour.title}
                </h2>
                <div className="flex items-center gap-2 text-white/60 text-sm mt-1">
                  <MapPin size={13} />
                  {tour.destinationName}
                  {tour.unesco && (
                    <span className="flex items-center gap-1 text-ochre text-xs font-bold">
                      <Award size={10} /> UNESCO
                    </span>
                  )}
                </div>
                <p className="text-white/60 text-sm mt-2">{tour.description}</p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Site info */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4">Informations</h3>
              {destination && (
                <div className="space-y-3">
                  {[
                    { label: "Entrée", value: destination.practicalInfo?.entryFee },
                    { label: "Horaires", value: destination.practicalInfo?.hours },
                    { label: "Transport", value: destination.practicalInfo?.transport },
                    { label: "Météo", value: `${destination.weather?.temp}°C — ${destination.weather?.condition}` },
                  ].map(({ label, value }) => value && (
                    <div key={label}>
                      <div className="text-white/50 text-xs uppercase tracking-wide">{label}</div>
                      <div className="text-white/80 text-sm mt-0.5">{value}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* CTAs */}
            <div className="space-y-2">
              <Link
                href="/reserver/hebergements"
                className="flex items-center gap-2 w-full px-4 py-3 rounded-xl font-semibold text-sm text-white transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
              >
                <Calendar size={15} />
                Réserver une visite guidée
              </Link>
              <Link
                href="/itineraires/creer"
                className="flex items-center gap-2 w-full px-4 py-3 rounded-xl font-semibold text-sm bg-white/10 text-white border border-white/20 hover:bg-white/15 transition-colors"
              >
                Ajouter à mon itinéraire
              </Link>
            </div>

            {/* Related tours */}
            {relatedTours.length > 0 && (
              <div>
                <h4 className="text-white/70 text-sm font-semibold mb-3">Autres visites à {tour.destinationName}</h4>
                <div className="space-y-2">
                  {relatedTours.map((t: any) => (
                    <Link key={t.id} href={`/360/visites/${t.id}`}>
                      <div className="flex gap-3 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                        <div className="w-14 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <img src={t.thumbnail} alt={t.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-white/80 text-xs font-medium line-clamp-2">{t.title}</div>
                          <div className="text-white/50 text-[11px] mt-0.5">
                            <Eye size={9} className="inline mr-1" />
                            {(t.viewCount / 1000).toFixed(1)}k
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
