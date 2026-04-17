import { itineraries, destinations, virtualTours } from "@/lib/data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, DollarSign, MapPin, Star, Sparkles, Calendar, Download, Share2, Heart } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return itineraries.map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const itin = itineraries.find((i) => i.id === id);
  if (!itin) return { title: "Itinéraire introuvable" };
  return { title: itin.title, description: itin.description };
}

const budgetIcons: Record<string, string> = {
  economique: "💰",
  moyen: "💰💰",
  premium: "💰💰💰",
  luxe: "👑",
};

const sampleDays = [
  {
    day: 1,
    city: "Fès",
    activities: [
      { time: "10h00", label: "Arrivée à Fès, installation au Riad", icon: "🏨" },
      { time: "14h00", label: "Visite de la Médina de Fès el-Bali (UNESCO)", icon: "🏛️" },
      { time: "17h00", label: "Tanneries Chouara — Vue panoramique", icon: "👁️" },
      { time: "20h00", label: "Dîner gastronomique traditionnel", icon: "🍽️" },
    ],
  },
  {
    day: 2,
    city: "Fès → Meknès → Volubilis",
    activities: [
      { time: "9h00", label: "Médersa Bou Inania", icon: "🕌" },
      { time: "12h00", label: "Route vers Meknès — Bab Mansour", icon: "🚗" },
      { time: "14h00", label: "Ruines romaines de Volubilis (UNESCO)", icon: "🏺" },
      { time: "19h00", label: "Retour à Fès, soirée libre", icon: "🌙" },
    ],
  },
  {
    day: 3,
    city: "Rabat",
    activities: [
      { time: "8h00", label: "Départ vers Rabat (3h)", icon: "🚗" },
      { time: "11h00", label: "Tour Hassan & Mausolée Mohammed V", icon: "🏛️" },
      { time: "14h00", label: "Médina de Rabat — Souk El-Ghezel", icon: "🛍️" },
      { time: "17h00", label: "Kasbah des Oudaïas — Vue sur l'Atlantique", icon: "🌊" },
    ],
  },
];

