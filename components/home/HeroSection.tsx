"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, MapPin, Calendar, Search, Play } from "lucide-react";

// ── Design tokens ──────────────────────────────────────────────
const GOLD  = "#C9A227";
const WINE  = "#1C0505";
const CREAM = "#F5E6C8";

// ── Slides ─────────────────────────────────────────────────────
const SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=1920&q=90",
    city: "Fès",
    label: "Capitale Spirituelle",
    region: "Fès-Meknès",
    tagline: "Labyrinthe millénaire, médinas vivantes",
  },
  {
    image: "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=1920&q=90",
    city: "Marrakech",
    label: "La Ville Rouge",
    region: "Marrakech-Safi",
    tagline: "Jemaa el-Fna, souks et palais secrets",
  },
  {
    image: "https://images.unsplash.com/photo-1548248823-ce16a73b6d49?w=1920&q=90",
    city: "Chefchaouen",
    label: "La Cité Bleue",
    region: "Tanger-Tétouan",
    tagline: "Ruelles bleues suspendues dans le Rif",
  },
  {
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1920&q=90",
    city: "Sahara",
    label: "Erg Chebbi · Merzouga",
    region: "Drâa-Tafilalet",
    tagline: "Dunes d'or à perte de vue",
  },
  {
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=90",
    city: "Essaouira",
    label: "La Cité des Alizés",
    region: "Marrakech-Safi",
    tagline: "Remparts océaniques, médina blanche et bleue",
  },
  {
    image: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=1920&q=90",
    city: "Casablanca",
    label: "La Métropole",
    region: "Casablanca-Settat",
    tagline: "Mosquée Hassan II, art déco et modernité",
  },
  {
    image: "https://images.unsplash.com/photo-1577048982768-5cb3e7ddfa23?w=1920&q=90",
    city: "Aït Benhaddou",
    label: "Kasbah Millénaire",
    region: "Souss-Massa",
    tagline: "Forteresse de terre cuite, patrimoine UNESCO",
  },
  {
    image: "https://images.unsplash.com/photo-1590579491624-f98f36d4c763?w=1920&q=90",
    city: "Rabat",
    label: "La Capitale Royale",
    region: "Rabat-Salé",
    tagline: "Tour Hassan, Kasbah des Oudayas et Corniche",
  },
];

// ── Magic letter component ─────────────────────────────────────
function MagicLetter({ letter, index, mouse }: { letter: string; index: number; mouse: { x: number; y: number } }) {
  const [hovered, setHovered] = useState(false);
  const delay = index * 0.07;
  const floatY = Math.sin((index / 9) * Math.PI) * 6; // wave offset per letter

  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "inline-block",
        color: hovered ? GOLD : CREAM,
        textShadow: hovered
          ? `0 0 30px ${GOLD}, 0 0 60px ${GOLD}88, 0 0 100px ${GOLD}44`
          : `${mouse.x * 10}px ${mouse.y * 6}px 30px rgba(201,162,39,${0.15 + Math.abs(mouse.x) * 0.35}), 0 0 40px rgba(201,162,39,${0.08 + Math.abs(mouse.x) * 0.2})`,
        transform: hovered
          ? `translateY(-12px) scale(1.15) rotateZ(${index % 2 === 0 ? -4 : 4}deg)`
          : `translateY(${floatY}px)`,
        transition: `color 0.2s, text-shadow 0.2s, transform ${hovered ? "0.18s" : "0.35s"} cubic-bezier(.34,1.56,.64,1)`,
        animation: `heroLetterIn 0.7s cubic-bezier(.22,1,.36,1) ${delay}s both`,
        cursor: "default",
      }}
    >
      {letter}
    </span>
  );
}

// ── Ornamental divider ─────────────────────────────────────────
function GoldDivider() {
  return (
    <div className="flex items-center justify-center gap-3 w-full max-w-xs mx-auto">
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${GOLD})` }} />
      <svg width="12" height="12" viewBox="0 0 10 10">
        <path d="M5 0L6.2 3.8L10 5L6.2 6.2L5 10L3.8 6.2L0 5L3.8 3.8Z" fill={GOLD} />
      </svg>
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${GOLD})` }} />
    </div>
  );
}

