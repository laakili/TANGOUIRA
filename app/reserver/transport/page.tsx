import { getTransports, getRoutes } from "@/lib/server/repo";
import { BookButton } from "@/components/booking/BookingModal";
import { Car, Train, Plane, Bus, MapPin, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Transport au Maroc — TANGOUIRA",
  description: "Organisez vos déplacements au Maroc : location de voiture, transferts aéroport, trains ONCF, bus CTM et circuits privés.",
};

const ICONS = { car: Car, transfer: Car, train: Train, bus: Bus, "4x4": Car } as const;

export default function TransportPage() {
  const transportOptions = getTransports().map((t) => ({ ...t, icon: ICONS[t.kind] ?? Car }));
  const popularRoutes = getRoutes();
  const transfer = transportOptions.find((t) => t.kind === "transfer");
  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div
        className="py-14 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Car size={18} className="text-ochre" />
            <span className="text-ochre text-sm font-semibold uppercase tracking-widest">Mobilité</span>
          </div>
          <h1
            className="text-4xl lg:text-5xl font-black text-white mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Transport & Transferts
          </h1>
          <p className="text-white/70 text-lg">
            Voiture, train, bus ou chauffeur — tous vos déplacements au Maroc en un seul endroit.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Transport options */}
        <h2 className="text-2xl font-bold text-moroccan-black mb-6" style={{ fontFamily: "var(--font-display)" }}>
          Choisissez votre mode de transport
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-14">
          {transportOptions.map((opt) => (
            <div
              key={opt.id}
              className="card-hover bg-white rounded-2xl p-6 border cursor-pointer relative"
              style={{
                borderColor: opt.popular ? "#1C0505" : "#E8E0D5",
                boxShadow: opt.popular ? "0 8px 40px rgba(176,26,20,0.12)" : "0 4px 20px rgba(26,20,16,0.08)",
              }}
            >
              {opt.popular && (
                <div className="absolute -top-3 left-6">
                  <span className="px-3 py-1 text-white text-xs font-black rounded-full uppercase tracking-wide"
                        style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}>
                    ⭐ Plus populaire
                  </span>
                </div>
              )}

              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${opt.color}20` }}
                >
                  <opt.icon size={22} style={{ color: opt.color }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-moroccan-800 mb-0.5">{opt.title}</h3>
                  <p className="text-moroccan-600 text-xs mb-3">{opt.subtitle}</p>
                  <p className="text-moroccan-600 text-sm mb-4">{opt.description}</p>

                  <div className="grid grid-cols-2 gap-1.5 mb-4">
                    {opt.features.map((f) => (
                      <div key={f} className="flex items-center gap-1.5 text-moroccan-600 text-xs">
                        <span className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                              style={{ background: opt.color }}>✓</span>
                        {f}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-lg font-black text-moroccan-black">{opt.price} MAD</span>
                      <span className="text-moroccan-600 text-xs"> / {opt.unit}</span>
                    </div>
                    <BookButton className="btn-primary text-xs px-4 py-2" target={{ type: "transport", itemId: opt.id, itemName: opt.title, unitPrice: opt.price, subtitle: opt.subtitle }}>Réserver</BookButton>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Popular routes */}
        <div>
          <h2 className="text-2xl font-bold text-moroccan-black mb-6" style={{ fontFamily: "var(--font-display)" }}>
            Trajets populaires
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularRoutes.map((route) => (
              <BookButton
                key={route.id}
                className="card-hover bg-white rounded-xl p-4 border border-moroccan-200 flex items-center gap-3 cursor-pointer text-left w-full"
                target={{ type: "transport", itemId: `route:${route.id}`, itemName: `${route.mode} ${route.from} → ${route.to}`, unitPrice: route.price, subtitle: `Durée ${route.duration}` }}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-moroccan-800 font-semibold text-sm">
                    <MapPin size={13} className="text-primary flex-shrink-0" />
                    {route.from}
                    <ArrowRight size={13} className="text-moroccan-400" />
                    {route.to}
                  </div>
                  <div className="flex items-center gap-3 mt-1.5 text-moroccan-600 text-xs">
                    <span>🚗 {route.mode}</span>
                    <span>⏱ {route.duration}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-primary font-bold text-sm">{route.price} MAD</div>
                  <div className="text-moroccan-600 text-[10px]">par trajet</div>
                </div>
              </BookButton>
            ))}
          </div>
        </div>

        {/* Airport transfers CTA */}
        <div
          className="mt-12 p-8 rounded-3xl text-white text-center"
          style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
        >
          <Plane size={32} className="mx-auto mb-3 text-white/80" />
          <h3 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
            Transfert Aéroport
          </h3>
          <p className="text-white/80 mb-6 max-w-md mx-auto">
            Chauffeur vous attendant à l'arrivée avec pancarte nominative.
            Ponctualité garantie ou remboursé.
          </p>
          {transfer && (
            <BookButton className="px-8 py-3 bg-white text-primary font-bold rounded-xl hover:bg-cream transition-colors" target={{ type: "transport", itemId: transfer.id, itemName: "Transfert aéroport avec chauffeur", unitPrice: transfer.price, subtitle: "Accueil avec pancarte nominative" }}>
              Réserver mon transfert
            </BookButton>
          )}
        </div>
      </div>
    </div>
  );
}
