"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft, Play, Pause, ZoomIn, ZoomOut, Maximize, Minimize, Share2, Info, X, Images, Compass, Headphones,
  Smartphone, MapPin, Eye, Award, ChevronLeft, ChevronRight, Camera, Link2, Check, CalendarDays, Sparkles,
} from "lucide-react";
import type { VirtualTour, Destination } from "@/lib/types";
import type { Panorama } from "@/lib/panoramas";
import { panoramaThumb, panoramaUrl } from "@/lib/panoramas";
import { FavoriteButton } from "@/components/ui/Actions";
import { toast } from "@/lib/client/api";
import type { PanoPlayerHandle, PanoState, PanoView } from "./PanoPlayer";

const PanoPlayer = dynamic(() => import("./PanoPlayer"), {
  ssr: false,
  loading: () => <div className="absolute inset-0" style={{ background: "#0b0603" }} />,
});
const DestinationsMap = dynamic(() => import("@/components/destination/DestinationsMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full rounded-2xl animate-pulse" style={{ background: "#EDE4D6" }} />,
});

const GOLD = "#C9A227";
const WINE = "#1C0505";
const glass = { background: "rgba(14,8,4,.55)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", border: "1px solid rgba(245,230,200,.14)" } as const;

interface Props {
  tour: VirtualTour;
  scenes: Panorama[];
  destination?: Destination;
  otherTours: (VirtualTour & { firstScene?: string })[];
  initial: { scene?: string; view?: Partial<PanoView> };
}

function CtrlButton({ label, onClick, active, children, disabled }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} aria-pressed={active}
      className="w-10 h-10 rounded-full flex items-center justify-center transition-all disabled:opacity-30 hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C9A227]"
      style={{ color: active ? GOLD : "#F5E6C8", background: active ? "rgba(201,162,39,.16)" : "transparent" }}>
      {children}
    </button>
  );
}