export default function HeroSection() {
  const [slide, setSlide]     = useState(0);
  const [visible, setVisible] = useState(true);
  const [mouse, setMouse]     = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width  - 0.5) * 2; // -1 to 1
    const y = ((e.clientY - top)  / height - 0.5) * 2; // -1 to 1
    setMouse({ x, y });
  }
  function handleMouseLeave() { setMouse({ x: 0, y: 0 }); }

  useEffect(() => {
    const t = setInterval(() => {
      setVisible(false);
      setTimeout(() => { setSlide((p) => (p + 1) % SLIDES.length); setVisible(true); }, 400);
    }, 6000);
    return () => clearInterval(t);
  }, []);

  const go = (i: number) => {
    if (i === slide) return;
    setVisible(false);
    setTimeout(() => { setSlide(i); setVisible(true); }, 320);
  };

  const s = SLIDES[slide];

  return (
    <section
      className="relative h-screen min-h-[700px] overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >

      {/* ── Slideshow images ── */}
      {SLIDES.map((sl, i) => (
        <div
          key={sl.city}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === slide ? "opacity-100" : "opacity-0"}`}
        >
          <img src={sl.image} alt={sl.city} className="w-full h-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
        </div>
      ))}

      {/* ── Layered overlays for luxury depth ── */}
      <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${WINE}CC 0%, ${WINE}66 35%, ${WINE}E6 100%)` }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, transparent 0%, rgba(28,5,5,.45) 100%)" }} />
      {/* Gold vignette top */}
      <div className="absolute top-0 inset-x-0 h-32" style={{ background: `linear-gradient(to bottom, ${WINE}99, transparent)` }} />

      {/* ── Ornamental corner frames ── */}
      <svg className="absolute top-24 left-6 opacity-20 hidden lg:block" width="60" height="60" viewBox="0 0 60 60" fill="none">
        <path d="M2 2 L2 20 M2 2 L20 2" stroke={GOLD} strokeWidth="1.5"/>
        <path d="M8 8 L8 18 M8 8 L18 8" stroke={GOLD} strokeWidth="0.8"/>
      </svg>
      <svg className="absolute top-24 right-6 opacity-20 hidden lg:block" width="60" height="60" viewBox="0 0 60 60" fill="none">
        <path d="M58 2 L58 20 M58 2 L40 2" stroke={GOLD} strokeWidth="1.5"/>
        <path d="M52 8 L52 18 M52 8 L42 8" stroke={GOLD} strokeWidth="0.8"/>
      </svg>

      {/* ── Main content ── */}
      <div className="relative z-10 h-full flex flex-col">
        <div className="h-[85px] flex-shrink-0" />

        {/* Center block */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 text-center pt-16">

          {/* Logo mark */}
          <div className="mb-3">
            <img
              src="/logo.png"
              alt="Tangouira"
              width={160}
              height={158}
              style={{ filter: "drop-shadow(0 0 28px rgba(201,162,39,.8))" }}
            />
          </div>

          {/* Tagline under logo */}
          <div className="mb-5 flex items-center gap-3" style={{ marginTop: "-30px" }}>
            <div className="h-px w-8" style={{ background: `linear-gradient(to right, transparent, ${GOLD})` }} />
            <span
              className="text-[11px] font-bold uppercase tracking-[.28em]"
              style={{ color: GOLD }}
            >
              From Tanga To Lagouira
            </span>
            <div className="h-px w-8" style={{ background: `linear-gradient(to left, transparent, ${GOLD})` }} />
          </div>

          {/* Ornamental badge */}
          <div className="mb-4">
            <GoldDivider />
            <div
              className="inline-flex items-center gap-2 px-6 py-1.5 my-2 text-[10px] font-bold uppercase tracking-[.3em]"
              style={{ color: GOLD, letterSpacing: "0.3em" }}
            >
              <span className="w-1 h-1 rounded-full inline-block" style={{ background: GOLD }} />
              Maroc Authentique
              <span className="w-1 h-1 rounded-full inline-block" style={{ background: GOLD }} />
            </div>
            <GoldDivider />
          </div>

          {/* Main heading — letter-by-letter magic */}
          <h1
            className="font-black leading-none tracking-tight mb-3"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(3.5rem, 10vw, 8rem)",
              display: "inline-block",
              cursor: "default",
              perspective: "800px",
              transform: `rotateY(${mouse.x * 6}deg) rotateX(${-mouse.y * 4}deg)`,
              transition: "transform 0.15s ease-out",
            }}
          >
            {"TANGOUIRA".split("").map((letter, i) => (
              <MagicLetter key={i} letter={letter} index={i} mouse={mouse} />
            ))}
          </h1>

          {/* Animated city */}
          <div className={`mb-6 transition-all duration-350 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}`}>
            <p className="text-xl sm:text-2xl font-light" style={{ fontFamily: "var(--font-display)", color: "rgba(245,230,200,.85)" }}>
              {s.city} —{" "}
              <span style={{ color: GOLD }}>{s.label}</span>
            </p>
            <p className="text-xs mt-1.5 flex items-center justify-center gap-1.5" style={{ color: "rgba(245,230,200,.45)" }}>
              <MapPin size={11} style={{ color: GOLD }} />
              {s.region} · {s.tagline}
            </p>
          </div>

          {/* Tagline */}
          <p className="text-base sm:text-lg mb-9 max-w-lg leading-relaxed font-medium" style={{ color: "rgba(245,230,200,.9)", textShadow: "0 2px 12px rgba(0,0,0,.6)" }}>
            Visites 360°, itinéraires IA, marketplace artisanale —<br className="hidden sm:block" />
            le Maroc comme vous ne l&apos;avez jamais vécu.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <Link
              href="/explorer/destinations"
              className="flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${GOLD}, #A87D1A)`,
                color: WINE,
                boxShadow: `0 4px 20px rgba(201,162,39,.4)`,
              }}
            >
              <Search size={15} />
              Explorer les destinations
            </Link>
            <Link
              href="/360/visites"
              className="flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
              style={{
                background: "rgba(245,230,200,.08)",
                color: CREAM,
                border: `1px solid rgba(201,162,39,.45)`,
                backdropFilter: "blur(12px)",
              }}
            >
              <Play size={15} className="fill-current" style={{ color: GOLD }} />
              Visite virtuelle 360°
            </Link>
          </div>

          {/* Search bar */}
          <div
            className="flex flex-col sm:flex-row w-full max-w-2xl rounded-2xl overflow-hidden"
            style={{
              background: "rgba(28,5,5,.55)",
              backdropFilter: "blur(20px)",
              border: `1px solid rgba(201,162,39,.3)`,
              boxShadow: `0 8px 32px rgba(28,5,5,.5), inset 0 1px 0 rgba(201,162,39,.15)`,
            }}
          >
            <div className="flex items-center gap-2.5 flex-1 px-4 py-3.5">
              <MapPin size={15} className="flex-shrink-0" style={{ color: GOLD }} />
              <input
                type="text"
                placeholder="Destination, activité, site culturel..."
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: CREAM, caretColor: GOLD }}
              />
            </div>
            <div className="hidden sm:block w-px my-2" style={{ background: `rgba(201,162,39,.25)` }} />
            <div className="flex items-center gap-2.5 px-4 py-3.5 sm:w-44">
              <Calendar size={15} className="flex-shrink-0" style={{ color: GOLD }} />
              <input
                type="text"
                placeholder="Dates de voyage"
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: CREAM, caretColor: GOLD }}
              />
            </div>
            <button
              className="m-2 px-6 py-2.5 rounded-xl text-sm font-bold flex-shrink-0 transition-all hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${GOLD}, #A87D1A)`,
                color: WINE,
                boxShadow: `0 2px 12px rgba(201,162,39,.35)`,
              }}
            >
              Rechercher
            </button>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="relative flex items-end justify-between px-6 pb-8">

          {/* City pills */}
          <div className="hidden md:flex items-center gap-2">
            {SLIDES.map((sl, i) => (
              <button
                key={sl.city}
                onClick={() => go(i)}
                className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all"
                style={
                  i === slide
                    ? { background: GOLD, color: WINE }
                    : { background: "rgba(201,162,39,.12)", color: "rgba(245,230,200,.65)", border: `1px solid rgba(201,162,39,.25)` }
                }
              >
                {sl.city}
              </button>
            ))}
          </div>

          {/* Dot indicators */}
          <div className="absolute left-1/2 -translate-x-1/2 bottom-8 flex items-center gap-2">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                className="rounded-full transition-all duration-300"
                style={{
                  width: i === slide ? "28px" : "6px",
                  height: "6px",
                  background: i === slide ? GOLD : "rgba(201,162,39,.3)",
                }}
              />
            ))}
          </div>

          {/* Scroll hint */}
          <div className="flex flex-col items-center gap-1 text-[10px] tracking-[.18em] uppercase" style={{ color: `${GOLD}60` }}>
            <span style={{ color: `${GOLD}80` }}>Défiler</span>
            <ChevronDown size={13} className="animate-bounce" style={{ color: GOLD }} />
          </div>
        </div>
      </div>
    </section>
  );
}
