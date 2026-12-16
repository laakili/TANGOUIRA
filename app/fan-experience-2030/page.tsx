import { getFanExperience } from "@/lib/server/repo";
import Link from "next/link";
import { BookButton } from "@/components/booking/BookingModal";
import { repo } from "@/lib/server/repo";
import { Trophy, MapPin, Calendar, Users, Star } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fan Experience 2030 — Coupe du Monde FIFA au Maroc",
  description: "Vivez la Coupe du Monde 2030 au Maroc avec TANGOUIRA. Itinéraires supporters, packs Match+Culture, boutique souvenirs, guide des villes hôtes.",
};

export default function FanExperience2030Page() {
  const fanExperience2030 = getFanExperience();
  type FanEvent = { id: string; title: string; city: string; date: string; capacity: number; registered: number; status: string; cover?: string; description?: string };
  const events = (repo.fanEvents().list() as FanEvent[]).filter((e) => e.status !== "brouillon");
  const matchDay = new Date("2030-06-11");
  const today = new Date();
  const daysLeft = Math.ceil((matchDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-moroccan-black pt-16">
      {/* Hero */}
      <div
        className="relative py-20 zellige-bg-dark overflow-hidden"
        style={{ background: "linear-gradient(135deg, #006233 0%, #1a2a50 40%, #C1272D 100%)" }}
      >
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-5">
            <Trophy size={32} className="text-cdm-gold animate-float" />
            <span className="text-cdm-gold text-sm font-black uppercase tracking-widest">
              FIFA World Cup 2030 — Morocco 🇲🇦
            </span>
            <Trophy size={32} className="text-cdm-gold animate-float" style={{ animationDelay: "0.5s" }} />
          </div>

          <h1
            className="text-6xl lg:text-8xl font-black text-white mb-4"
            style={{ fontFamily: "var(--font-display)", textShadow: "0 8px 30px rgba(0,0,0,0.4)" }}
          >
            FAN{" "}
            <span className="text-gradient-gold">EXPERIENCE</span>
            <br />
            2030
          </h1>

          <p className="text-white/75 text-xl max-w-2xl mx-auto mb-10">
            Le Maroc accueille la Coupe du Monde. Découvrez les itinéraires supporters,
            packs culturels et la boutique officielle TANGOUIRA × CDM 2030.
          </p>

          {/* Countdown */}
          <div className="inline-flex items-center gap-5 px-8 py-5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-10">
            {[
              { value: Math.floor(daysLeft / 365), label: "ans" },
              { value: Math.floor((daysLeft % 365) / 30), label: "mois" },
              { value: daysLeft % 30, label: "jours" },
            ].map(({ value, label }, i) => (
              <div key={label} className="flex items-center gap-5">
                <div className="text-center">
                  <div className="text-4xl font-black text-cdm-gold">{value}</div>
                  <div className="text-white/60 text-xs uppercase tracking-wide">{label}</div>
                </div>
                {i < 2 && <div className="text-white/30 text-2xl">·</div>}
              </div>
            ))}
            <div className="ml-4 pl-5 border-l border-white/20 text-white/60 text-sm">
              avant le<br />coup d&apos;envoi
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="#packs"
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-moroccan-black text-sm transition-all hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #FFD700, #D4A644)" }}
            >
              <Trophy size={16} />
              Voir les packs supporters
            </Link>
            <Link
              href="/marketplace"
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white text-sm bg-white/15 border border-white/30 hover:bg-white/20 transition-colors"
            >
              🛍️ Boutique souvenirs 2030
            </Link>
            <Link
              href="/itineraires/6"
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white text-sm bg-cdm-green/40 border border-cdm-green/50 hover:bg-cdm-green/50 transition-colors"
            >
              🗺️ Itinéraires supporters
            </Link>
          </div>
        </div>
      </div>

      {/* Villes hôtes */}
      <section className="py-16 bg-moroccan-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: "var(--font-display)" }}>
              🏟️ Villes <span className="text-gradient-gold">Hôtes</span> Marocaines
            </h2>
            <p className="text-white/60">6 villes, 6 stades, des millions de supporters du monde entier</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {fanExperience2030.hostCities.map((city) => (
              <div
                key={city.name}
                className="group card-hover relative rounded-2xl overflow-hidden cursor-pointer"
              >
                <div className="relative h-52">
                  <img
                    src={city.image}
                    alt={city.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-moroccan-black via-moroccan-black/30 to-transparent" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-black"
                      style={{ background: "linear-gradient(135deg, #006233, #C1272D)" }}
                    >
                      ⚽
                    </div>
                    <span className="text-cdm-gold text-xs font-bold uppercase tracking-wide">Ville hôte</span>
                  </div>
                  <h3 className="text-white font-black text-xl">{city.name}</h3>
                  <p className="text-white/60 text-sm">{city.stadium}</p>
                  <div className="flex items-center gap-1.5 text-white/50 text-xs mt-1">
                    <Users size={11} />
                    {city.capacity.toLocaleString()} places
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packs section */}
      <section
        id="packs"
        className="py-16 zellige-bg-dark scroll-mt-20"
        style={{ background: "linear-gradient(180deg, #1a2a50 0%, #0d1a35 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: "var(--font-display)" }}>
              Packs <span className="text-gradient-gold">Match + Culture</span>
            </h2>
            <p className="text-white/60">Football le jour, découverte du Maroc le soir</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {fanExperience2030.packs.map((pack, idx) => (
              <div
                key={pack.name}
                className={`rounded-2xl p-6 border transition-all ${
                  idx === 1
                    ? "border-cdm-gold bg-white/10 backdrop-blur-sm scale-105"
                    : "border-white/15 bg-white/5 backdrop-blur-sm hover:bg-white/8"
                }`}
              >
                {idx === 1 && (
                  <div className="text-center mb-4">
                    <span className="px-3 py-1 bg-cdm-gold text-moroccan-black text-xs font-black rounded-full">
                      ⭐ BESTSELLER
                    </span>
                  </div>
                )}

                <div className="text-5xl text-center mb-4">{pack.image}</div>
                <h3 className="text-white font-bold text-lg text-center mb-2">{pack.name}</h3>
                <div className="flex items-center justify-center gap-2 text-white/60 text-sm mb-4">
                  <Calendar size={13} />
                  {pack.duration}
                </div>

                <div className="text-center mb-5">
                  <span className="text-3xl font-black text-cdm-gold">{pack.price.toLocaleString()}</span>
                  <span className="text-white/60 text-sm ml-1">MAD / pers.</span>
                </div>

                <ul className="space-y-2 mb-6">
                  {pack.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-white/70 text-sm">
                      <span className="text-cdm-gold mt-0.5 flex-shrink-0">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>

                {(() => {
                  const left = (pack.stock ?? 0) - (pack.sold ?? 0);
                  return (
                    <>
                      <div className="mb-3">
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-cdm-gold" style={{ width: `${Math.min(100, ((pack.sold ?? 0) / Math.max(1, pack.stock ?? 1)) * 100)}%`, background: "#D4A644" }} /></div>
                        <div className="text-[11px] text-white/55 mt-1 text-center">{(pack.sold ?? 0).toLocaleString("fr-FR")} vendus · {left > 0 ? `${left.toLocaleString("fr-FR")} places restantes` : "Complet"}</div>
                      </div>
                      {left > 0 ? (
                        <BookButton
                          className="block w-full text-center px-4 py-3 rounded-xl font-bold text-sm transition-all"
                          target={{ type: "fan_pack", itemId: pack.id, itemName: pack.name, unitPrice: pack.price, subtitle: `${pack.duration} · ${pack.includes.slice(0, 2).join(", ")}`, maxGuests: Math.min(10, left) }}
                        >
                          <span style={idx === 1 ? { color: "#1A1410" } : undefined}>Réserver ce pack</span>
                        </BookButton>
                      ) : <div className="text-center px-4 py-3 rounded-xl font-bold text-sm bg-white/10 text-white/50">Complet</div>}
                    </>
                  );
                })()}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Événements */}
      {events.length > 0 && (
        <section className="py-16" style={{ background: "#0d1a35" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-black text-white text-center mb-10" style={{ fontFamily: "var(--font-display)" }}>Événements supporters</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {events.map((e) => (
                <div key={e.id} className="rounded-2xl overflow-hidden bg-white/5 border border-white/10">
                  {e.cover && <img src={e.cover} alt={e.title} className="w-full h-32 object-cover" />}
                  <div className="p-4">
                    <div className="text-[11px] uppercase tracking-wider text-white/50">{e.city} · {new Date(`${e.date}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</div>
                    <h3 className="text-white font-bold text-sm mt-1 mb-2 line-clamp-2">{e.title}</h3>
                    {e.description && <p className="text-white/60 text-xs line-clamp-3 mb-3">{e.description}</p>}
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.min(100, (e.registered / Math.max(1, e.capacity)) * 100)}%`, background: e.status === "complet" ? "#E05A4F" : "#D4A644" }} /></div>
                    <div className="text-[11px] text-white/55 mt-1">{e.status === "complet" ? "Complet" : `${e.registered.toLocaleString("fr-FR")} / ${e.capacity.toLocaleString("fr-FR")} inscrits`}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Info sections */}
      <section className="py-16 bg-moroccan-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: "🗺️",
                title: "Itinéraires Supporters",
                desc: "24h, 48h, 72h autour de chaque ville hôte — optimisés pour combiner matchs et découvertes culturelles.",
                link: "/itineraires/6",
                cta: "Voir les itinéraires",
              },
              {
                icon: "🛍️",
                title: "Boutique Souvenirs 2030",
                desc: "Drapeaux, t-shirts, casquettes, coffrets collector — tous avec la charte graphique CDM 2030 × TANGOUIRA.",
                link: "/marketplace",
                cta: "Explorer la boutique",
              },
              {
                icon: "🤖",
                title: "Guide IA Supporter",
                desc: "Notre chatbot spécialisé CDM répond à toutes vos questions : transport, sécurité, hébergement, fan zones.",
                link: "/fan-experience-2030?chat=1",
                cta: "Parler au chatbot",
              },
            ].map(({ icon, title, desc, link, cta }) => (
              <Link key={title} href={link}>
                <div className="card-hover p-6 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:border-cdm-gold/30 transition-all h-full">
                  <div className="text-4xl mb-4">{icon}</div>
                  <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
                  <p className="text-white/60 text-sm mb-5">{desc}</p>
                  <span className="text-cdm-gold text-sm font-semibold">
                    {cta} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