export default function TourExperience({ tour, scenes, destination, otherTours, initial }: Props) {
  const player = useRef<PanoPlayerHandle>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [sceneIdx, setSceneIdx] = useState(() => Math.max(0, scenes.findIndex((s) => s.key === initial.scene)));
  const [state, setState] = useState<PanoState | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [panel, setPanel] = useState<"none" | "info" | "tours">("none");
  const [strip, setStrip] = useState(true);
  const [gyroOk, setGyroOk] = useState(false);
  const [gyroOn, setGyroOn] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [chrome, setChrome] = useState(true);
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scene = scenes[sceneIdx];

  // Les commandes s'estompent après 4 s sans mouvement de souris (comme un lecteur vidéo)
  const wake = useCallback(() => {
    setChrome(true);
    if (idle.current) clearTimeout(idle.current);
    // Sur écran tactile, les commandes restent visibles (pas de survol pour les faire réapparaître)
    if (window.matchMedia("(hover: hover)").matches) idle.current = setTimeout(() => setChrome(false), 4000);
  }, []);
  useEffect(() => {
    // Les commandes sont visibles au départ ; on programme seulement leur effacement
    if (window.matchMedia("(hover: hover)").matches) idle.current = setTimeout(() => setChrome(false), 4000);
    return () => { if (idle.current) clearTimeout(idle.current); };
  }, []);

  useEffect(() => {
    const fs = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", fs);
    return () => document.removeEventListener("fullscreenchange", fs);
  }, []);
  useEffect(() => () => { if (typeof window !== "undefined") window.speechSynthesis?.cancel(); }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await frame.current?.requestFullscreen();
    } catch { toast.info("Le plein écran n'est pas disponible sur ce navigateur"); }
  };

  const goScene = (i: number) => {
    const n = (i + scenes.length) % scenes.length;
    setSceneIdx(n);
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const shareView = async () => {
    const v = player.current?.getView();
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("scene", scene.key);
    if (v) { url.searchParams.set("yaw", String(v.yaw)); url.searchParams.set("pitch", String(v.pitch)); url.searchParams.set("zoom", String(v.zoom)); }
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      toast.success("Lien vers cette vue copié");
      setTimeout(() => setCopied(false), 2000);
    } catch { toast.info(url.toString()); }
  };

  const toggleAudio = () => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) { toast.info("L'audioguide n'est pas disponible sur ce navigateur"); return; }
    if (speaking) { synth.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(`${tour.title}. ${scene.title}. ${tour.description}`);
    u.lang = "fr-FR";
    u.rate = 0.98;
    const fr = synth.getVoices().find((v) => v.lang.startsWith("fr"));
    if (fr) u.voice = fr;
    u.onend = () => setSpeaking(false);
    synth.speak(u);
    setSpeaking(true);
  };

  const toggleGyro = async () => {
    try { setGyroOn(await (player.current?.toggleGyroscope() ?? Promise.resolve(false))); }
    catch { toast.info("Autorisez l'accès aux capteurs de mouvement pour utiliser ce mode"); }
  };

  // Indicateur de la zone visible sur la miniature du panorama
  const window_ = useMemo(() => {
    if (!state) return null;
    const cov = scene.hfov;
    const w = Math.min(100, (state.hFov / cov) * 100);
    let center = ((state.yaw + cov / 2) / cov) * 100;
    if (cov >= 360) center = (((state.yaw % 360) + 540) % 360) / 3.6;
    return { left: Math.max(0, Math.min(100 - w, center - w / 2)), width: w };
  }, [state, scene.hfov]);

  const onScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    player.current?.lookAt(x * scene.hfov - scene.hfov / 2);
  };

  const breadcrumb = [
    { label: "Visites 360°", href: "/360/visites" },
    ...(destination ? [{ label: destination.region, href: `/explorer/destinations?region=${encodeURIComponent(destination.region)}` }, { label: destination.name, href: `/explorer/destinations/${destination.slug}` }] : []),
  ];
  const coverageLabel = scene.hfov >= 360 ? "Panorama 360°" : `Panorama ${scene.hfov}°`;
  const fade = `transition-opacity duration-500 ${chrome || panel !== "none" ? "opacity-100" : "opacity-0 pointer-events-none"}`;

  return (
    <div className="pt-16" style={{ background: "#0b0603" }}>
      {/* ═══════════════ LECTEUR IMMERSIF ═══════════════ */}
      <section ref={frame} onMouseMove={wake} onTouchStart={wake}
        className="relative w-full overflow-hidden select-none" style={{ height: fullscreen ? "100vh" : "calc(100svh - 64px)", minHeight: 460, background: "#0b0603" }}
        aria-label={`Visite panoramique : ${tour.title}`}>
        <PanoPlayer ref={player} scene={scene} initialView={initial.view} onState={setState} onGyroscopeSupport={setGyroOk} />

        {/* Dégradés de lisibilité */}
        <div className={`absolute inset-x-0 top-0 h-52 pointer-events-none ${fade}`} style={{ background: "linear-gradient(180deg, rgba(8,4,2,.85) 0%, rgba(8,4,2,.55) 45%, transparent 100%)" }} />
        <div className={`absolute inset-x-0 bottom-0 h-56 pointer-events-none ${fade}`} style={{ background: "linear-gradient(0deg, rgba(8,4,2,.85), transparent)" }} />

        {/* En-tête : fil d'Ariane, titre, actions */}
        <header className={`absolute top-0 inset-x-0 p-4 sm:p-6 flex items-start justify-between gap-4 ${fade}`}>
          <div className="min-w-0">
            <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1 text-[11px] uppercase tracking-[.18em] mb-2" style={{ color: "rgba(245,230,200,.7)" }}>
              {breadcrumb.map((b, i) => (
                <span key={b.href} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight size={10} />}
                  <Link href={b.href} className="hover:text-white">{b.label}</Link>
                </span>
              ))}
            </nav>
            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow" style={{ fontFamily: "var(--font-display)" }}>{tour.title}</h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium" style={{ color: "#F5E6C8", textShadow: "0 1px 6px rgba(0,0,0,.8)" }}>
              <span className="flex items-center gap-1"><MapPin size={13} style={{ color: GOLD }} />{scene.title}</span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: "rgba(201,162,39,.2)", color: GOLD }}>{coverageLabel}</span>
              {scenes.length > 1 && <span className="text-[12px]">Scène {sceneIdx + 1} / {scenes.length}</span>}
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full p-1 flex-shrink-0" style={glass}>
            <CtrlButton label="Informations" onClick={() => setPanel(panel === "info" ? "none" : "info")} active={panel === "info"}><Info size={17} /></CtrlButton>
            <CtrlButton label="Autres visites" onClick={() => setPanel(panel === "tours" ? "none" : "tours")} active={panel === "tours"}><Compass size={17} /></CtrlButton>
            <CtrlButton label={copied ? "Lien copié" : "Partager cette vue"} onClick={shareView} active={copied}>{copied ? <Check size={17} /> : <Share2 size={17} />}</CtrlButton>
            <Link href="/360/visites" aria-label="Fermer la visite" title="Fermer" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15" style={{ color: "#F5E6C8" }}><X size={18} /></Link>
          </div>
        </header>

        {/* Flèches de scène */}
        {scenes.length > 1 && (
          <>
            <button type="button" onClick={() => goScene(sceneIdx - 1)} aria-label="Scène précédente" className={`absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center ${fade}`} style={{ ...glass, color: "#F5E6C8" }}><ChevronLeft size={20} /></button>
            <button type="button" onClick={() => goScene(sceneIdx + 1)} aria-label="Scène suivante" className={`absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center ${fade}`} style={{ ...glass, color: "#F5E6C8" }}><ChevronRight size={20} /></button>
          </>
        )}

        {/* Bas : bandeau de scènes, miniature du panorama, barre de commandes */}
        <div className={`absolute bottom-0 inset-x-0 p-3 sm:p-5 flex flex-col items-center gap-3 ${fade}`}>
          {strip && scenes.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar max-w-full px-1" role="tablist" aria-label="Scènes de la visite">
              {scenes.map((s, i) => (
                <button key={s.key} type="button" role="tab" aria-selected={i === sceneIdx} onClick={() => goScene(i)}
                  className="relative flex-shrink-0 w-36 h-20 rounded-xl overflow-hidden transition-all"
                  style={{ outline: i === sceneIdx ? `2px solid ${GOLD}` : "1px solid rgba(245,230,200,.2)", outlineOffset: 2, opacity: i === sceneIdx ? 1 : 0.75 }}>
                  <img src={panoramaThumb(s.key)} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  <span className="absolute inset-x-0 bottom-0 px-2 py-1 text-[10px] font-semibold text-left text-white truncate" style={{ background: "linear-gradient(0deg, rgba(0,0,0,.75), transparent)" }}>{s.title}</span>
                </button>
              ))}
            </div>
          )}

          {/* Miniature du panorama avec la zone visible : cliquer pour s'y rendre */}
          <div onClick={onScrub} role="slider" aria-label="Position dans le panorama" aria-valuemin={-scene.hfov / 2} aria-valuemax={scene.hfov / 2} aria-valuenow={Math.round(state?.yaw ?? 0)} tabIndex={0}
            onKeyDown={(e) => { if (e.key === "ArrowLeft") player.current?.lookAt((state?.yaw ?? 0) - 20); if (e.key === "ArrowRight") player.current?.lookAt((state?.yaw ?? 0) + 20); }}
            className="relative w-[min(560px,90%)] h-9 rounded-lg overflow-hidden cursor-pointer" style={{ border: "1px solid rgba(245,230,200,.25)" }}>
            <img src={panoramaUrl(scene.key)} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" draggable={false} />
            {window_ && <div className="absolute top-0 bottom-0 rounded-md transition-[left] duration-150" style={{ left: `${window_.left}%`, width: `${window_.width}%`, border: `2px solid ${GOLD}`, background: "rgba(201,162,39,.15)", boxShadow: "0 0 0 999px rgba(0,0,0,.35)" }} />}
          </div>

          <div className="flex items-center gap-1 rounded-full px-2 py-1" style={glass} role="toolbar" aria-label="Commandes du panorama">
            <CtrlButton label={state?.rotating ? "Arrêter la rotation" : "Rotation automatique"} onClick={() => player.current?.setRotating(!state?.rotating)} active={state?.rotating}>
              {state?.rotating ? <Pause size={17} /> : <Play size={17} />}
            </CtrlButton>
            <CtrlButton label="Zoom arrière" onClick={() => player.current?.zoomOut()} disabled={(state?.zoom ?? 0) <= 0}><ZoomOut size={17} /></CtrlButton>
            <CtrlButton label="Zoom avant" onClick={() => player.current?.zoomIn()} disabled={(state?.zoom ?? 0) >= 100}><ZoomIn size={17} /></CtrlButton>
            <span className="w-px h-6 mx-1" style={{ background: "rgba(245,230,200,.2)" }} />
            {scenes.length > 1 && <CtrlButton label={strip ? "Masquer les scènes" : "Afficher les scènes"} onClick={() => setStrip(!strip)} active={strip}><Images size={17} /></CtrlButton>}
            {tour.audioguide && <CtrlButton label={speaking ? "Arrêter l'audioguide" : "Audioguide"} onClick={toggleAudio} active={speaking}><Headphones size={17} /></CtrlButton>}
            {gyroOk && <CtrlButton label="Mode gyroscope" onClick={toggleGyro} active={gyroOn}><Smartphone size={17} /></CtrlButton>}
            <CtrlButton label={fullscreen ? "Quitter le plein écran" : "Plein écran"} onClick={toggleFullscreen} active={fullscreen}>{fullscreen ? <Minimize size={17} /> : <Maximize size={17} />}</CtrlButton>
          </div>
        </div>

        {/* Crédit photo, toujours visible (exigence de licence) */}
        <p className="absolute left-3 bottom-2 text-[10px] max-w-[40%] truncate pointer-events-auto" style={{ color: "rgba(245,230,200,.6)" }}>
          <Camera size={10} className="inline mr-1" />
          <a href={scene.source} target="_blank" rel="noopener noreferrer" className="hover:underline">© {scene.artist}</a> · {scene.license}
        </p>

        {/* Panneau latéral : informations ou autres visites */}
        {panel !== "none" && (
          <aside className="absolute top-0 right-0 bottom-0 w-full sm:w-[380px] overflow-y-auto p-5 pt-6" style={{ ...glass, borderRadius: 0, background: "rgba(14,8,4,.82)" }} aria-label={panel === "info" ? "Informations" : "Autres visites"}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold" style={{ color: "#F5E6C8", fontFamily: "var(--font-display)" }}>{panel === "info" ? "À propos de ce lieu" : "Autres visites panoramiques"}</h2>
              <button type="button" onClick={() => setPanel("none")} aria-label="Fermer le panneau" className="p-1.5 rounded-full hover:bg-white/10" style={{ color: "#F5E6C8" }}><X size={16} /></button>
            </div>
            {panel === "info" ? (
              <div className="space-y-4 text-sm" style={{ color: "rgba(245,230,200,.85)" }}>
                <p className="leading-relaxed">{tour.description}</p>
                {destination && (
                  <>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: GOLD }}>À ne pas manquer</h3>
                      <ul className="space-y-1">{destination.highlights.map((h) => <li key={h} className="flex gap-2"><span style={{ color: GOLD }}>•</span>{h}</li>)}</ul>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-xs">
                      <div><dt className="opacity-60">Meilleure saison</dt><dd className="font-semibold">{destination.bestSeason}</dd></div>
                      <div><dt className="opacity-60">Climat</dt><dd className="font-semibold">{destination.weather.temp}°C · {destination.weather.condition}</dd></div>
                      <div><dt className="opacity-60">Horaires</dt><dd className="font-semibold">{destination.practicalInfo.hours}</dd></div>
                      <div><dt className="opacity-60">Accès</dt><dd className="font-semibold">{destination.practicalInfo.transport}</dd></div>
                    </dl>
                    <Link href={`/explorer/destinations/${destination.slug}`} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold" style={{ background: GOLD, color: WINE }}>
                      Préparer un séjour à {destination.name.split(" & ")[0]}
                    </Link>
                  </>
                )}
                <p className="text-[11px] opacity-70">Photo : <a className="underline" href={scene.source} target="_blank" rel="noopener noreferrer">{scene.artist}</a>, {scene.license}. Couverture horizontale : {scene.hfov}°.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {otherTours.map((t) => (
                  <li key={t.id}>
                    <Link href={`/360/visites/${t.id}`} className="flex gap-3 items-center rounded-xl p-2 hover:bg-white/10">
                      <img src={t.thumbnail} alt="" className="w-24 h-14 rounded-lg object-cover flex-shrink-0" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold truncate" style={{ color: "#F5E6C8" }}>{t.title}</span>
                        <span className="block text-xs" style={{ color: "rgba(245,230,200,.6)" }}>{t.destinationName}{t.scenes && t.scenes.length > 1 ? ` · ${t.scenes.length} scènes` : ""}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        )}

        {/* Aide au premier affichage */}
        {state?.ready && chrome && panel === "none" && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-xs px-4 py-2 rounded-full animate-[fadeOut_1s_ease_4s_forwards]" style={{ ...glass, color: "#F5E6C8" }}>
            Faites glisser pour regarder autour · molette ou pincement pour zoomer
          </div>
        )}
      </section>

      {/* ═══════════════ ARTICLE ═══════════════ */}
      <article style={{ background: "#F7F2EB" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid lg:grid-cols-[1fr_340px] gap-10">
          <div>
            <Link href="/360/visites" className="inline-flex items-center gap-1.5 text-sm mb-4" style={{ color: "#9B2419" }}><ArrowLeft size={14} /> Toutes les visites</Link>
            <h2 className="text-3xl font-black mb-3" style={{ color: WINE, fontFamily: "var(--font-display)" }}>{tour.title}</h2>
            <div className="flex flex-wrap items-center gap-4 text-sm mb-6" style={{ color: "#6B5B4E" }}>
              <span className="flex items-center gap-1"><Eye size={14} /> {tour.viewCount.toLocaleString("fr-FR")} vues</span>
              <span className="flex items-center gap-1"><Images size={14} /> {scenes.length} scène{scenes.length > 1 ? "s" : ""}</span>
              {tour.unesco && <span className="flex items-center gap-1"><Award size={14} style={{ color: GOLD }} /> Patrimoine UNESCO</span>}
              {tour.audioguide && <span className="flex items-center gap-1"><Headphones size={14} /> Audioguide</span>}
            </div>
            <p className="text-lg leading-relaxed mb-6" style={{ color: "#3A2A1E" }}>{tour.description}</p>
            {destination && <p className="leading-relaxed mb-8" style={{ color: "#4A3525" }}>{destination.description}</p>}

            <h3 className="text-xl font-bold mb-4" style={{ color: WINE, fontFamily: "var(--font-display)" }}>Les scènes de la visite</h3>
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {scenes.map((s, i) => (
                <button key={s.key} type="button" onClick={() => { goScene(i); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className="text-left rounded-2xl overflow-hidden bg-white border hover:shadow-lg transition-shadow" style={{ borderColor: "#E2D4C4" }}>
                  <img src={panoramaThumb(s.key)} alt={s.title} className="w-full h-40 object-cover" loading="lazy" />
                  <span className="block p-3">
                    <span className="block font-semibold" style={{ color: WINE }}>{i + 1}. {s.title}</span>
                    <span className="block text-xs mt-0.5" style={{ color: "#6B5B4E" }}>{s.hfov >= 360 ? "Tour complet" : `${s.hfov}° d'horizon`} · © {s.artist} · {s.license}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={shareView} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border bg-white" style={{ borderColor: "#DDD0BC", color: WINE }}>
                <Link2 size={15} /> Copier le lien de la vue
              </button>
              <FavoriteButton targetType="tour" targetId={tour.id} label className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border bg-white text-[#1C0505] border-[#DDD0BC]" />
              <Link href={destination ? `/itineraires/creer?destinations=${encodeURIComponent(destination.name)}` : "/itineraires/creer"} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold" style={{ background: GOLD, color: WINE }}>
                <Sparkles size={15} /> Planifier un voyage ici
              </Link>
            </div>
          </div>

          <aside className="space-y-5">
            {destination && (
              <div className="rounded-2xl overflow-hidden bg-white border" style={{ borderColor: "#E2D4C4" }}>
                <div className="h-56">
                  <DestinationsMap points={[{ rank: 1, id: destination.id, slug: destination.slug, name: destination.name, region: destination.region, image: destination.image, lat: destination.coordinates.lat, lng: destination.coordinates.lng, rating: destination.rating }]} />
                </div>
                <div className="p-4">
                  <div className="font-bold" style={{ color: WINE }}>{destination.name}</div>
                  <div className="text-xs mb-3" style={{ color: "#6B5B4E" }}>{destination.region} · <CalendarDays size={11} className="inline" /> {destination.bestSeason}</div>
                  <Link href={`/explorer/destinations/${destination.slug}`} className="text-sm font-semibold" style={{ color: "#9B2419" }}>Découvrir la destination →</Link>
                </div>
              </div>
            )}
            <div className="rounded-2xl bg-white border p-4 text-xs leading-relaxed" style={{ borderColor: "#E2D4C4", color: "#6B5B4E" }}>
              <div className="font-bold text-sm mb-2" style={{ color: WINE }}>Crédits photo</div>
              {scenes.map((s) => (
                <p key={s.key}>{s.title} : <a href={s.source} target="_blank" rel="noopener noreferrer" className="underline">{s.artist}</a>, {s.licenseUrl ? <a href={s.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{s.license}</a> : s.license}</p>
              ))}
              <p className="mt-2">Panoramas issus de Wikimedia Commons.</p>
            </div>
          </aside>
        </div>

        {otherTours.length > 0 && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
            <h3 className="text-xl font-bold mb-4" style={{ color: WINE, fontFamily: "var(--font-display)" }}>D&apos;autres panoramas du Maroc</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {otherTours.slice(0, 8).map((t) => (
                <Link key={t.id} href={`/360/visites/${t.id}`} className="group rounded-2xl overflow-hidden bg-white border hover:shadow-lg transition-shadow" style={{ borderColor: "#E2D4C4" }}>
                  <div className="relative h-32 overflow-hidden">
                    <img src={t.thumbnail} alt={t.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: "rgba(0,0,0,.6)", color: GOLD }}>{t.scenes && t.scenes.length > 1 ? `${t.scenes.length} scènes` : "Panorama"}</span>
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-semibold line-clamp-2" style={{ color: WINE }}>{t.title}</div>
                    <div className="text-xs mt-0.5" style={{ color: "#6B5B4E" }}>{t.destinationName}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
