import { accommodations, destinations } from "@/lib/data";
import { Hotel, Star, MapPin, Filter, Search } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hébergements au Maroc — Riads, Hôtels, Maisons d'hôtes",
  description: "Réservez votre hébergement au Maroc : riads de charme, hôtels 5 étoiles, maisons d'hôtes authentiques. Meilleur prix garanti.",
};

const types = ["Tout", "Riad", "Hôtel", "Maison d'hôtes", "Auberge"];
const priceRanges = ["< 300 MAD", "300-800 MAD", "800-2000 MAD", "2000+ MAD"];

export default function HebergementsPage() {
  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero search */}
      <div
        className="py-12 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-black mb-3" style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}>
            <Hotel size={32} className="inline mr-3" style={{ color: "#C9A227" }} />
            Hébergements
          </h1>
          <p className="text-lg mb-8" style={{ color: "rgba(245,230,200,.6)" }}>
            Riads de charme, hôtels 5 étoiles, maisons d&apos;hôtes authentiques — trouvez votre nid marocain.
          </p>

          {/* Search form */}
          <div className="bg-white rounded-2xl p-3 flex flex-col md:flex-row gap-3 shadow-moroccan-lg">
            <div className="flex items-center gap-2 flex-1 px-3">
              <MapPin size={18} className="text-moroccan-400" />
              <select className="flex-1 py-2 text-moroccan-800 outline-none text-sm bg-transparent">
                <option value="">Toutes les destinations</option>
                {destinations.map((d) => (
                  <option key={d.slug} value={d.slug}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="w-px bg-moroccan-200 hidden md:block" />
            <div className="flex items-center gap-2 px-3">
              <input type="date" className="py-2 text-moroccan-800 outline-none text-sm bg-transparent" />
            </div>
            <div className="w-px bg-moroccan-200 hidden md:block" />
            <div className="flex items-center gap-2 px-3">
              <input type="date" className="py-2 text-moroccan-800 outline-none text-sm bg-transparent" />
            </div>
            <button className="btn-primary px-6 py-2.5 text-sm">
              <Search size={16} />
              Rechercher
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl p-5 border border-moroccan-200 mb-4">
              <h3 className="font-bold text-moroccan-800 mb-4 flex items-center gap-2">
                <Filter size={15} />
                Filtres
              </h3>

              <div className="mb-5">
                <p className="text-moroccan-600 text-xs font-semibold uppercase tracking-wide mb-2">Type</p>
                <div className="space-y-2">
                  {types.map((t) => (
                    <label key={t} className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer hover:text-primary">
                      <input type="radio" name="type" className="accent-primary" defaultChecked={t === "Tout"} />
                      {t}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <p className="text-moroccan-600 text-xs font-semibold uppercase tracking-wide mb-2">Prix / nuit</p>
                <div className="space-y-2">
                  {priceRanges.map((r) => (
                    <label key={r} className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer hover:text-primary">
                      <input type="checkbox" className="accent-primary" />
                      {r}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-moroccan-600 text-xs font-semibold uppercase tracking-wide mb-2">Note minimum</p>
                <div className="flex gap-1">
                  {[3, 4, 4.5, 5].map((r) => (
                    <button key={r} className="flex items-center gap-0.5 px-2 py-1.5 rounded-lg bg-moroccan-100 text-moroccan-700 text-xs hover:bg-primary hover:text-white transition-colors">
                      <Star size={10} className="fill-current" />
                      {r}+
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Promo */}
            <div
              className="rounded-2xl p-4 text-white"
              style={{ background: "linear-gradient(135deg, #1A6B5A, #0D4A3D)" }}
            >
              <div className="text-lg mb-1">🏆</div>
              <h4 className="font-bold text-sm mb-1">Meilleur prix garanti</h4>
              <p className="text-white/75 text-xs">Trouvez moins cher ailleurs, on rembourse la différence.</p>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-moroccan-600 text-sm">
                <span className="font-semibold text-moroccan-800">{accommodations.length}</span> hébergements disponibles
              </p>
              <select className="px-3 py-2 rounded-xl border border-moroccan-200 text-sm text-moroccan-600 outline-none bg-white">
                <option>Trier : Recommandés</option>
                <option>Prix croissant</option>
                <option>Prix décroissant</option>
                <option>Meilleures notes</option>
              </select>
            </div>

            <div className="space-y-4">
              {accommodations.map((acc) => (
                <div
                  key={acc.id}
                  className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200 flex flex-col sm:flex-row"
                >
                  <div className="w-full sm:w-64 h-52 sm:h-auto overflow-hidden flex-shrink-0">
                    <img
                      src={acc.image}
                      alt={acc.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="flex-1 p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-moroccan-800 text-lg">{acc.name}</h3>
                        <span className="px-2.5 py-1 bg-moroccan-100 text-moroccan-600 text-xs font-medium rounded-full capitalize flex-shrink-0">
                          {acc.type}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex">
                          {[1,2,3,4,5].map((s) => (
                            <Star key={s} size={13} className={s <= Math.floor(acc.rating) ? "text-ochre fill-current" : "text-moroccan-200 fill-current"} />
                          ))}
                        </div>
                        <span className="font-semibold text-moroccan-800 text-sm">{acc.rating}</span>
                        <span className="text-moroccan-600 text-sm">({acc.reviewCount} avis)</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-moroccan-600 text-sm mb-3">
                        <MapPin size={13} className="text-primary" />
                        {acc.location}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {acc.features.slice(0, 4).map((feature) => (
                          <span key={feature} className="px-2.5 py-1 bg-sand-light text-moroccan-600 text-xs rounded-full">
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-moroccan-200">
                      <div>
                        <span className="text-2xl font-black text-moroccan-black">{acc.pricePerNight}</span>
                        <span className="text-moroccan-600 text-sm ml-1">MAD / nuit</span>
                        <div className="text-moroccan-600/60 text-xs">≈ {Math.round(acc.pricePerNight / 11)} EUR</div>
                      </div>
                      <button className="btn-primary text-sm px-5 py-2.5">
                        Réserver
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