export default async function ItineraireDetailPage({ params }: Props) {
  const { id } = await params;
  const itin = itineraries.find((i) => i.id === id);
  if (!itin) notFound();

  const itinDestinations = destinations.filter((d) =>
    itin.destinations.some((name) => d.name.includes(name))
  );

  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div className="relative h-72 overflow-hidden">
        <img src={itin.image} alt={itin.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-moroccan-black/80 via-moroccan-black/30 to-transparent" />

        <Link
          href="/itineraires"
          className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm hover:bg-white/30 transition-all"
        >
          <ArrowLeft size={15} />
          Retour
        </Link>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="max-w-7xl mx-auto">
            {itin.generatedByAI && (
              <span className="flex items-center gap-1.5 w-fit px-2.5 py-1 bg-primary rounded-full text-white text-xs font-bold mb-2">
                <Sparkles size={10} />
                Généré par IA Claude (Anthropic)
              </span>
            )}
            <h1
              className="text-3xl md:text-4xl font-black text-white"
              style={{ fontFamily: "var(--font-display)", textShadow: "0 4px 20px rgba(0,0,0,0.3)" }}
            >
              {itin.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main */}
          <div className="lg:col-span-2">
            {/* Quick info */}
            <div className="flex flex-wrap gap-4 mb-6">
              {[
                { icon: <Clock size={15} />, value: `${itin.days} jours` },
                { icon: <DollarSign size={15} />, value: `${budgetIcons[itin.budget]} ${itin.budget.charAt(0).toUpperCase() + itin.budget.slice(1)}` },
                { icon: <Star size={15} className="text-ochre fill-current" />, value: `${itin.rating}/5` },
                { icon: <MapPin size={15} />, value: `${itin.destinations.length} villes` },
              ].map(({ icon, value }) => (
                <div key={value} className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-moroccan-200 text-moroccan-700 text-sm font-medium">
                  <span className="text-primary">{icon}</span>
                  {value}
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl p-6 border border-moroccan-200 mb-6">
              <h2 className="font-bold text-moroccan-black text-lg mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Description de l&apos;itinéraire
              </h2>
              <p className="text-moroccan-600 leading-relaxed">{itin.description}</p>
            </div>

            {/* Highlights */}
            <div className="bg-white rounded-2xl p-6 border border-moroccan-200 mb-6">
              <h3 className="font-bold text-moroccan-black mb-4">Points forts inclus</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {itin.highlights.map((h, i) => (
                  <div key={h} className="flex items-center gap-3">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
                    >
                      {i + 1}
                    </div>
                    <span className="text-moroccan-700 text-sm">{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Day by day */}
            <div className="bg-white rounded-2xl p-6 border border-moroccan-200 mb-6">
              <h3 className="font-bold text-moroccan-black mb-5" style={{ fontFamily: "var(--font-display)" }}>
                Programme jour par jour
              </h3>
              <div className="space-y-8">
                {sampleDays.map((day) => (
                  <div key={day.day}>
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm"
                        style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
                      >
                        J{day.day}
                      </div>
                      <div>
                        <div className="font-bold text-moroccan-800">{day.city}</div>
                        <div className="text-moroccan-600 text-xs">{day.activities.length} étapes</div>
                      </div>
                    </div>
                    <div className="relative pl-8 space-y-3">
                      <div className="timeline-line" />
                      {day.activities.map((act, i) => (
                        <div key={i} className="flex gap-3 relative">
                          <div className="absolute -left-8 top-2 w-3 h-3 rounded-full bg-primary border-2 border-white" />
                          <span className="text-moroccan-600 text-xs w-12 flex-shrink-0 pt-0.5">{act.time}</span>
                          <div className="flex-1 p-2.5 rounded-xl bg-moroccan-100 text-moroccan-800 text-sm">
                            {act.icon} {act.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="text-center text-moroccan-600 text-sm py-3 border-2 border-dashed border-moroccan-200 rounded-xl">
                  + {itin.days - sampleDays.length} autres journées détaillées...
                  <br />
                  <span className="text-primary text-xs">Sauvegardez l&apos;itinéraire pour voir le programme complet</span>
                </div>
              </div>
            </div>

            {/* Destinations preview */}
            {itinDestinations.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-moroccan-200">
                <h3 className="font-bold text-moroccan-black mb-4">Destinations de l&apos;itinéraire</h3>
                <div className="grid grid-cols-2 gap-3">
                  {itinDestinations.map((dest) => (
                    <Link href={`/explorer/destinations/${dest.slug}`} key={dest.id}>
                      <div className="relative rounded-xl overflow-hidden h-28 group">
                        <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                        <div className="absolute bottom-2 left-2">
                          <div className="text-white font-bold text-sm">{dest.name}</div>
                          <div className="text-white/70 text-xs">{dest.region}</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Action card */}
            <div className="bg-white rounded-2xl p-5 border border-moroccan-200">
              <div className="space-y-2">
                <button className="btn-primary w-full justify-center">
                  <Calendar size={16} />
                  Réserver cet itinéraire
                </button>
                <Link
                  href="/itineraires/creer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 hover:text-primary text-sm font-medium transition-all"
                >
                  <Sparkles size={14} />
                  Personnaliser avec l&apos;IA
                </Link>
                <div className="flex gap-2">
                  <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-moroccan-200 text-moroccan-600 hover:text-primary text-xs font-medium transition-all">
                    <Download size={12} />
                    PDF
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-moroccan-200 text-moroccan-600 hover:text-primary text-xs font-medium transition-all">
                    <Share2 size={12} />
                    Partager
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-moroccan-200 text-moroccan-600 hover:text-primary text-xs font-medium transition-all">
                    <Heart size={12} />
                    Favoris
                  </button>
                </div>
              </div>
            </div>

            {/* Interests */}
            <div className="bg-white rounded-2xl p-5 border border-moroccan-200">
              <h4 className="font-bold text-moroccan-800 mb-3 text-sm">Idéal pour</h4>
              <div className="flex flex-wrap gap-2">
                {itin.interests.map((interest) => (
                  <span key={interest} className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full capitalize">
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Budget estimate */}
            <div
              className="rounded-2xl p-5 text-white"
              style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
            >
              <h4 className="font-bold mb-3">Estimation budget</h4>
              <div className="space-y-2 text-sm">
                {[
                  { label: "Hébergement", value: "1 200 MAD/nuit" },
                  { label: "Repas", value: "200-400 MAD/jour" },
                  { label: "Transport", value: "500 MAD/pers." },
                  { label: "Entrées sites", value: "300 MAD/pers." },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-white/85">
                    <span>{label}</span>
                    <span className="font-medium">{value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-white/30 flex justify-between font-bold">
                <span>Total estimé</span>
                <span>~12 000 MAD</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
