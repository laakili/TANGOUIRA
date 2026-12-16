"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Star, Eye, Heart, Award, MapPin, Clock, Thermometer,
  ArrowLeft, Play, Calendar, Hotel, Share2, Check,
  ChevronRight, X, Camera, ZoomIn,
} from "lucide-react";
import TourCard from "@/components/ui/TourCard";
import type { Destination, VirtualTour, Accommodation } from "@/lib/types";

const GOLD = "#C9A227";
const WINE = "#1C0505";

// ── Tab definitions ────────────────────────────────────────────
const TABS = [
  { id: "overview",   label: "À voir",        icon: "🏛" },
  { id: "gallery",    label: "Galerie",        icon: "📸" },
  { id: "tours",      label: "Visites 360°",   icon: "🥽" },
  { id: "stay",       label: "Hébergements",   icon: "🏨" },
  { id: "practical",  label: "Pratique",       icon: "ℹ️" },
];

interface Props {
  destination: Destination;
  tours:         VirtualTour[];
  accommodations: Accommodation[];
  nearbyDestinations: Destination[];
}

export default function DestinationClientPage({ destination: d, tours, accommodations, nearbyDestinations }: Props) {
  const [activeTab,   setActiveTab]   = useState("overview");
  const [liked,       setLiked]       = useState(false);
  const [copied,      setCopied]      = useState(false);
  const [lightbox,    setLightbox]    = useState<string | null>(null);
  const sectionRefs = {
    overview:  useRef<HTMLDivElement>(null),
    gallery:   useRef<HTMLDivElement>(null),
    tours:     useRef<HTMLDivElement>(null),
    stay:      useRef<HTMLDivElement>(null),
    practical: useRef<HTMLDivElement>(null),
  };

  const scrollToTab = (id: string) => {
    setActiveTab(id);
    sectionRefs[id as keyof typeof sectionRefs]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: d.name, url });
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [d.name]);

  const allImages = [d.image, ...d.images].filter((v, i, a) => a.indexOf(v) === i);

  return (
    <div className="min-h-screen" style={{ background: "#F7F2EB" }}>

      {/* ── Hero ── */}
      <div className="relative h-[65vh] min-h-[420px] overflow-hidden">
        <img src={d.image} alt={d.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(28,5,5,.9) 0%, rgba(28,5,5,.3) 50%, transparent 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(28,5,5,.4) 0%, transparent 60%)" }} />

        {/* Breadcrumb + actions */}
        <div className="absolute top-24 left-0 right-0 px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-white/60 text-xs">
              <Link href="/" className="hover:text-white/90 transition-colors">Accueil</Link>
              <ChevronRight size={11} />
              <Link href="/explorer/destinations" className="hover:text-white/90 transition-colors">Destinations</Link>
              <ChevronRight size={11} />
              <span style={{ color: GOLD }}>{d.name}</span>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLiked(l => !l)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer"
                style={liked
                  ? { background: GOLD, color: WINE }
                  : { background: "rgba(28,5,5,.5)", color: "rgba(245,230,200,.8)", border: "1px solid rgba(201,162,39,.3)", backdropFilter: "blur(8px)" }
                }
              >
                <Heart size={12} className={liked ? "fill-current" : ""} />
                {liked ? "Favori" : "Ajouter"}
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer"
                style={{ background: "rgba(28,5,5,.5)", color: "rgba(245,230,200,.8)", border: "1px solid rgba(201,162,39,.3)", backdropFilter: "blur(8px)" }}
              >
                {copied ? <Check size={12} /> : <Share2 size={12} />}
                {copied ? "Copié !" : "Partager"}
              </button>
            </div>
          </div>
        </div>

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 px-6 pb-8">
          <div className="max-w-7xl mx-auto">
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {d.unesco && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                  style={{ background: `linear-gradient(135deg,${GOLD},#A07A18)`, color: "white" }}>
                  <Award size={11} /> Patrimoine UNESCO
                </span>
              )}
              {d.category.map(cat => (
                <span key={cat} className="px-3 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-white text-xs font-medium capitalize">
                  {cat}
                </span>
              ))}
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-5xl md:text-6xl font-black text-white mb-2 leading-tight" style={{ fontFamily: "var(--font-display)" }}>
                  {d.name}
                </h1>
                {d.nameAr && (
                  <p className="text-2xl mb-2" style={{ color: `${GOLD}80`, fontFamily: "var(--font-arabic)", direction: "rtl" }}>{d.nameAr}</p>
                )}
                <div className="flex items-center gap-3 text-white/60 text-sm">
                  <span className="flex items-center gap-1"><MapPin size={13} />{d.region}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Thermometer size={13} />{d.weather.temp}°C — {d.weather.condition}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1">🌿 Saison : {d.bestSeason}</span>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-5">
                {[
                  { icon: <Star size={15} className="fill-current" style={{ color: GOLD }} />, value: d.rating, label: `${d.reviewCount.toLocaleString()} avis` },
                  { icon: <Eye size={15} />, value: `${(d.viewCount/1000).toFixed(0)}k`, label: "vues virtuelles" },
                  { icon: <Heart size={15} />, value: `${(d.favoriteCount/1000).toFixed(1)}k`, label: "favoris" },
                ].map(({ icon, value, label }) => (
                  <div key={label} className="text-center">
                    <div className="flex items-center gap-1 font-bold text-white text-lg">{icon} {value}</div>
                    <div className="text-white/50 text-xs">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Sticky tabs bar ── */}
      <div className="sticky top-16 z-30 border-b" style={{ background: "rgba(247,242,235,.97)", backdropFilter: "blur(16px)", borderColor: "#E2D4C4" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Tabs */}
            <div className="flex gap-0 overflow-x-auto no-scrollbar">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => scrollToTab(tab.id)}
                  className="flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-all cursor-pointer"
                  style={activeTab === tab.id
                    ? { color: WINE, borderColor: GOLD }
                    : { color: "#897869", borderColor: "transparent" }
                  }
                >
                  <span className="text-base">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* CTA */}
            <div className="flex gap-2 flex-shrink-0 ml-2">
              {tours.length > 0 && (
                <Link href={`/360/visites/${tours[0].id}`}
                  className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all cursor-pointer hover:opacity-90"
                  style={{ background: `linear-gradient(135deg,${GOLD},#A07A18)` }}>
                  <Play size={13} className="fill-current" /> Visite 360°
                </Link>
              )}
              <Link href="/itineraires/creer"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer"
                style={{ color: WINE, borderColor: `rgba(201,162,39,.5)` }}>
                <Calendar size={13} /> Itinéraire
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Main column */}
          <div className="lg:col-span-2 space-y-14">

            {/* ── À voir section ── */}
            <div ref={sectionRefs.overview} style={{ scrollMarginTop: "130px" }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-px w-6" style={{ background: GOLD }} />
                <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)", color: WINE }}>À propos</h2>
              </div>
              <p className="leading-relaxed text-base mb-8" style={{ color: "#4A3525", lineHeight: "1.8" }}>{d.description}</p>

              {/* Highlights grid */}
              <h3 className="text-lg font-bold mb-4" style={{ color: WINE, fontFamily: "var(--font-display)" }}>Incontournables</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {d.highlights.map((h, i) => (
                  <div key={h} className="flex items-center gap-3 p-3.5 rounded-xl bg-white border cursor-default"
                    style={{ border: "1px solid #E2D4C4", boxShadow: "0 2px 8px rgba(25,18,8,.05)" }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-black flex-shrink-0"
                      style={{ background: `linear-gradient(135deg,${GOLD},#A07A18)` }}>
                      {i + 1}
                    </div>
                    <span className="text-sm font-medium" style={{ color: "#2A1A0A" }}>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Galerie ── */}
            <div ref={sectionRefs.gallery} style={{ scrollMarginTop: "130px" }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-px w-6" style={{ background: GOLD }} />
                <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)", color: WINE }}>
                  Galerie <span className="text-base font-normal ml-1" style={{ color: "#897869" }}>({allImages.length} photos)</span>
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setLightbox(img)}
                    className="group relative rounded-xl overflow-hidden cursor-pointer"
                    style={{ aspectRatio: i === 0 ? "16/9" : "4/3", gridColumn: i === 0 ? "span 2" : "span 1" }}
                  >
                    <img src={img} alt={`${d.name} ${i + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-all duration-300 flex items-center justify-center">
                      <ZoomIn size={22} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    {i === 0 && (
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold text-white bg-black/50 backdrop-blur-sm">
                        <Camera size={9} /> Photo principale
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Visites 360° ── */}
            {tours.length > 0 && (
              <div ref={sectionRefs.tours} style={{ scrollMarginTop: "130px" }}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-px w-6" style={{ background: GOLD }} />
                  <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)", color: WINE }}>Visites Virtuelles 360°</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {tours.map(tour => <TourCard key={tour.id} tour={tour} />)}
                </div>
              </div>
            )}

            {/* ── Hébergements ── */}
            {accommodations.length > 0 && (
              <div ref={sectionRefs.stay} style={{ scrollMarginTop: "130px" }}>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="h-px w-6" style={{ background: GOLD }} />
                    <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)", color: WINE }}>Hébergements recommandés</h2>
                  </div>
                  <Link href="/reserver/hebergements" className="flex items-center gap-1 text-sm font-semibold cursor-pointer hover:opacity-80 transition-opacity" style={{ color: GOLD }}>
                    Tout voir <ChevronRight size={14} />
                  </Link>
                </div>
                <div className="space-y-3">
                  {accommodations.map(acc => (
                    <Link href="/reserver/hebergements" key={acc.id}
                      className="flex gap-4 p-4 bg-white rounded-2xl border transition-all hover:shadow-md cursor-pointer group"
                      style={{ borderColor: "#E2D4C4", boxShadow: "0 2px 8px rgba(25,18,8,.05)" }}>
                      <div className="w-24 h-20 rounded-xl overflow-hidden flex-shrink-0">
                        <img src={acc.image} alt={acc.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-sm" style={{ color: WINE }}>{acc.name}</h4>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold capitalize flex-shrink-0" style={{ background: "rgba(201,162,39,.12)", color: GOLD }}>
                            {acc.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 my-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={10} className="fill-current" style={{ color: i < Math.floor(acc.rating) ? GOLD : "#DDD0BC" }} />
                          ))}
                          <span className="text-xs ml-1" style={{ color: "#897869" }}>({acc.reviewCount})</span>
                        </div>
                        <p className="text-xs mb-1" style={{ color: "#897869" }}>{acc.location}</p>
                        <div className="font-bold text-sm" style={{ color: WINE }}>
                          {acc.pricePerNight} MAD <span className="font-normal text-xs" style={{ color: "#897869" }}>/nuit</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* ── Nearby destinations ── */}
            {nearbyDestinations.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-px w-6" style={{ background: GOLD }} />
                  <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)", color: WINE }}>Destinations proches</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {nearbyDestinations.map(dest => (
                    <Link key={dest.id} href={`/explorer/destinations/${dest.slug}`}
                      className="group relative h-32 rounded-2xl overflow-hidden cursor-pointer">
                      <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(28,5,5,.85) 0%, transparent 60%)" }} />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <p className="font-bold text-white text-sm leading-tight" style={{ fontFamily: "var(--font-display)" }}>{dest.name}</p>
                        <p className="text-white/50 text-[10px] mt-0.5">{dest.region}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Sidebar ── */}
          <div className="space-y-5" ref={sectionRefs.practical} style={{ scrollMarginTop: "130px" }}>

            {/* CTA planifier */}
            <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg,${WINE},#2A0808)` }}>
              <div className="text-[10px] uppercase tracking-widest mb-2" style={{ color: `${GOLD}80` }}>Votre prochain voyage</div>
              <h4 className="font-black text-xl mb-2" style={{ fontFamily: "var(--font-display)", color: GOLD }}>
                Prêt pour {d.name} ?
              </h4>
              <p className="text-white/60 text-sm mb-4 leading-relaxed">
                Itinéraire personnalisé généré par IA en quelques secondes.
              </p>
              <Link href="/itineraires/creer"
                className="block text-center px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 cursor-pointer"
                style={{ background: `linear-gradient(135deg,${GOLD},#A07A18)`, color: WINE }}>
                ✨ Planifier mon voyage
              </Link>
              {tours.length > 0 && (
                <Link href={`/360/visites/${tours[0].id}`}
                  className="block text-center px-4 py-2.5 rounded-xl text-sm font-semibold mt-2 transition-all cursor-pointer"
                  style={{ background: "rgba(255,255,255,.08)", color: "rgba(245,230,200,.8)", border: "1px solid rgba(201,162,39,.25)" }}>
                  <Play size={13} className="inline mr-1.5 fill-current" style={{ color: GOLD }} />
                  Visite virtuelle 360°
                </Link>
              )}
            </div>

            {/* Météo */}
            <div className="rounded-2xl p-5 bg-white border" style={{ borderColor: "#E2D4C4", boxShadow: "0 2px 8px rgba(25,18,8,.05)" }}>
              <div className="text-xs uppercase tracking-wide font-bold mb-3" style={{ color: "#897869" }}>Météo & Saison</div>
              <div className="flex items-end gap-3 mb-3">
                <div className="text-5xl font-black" style={{ color: WINE }}>{d.weather.temp}°</div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: "#4A3525" }}>{d.weather.condition}</div>
                  <div className="text-xs" style={{ color: "#897869" }}>Actuellement</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium" style={{ background: "rgba(201,162,39,.08)", color: "#897869" }}>
                🌿 Meilleure période : <span className="font-bold ml-1" style={{ color: WINE }}>{d.bestSeason}</span>
              </div>
            </div>

            {/* Practical info */}
            <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#E2D4C4", boxShadow: "0 2px 8px rgba(25,18,8,.05)" }}>
              <div className="flex items-center gap-2 mb-4">
                <Clock size={15} style={{ color: GOLD }} />
                <div className="text-sm font-bold" style={{ color: WINE }}>Informations pratiques</div>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Entrée",            value: d.practicalInfo.entryFee },
                  { label: "Horaires",          value: d.practicalInfo.hours },
                  { label: "Meilleure période", value: d.practicalInfo.bestTime },
                  { label: "Transport",         value: d.practicalInfo.transport },
                ].map(({ label, value }) => (
                  <div key={label} className="flex flex-col gap-0.5 pb-3 border-b last:border-0 last:pb-0" style={{ borderColor: "#F2EDE6" }}>
                    <span className="text-[10px] uppercase tracking-wide font-bold" style={{ color: "#897869" }}>{label}</span>
                    <span className="text-sm font-medium" style={{ color: "#2A1A0A" }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Miniature gallery */}
            <div className="grid grid-cols-3 gap-2">
              {allImages.slice(0, 3).map((img, i) => (
                <button key={i} onClick={() => setLightbox(img)}
                  className="group relative h-20 rounded-xl overflow-hidden cursor-pointer">
                  <img src={img} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                </button>
              ))}
            </div>

            {/* Share */}
            <button onClick={handleShare}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer hover:opacity-80"
              style={{ borderColor: "rgba(201,162,39,.4)", color: WINE }}>
              {copied ? <Check size={14} /> : <Share2 size={14} />}
              {copied ? "Lien copié !" : "Partager cette destination"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Lightbox ── */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,.92)" }}
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-5 right-5 w-10 h-10 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            onClick={() => setLightbox(null)}
          >
            <X size={20} />
          </button>
          <img
            src={lightbox}
            alt={d.name}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
