"use client";
import { useState } from "react";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import type { Testimonial } from "@/lib/types";
import { IconCircleButton } from "@/components/ui/buttons";

const GOLD = "#C9A227";
const WINE = "#1C0505";

export default function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const [active, setActive] = useState(0);
  const t = testimonials[active];

  // Aucun témoignage publié (site neuf) : la section ne s'affiche pas.
  if (!t) return null;

  return (
    <section className="py-20" style={{ background: `linear-gradient(180deg, ${WINE} 0%, #2A0808 100%)` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-12" style={{ background: `${GOLD}60` }} />
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M5 0L6.2 3.8L10 5L6.2 6.2L5 10L3.8 6.2L0 5L3.8 3.8Z" fill={GOLD} /></svg>
            <span className="text-[10px] font-bold uppercase tracking-[.3em]" style={{ color: GOLD }}>Témoignages</span>
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M5 0L6.2 3.8L10 5L6.2 6.2L5 10L3.8 6.2L0 5L3.8 3.8Z" fill={GOLD} /></svg>
            <div className="h-px w-12" style={{ background: `${GOLD}60` }} />
          </div>
          <h2 className="font-black text-white leading-tight" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)" }}>
            Ils ont voyagé avec <span style={{ color: GOLD }}>TANGOUIRA</span>
          </h2>
          <p className="text-sm sm:text-base mt-3 max-w-xl mx-auto leading-relaxed" style={{ color: "rgba(245,230,200,.5)" }}>
            Plus de 15 000 voyageurs nous font confiance chaque mois.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">

          {/* Avatar selector */}
          <div className="lg:col-span-1 flex lg:flex-col gap-3 justify-center overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {testimonials.map((test, i) => (
              <button
                key={test.id}
                onClick={() => setActive(i)}
                className={`flex-shrink-0 transition-all duration-300 ${i === active ? "scale-110" : "opacity-35 hover:opacity-60 hover:scale-105"}`}
              >
                <img
                  src={test.avatar} alt={test.name}
                  className="w-12 h-12 lg:w-14 lg:h-14 rounded-full object-cover border-2 transition-all"
                  style={{ borderColor: i === active ? GOLD : "rgba(201,162,39,.2)" }}
                />
              </button>
            ))}
          </div>

          {/* Main testimonial */}
          <div className="lg:col-span-4">
            <div
              className="rounded-3xl p-8 md:p-12 relative overflow-hidden"
              style={{
                background: "rgba(245,230,200,.06)",
                border: `1px solid ${GOLD}25`,
                backdropFilter: "blur(12px)",
                boxShadow: `0 8px 40px rgba(28,5,5,.4), inset 0 1px 0 ${GOLD}15`,
              }}
            >
              {/* Decorative quote */}
              <Quote
                size={80}
                className="absolute top-6 right-8 opacity-10"
                style={{ color: GOLD, transform: "scaleX(-1)" }}
              />

              {/* Stars */}
              <div className="flex gap-1 mb-6">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} size={20} style={{ color: GOLD, fill: s <= t.rating ? GOLD : "transparent" }} />
                ))}
              </div>

              {/* Quote text */}
              <blockquote
                className="text-xl md:text-2xl leading-relaxed mb-8 relative z-10"
                style={{ fontFamily: "var(--font-display)", color: "rgba(245,230,200,.9)" }}
              >
                &ldquo;{t.text}&rdquo;
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-4">
                <img
                  src={t.avatar} alt={t.name}
                  className="w-14 h-14 rounded-full object-cover border-2"
                  style={{ borderColor: `${GOLD}50` }}
                />
                <div>
                  <div className="font-bold text-white text-base">{t.flag} {t.name}</div>
                  <div className="text-sm" style={{ color: "rgba(245,230,200,.5)" }}>{t.country}</div>
                  <div className="text-xs font-medium mt-0.5" style={{ color: GOLD }}>{t.tour}</div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex items-center gap-3 mt-8">
                <IconCircleButton onClick={() => setActive((p) => (p - 1 + testimonials.length) % testimonials.length)} aria-label="Précédent">
                  <ChevronLeft size={18} />
                </IconCircleButton>
                <div className="flex gap-2">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActive(i)}
                      className="rounded-full transition-all"
                      style={{
                        width: i === active ? "24px" : "8px",
                        height: "8px",
                        background: i === active ? GOLD : `${GOLD}30`,
                      }}
                    />
                  ))}
                </div>
                <IconCircleButton onClick={() => setActive((p) => (p + 1) % testimonials.length)} aria-label="Suivant">
                  <ChevronRight size={18} />
                </IconCircleButton>

                <div className="ml-4 text-sm hidden sm:block" style={{ color: "rgba(245,230,200,.45)" }}>
                  <span className="font-bold text-white">4.9/5</span>
                  {" "}— basé sur <span className="font-bold text-white">12 847</span> avis vérifiés
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
