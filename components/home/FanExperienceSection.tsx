import Link from "next/link";
import { Trophy, ArrowRight, MapPin } from "lucide-react";
import type { HostCity, FanPack } from "@/lib/types";

const GOLD = "#C9A227";
const WINE = "#1C0505";

export default function FanExperienceSection({ fanExperience2030 }: { fanExperience2030: { hostCities: HostCity[]; packs: FanPack[] } }) {
  const matchDay = new Date("2030-06-11");
  const today    = new Date();
  const daysLeft = Math.ceil((matchDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background — Morocco flag colors subtly blended */}
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, #003A1A 0%, ${WINE} 45%, #6B1010 100%)` }} />
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,.2)" }} />
      {/* Gold shimmer overlay */}
      <div className="absolute inset-0 opacity-5" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 40%, ${GOLD}, transparent)` }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-5">
            <Trophy size={26} style={{ color: GOLD }} />
            <span className="text-xs font-black uppercase tracking-widest" style={{ color: GOLD }}>
              Coupe du Monde FIFA 2030 🇲🇦
            </span>
            <Trophy size={26} style={{ color: GOLD }} />
          </div>

          <h2
            className="font-black text-white mb-4"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(2.5rem, 6vw, 4rem)", textShadow: "0 4px 20px rgba(0,0,0,.4)" }}
          >
            Fan <span style={{ color: GOLD }}>Experience</span> 2030
          </h2>

          <p className="text-base sm:text-lg max-w-2xl mx-auto mb-8" style={{ color: "rgba(255,255,255,.65)" }}>
            Le Maroc accueille le monde. Vivez la Coupe du Monde tout en découvrant les merveilles
            de notre pays — itinéraires supporters, packs culturels, boutique officielle.
          </p>

          {/* Countdown */}
          <div
            className="inline-flex items-center gap-5 px-8 py-5 rounded-2xl"
            style={{
              background: `rgba(28,5,5,.6)`,
              backdropFilter: "blur(16px)",
              border: `1px solid ${GOLD}35`,
              boxShadow: `0 0 0 1px rgba(201,162,39,.1), 0 8px 32px rgba(0,0,0,.3)`,
            }}
          >
            {[
              { value: Math.floor(daysLeft / 365),        label: "ans" },
              { value: Math.floor((daysLeft % 365) / 30), label: "mois" },
              { value: daysLeft % 30,                      label: "jours" },
            ].map(({ value, label }, i) => (
              <div key={label} className="flex items-center gap-5">
                <div className="text-center">
                  <div className="text-3xl font-black" style={{ color: GOLD }}>{value}</div>
                  <div className="text-xs uppercase tracking-wide" style={{ color: "rgba(255,255,255,.45)" }}>{label}</div>
                </div>
                {i < 2 && <div className="text-xl" style={{ color: `${GOLD}30` }}>·</div>}
              </div>
            ))}
            <div className="text-sm ml-2 hidden sm:block" style={{ color: "rgba(255,255,255,.45)" }}>avant le coup d&apos;envoi</div>
          </div>
        </div>

        {/* ── Host cities ── */}
        <div className="mb-12">
          <h3 className="text-center text-xs font-bold uppercase tracking-widest mb-5" style={{ color: `${GOLD}70` }}>
            Villes Hôtes Marocaines
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {fanExperience2030.hostCities.map((city) => (
              <Link
                key={city.name}
                href={`/fan-experience-2030/villes-hotes?city=${city.name.toLowerCase()}`}
              >
                <div className="group rounded-xl overflow-hidden cursor-pointer transition-transform duration-300 hover:-translate-y-1">
                  <div className="relative h-28 sm:h-36">
                    <img
                      src={city.image} alt={city.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${WINE}CC, transparent)` }} />
                    <div className="absolute bottom-2 left-2 right-2">
                      <div className="text-white font-bold text-sm">{city.name}</div>
                      <div className="text-[10px]" style={{ color: `${GOLD}80` }}>{(city.capacity / 1000).toFixed(0)}k places</div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Packs ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {fanExperience2030.packs.map((pack, idx) => (
            <div
              key={pack.name}
              className="rounded-2xl p-6 transition-all hover:scale-[1.02]"
              style={{
                background: idx === 1 ? `rgba(201,162,39,.1)` : "rgba(255,255,255,.05)",
                border: idx === 1 ? `1px solid ${GOLD}60` : "1px solid rgba(255,255,255,.1)",
                backdropFilter: "blur(12px)",
                boxShadow: idx === 1 ? `0 0 0 1px ${GOLD}20, 0 8px 32px rgba(0,0,0,.3)` : "none",
                transform: idx === 1 ? "scale(1.02)" : "scale(1)",
              }}
            >
              {idx === 1 && (
                <div className="text-center mb-3">
                  <span className="px-3 py-1 text-xs font-black rounded-full uppercase tracking-wide" style={{ background: GOLD, color: WINE }}>
                    ⭐ Plus populaire
                  </span>
                </div>
              )}
              <div className="text-4xl mb-3 text-center">{pack.image}</div>
              <h4 className="text-white font-bold text-center mb-1" style={{ fontFamily: "var(--font-display)" }}>{pack.name}</h4>
              <div className="text-xs text-center mb-3 flex items-center justify-center gap-1" style={{ color: "rgba(255,255,255,.45)" }}>
                <MapPin size={10} /> {pack.duration}
              </div>
              <div className="text-center mb-4">
                <span className="text-2xl font-black" style={{ color: GOLD }}>{pack.price.toLocaleString()}</span>
                <span className="text-sm ml-1" style={{ color: "rgba(255,255,255,.45)" }}>MAD / pers.</span>
              </div>
              <ul className="space-y-1.5 mb-5">
                {pack.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs" style={{ color: "rgba(255,255,255,.6)" }}>
                    <span className="mt-0.5" style={{ color: GOLD }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/fan-experience-2030#packs"
                className="block text-center px-4 py-2.5 rounded-xl font-semibold text-sm transition-all hover:opacity-90"
                style={
                  idx === 1
                    ? { background: `linear-gradient(135deg, ${GOLD}, #A87D1A)`, color: WINE }
                    : { background: "rgba(255,255,255,.1)", color: "white", border: "1px solid rgba(255,255,255,.2)" }
                }
              >
                Réserver ce pack
              </Link>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/fan-experience-2030"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
            style={{
              background: `linear-gradient(135deg, ${GOLD}, #A87D1A)`,
              color: WINE,
              boxShadow: `0 4px 20px rgba(201,162,39,.35)`,
            }}
          >
            <Trophy size={16} />
            Découvrir Fan Experience 2030
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
