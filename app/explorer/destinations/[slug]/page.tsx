import { destinations, virtualTours, accommodations } from "@/lib/data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Star, Eye, Heart, Award, MapPin, Clock, Thermometer, ArrowLeft, Play, Calendar, Hotel } from "lucide-react";
import TourCard from "@/components/ui/TourCard";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const destination = destinations.find((d) => d.slug === slug);
  if (!destination) return { title: "Destination introuvable" };
  return {
    title: `${destination.name} — ${destination.tagline}`,
    description: destination.description.slice(0, 160),
  };
}

export async function generateStaticParams() {
  return destinations.map((d) => ({ slug: d.slug }));
}

const tabs = ["À voir", "Hébergements", "Restaurants", "Activités", "Pratique", "Audioguides"];

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  const destination = destinations.find((d) => d.slug === slug);
  if (!destination) notFound();

  const tours = virtualTours.filter((t) => t.destinationId === destination.id);
  const destAccommodations = accommodations.filter((a) => a.destinationId === destination.id);

  return (
    <div className="min-h-screen bg-cream">
      {/* Hero */}
      <div className="relative h-[60vh] min-h-[400px] overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-moroccan-black/80 via-moroccan-black/30 to-transparent" />

        {/* Back button */}
        <Link
          href="/explorer/destinations"
          className="absolute top-24 left-6 flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm hover:bg-white/30 transition-all"
        >
          <ArrowLeft size={15} />
          Retour
        </Link>

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap gap-2 mb-3">
              {destination.unesco && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                      style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)", color: "white" }}>
                  <Award size={12} />
                  Patrimoine UNESCO
                </span>
              )}
              {destination.category.map((cat) => (
                <span key={cat} className="px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs font-medium capitalize">
                  {cat}
                </span>
              ))}
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1
                  className="text-5xl md:text-6xl font-black text-white mb-2"
                  style={{ fontFamily: "var(--font-display)", textShadow: "0 4px 20px rgba(0,0,0,0.3)" }}
                >
                  {destination.name}
                </h1>
                <div className="flex items-center gap-3 text-white/70 text-sm">
                  <MapPin size={14} />
                  {destination.region}
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Thermometer size={14} />
                    {destination.weather.temp}°C — {destination.weather.condition}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="flex items-center gap-1 text-ochre font-bold text-xl">
                    <Star size={18} className="fill-current" />
                    {destination.rating}
                  </div>
                  <div className="text-white/60 text-xs">{destination.reviewCount.toLocaleString()} avis</div>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-xl flex items-center gap-1">
                    <Eye size={16} />
                    {(destination.viewCount / 1000).toFixed(0)}k
                  </div>
                  <div className="text-white/60 text-xs">vues virtuelles</div>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-xl flex items-center gap-1">
                    <Heart size={16} />
                    {(destination.favoriteCount / 1000).toFixed(1)}k
                  </div>
                  <div className="text-white/60 text-xs">favoris</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions bar */}
      <div className="sticky top-16 z-30 bg-white shadow-sm border-b border-moroccan-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-3">
            <div className="flex gap-1 overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  className="px-4 py-2 text-sm font-medium text-moroccan-600 hover:text-primary rounded-lg hover:bg-moroccan-100 transition-all whitespace-nowrap"
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex gap-2 flex-shrink-0">
              {tours.length > 0 && (
                <Link
                  href={`/360/visites/${tours[0].id}`}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
                  style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
                >
                  <Play size={14} className="fill-current" />
                  Visite 360°
                </Link>
              )}
              <Link
                href="/itineraires/creer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border border-primary text-primary hover:bg-primary hover:text-white transition-all"
              >
                <Calendar size={14} />
                Créer un itinéraire
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-10">
            {/* Description */}
            <div>
              <h2
                className="text-2xl font-bold text-moroccan-black mb-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                À propos de {destination.name}
              </h2>
              <p className="text-moroccan-600 leading-relaxed text-lg">{destination.description}</p>
            </div>

            {/* Highlights */}
            <div>
              <h3 className="text-xl font-bold text-moroccan-black mb-4">Incontournables</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {destination.highlights.map((h, i) => (
                  <div
                    key={h}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white border border-moroccan-200"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                      style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
                    >
                      {i + 1}
                    </div>
                    <span className="text-moroccan-800 text-sm font-medium">{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Virtual tours */}
            {tours.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-moroccan-black mb-5">
                  Visites Virtuelles 360°
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {tours.map((tour) => (
                    <TourCard key={tour.id} tour={tour} />
                  ))}
                </div>
              </div>
            )}

            {/* Accommodations */}
            {destAccommodations.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-moroccan-black mb-5">
                  <Hotel size={20} className="inline mr-2 text-primary" />
                  Hébergements recommandés
                </h3>
                <div className="space-y-4">
                  {destAccommodations.map((acc) => (
                    <Link href="/reserver/hebergements" key={acc.id}>
                      <div className="flex gap-4 p-4 bg-white rounded-2xl border border-moroccan-200 hover:border-primary/30 transition-all card-hover">
                        <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                          <img src={acc.image} alt={acc.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-semibold text-moroccan-800 text-sm">{acc.name}</h4>
                            <span className="px-2 py-0.5 bg-moroccan-100 text-moroccan-600 text-xs rounded-full capitalize flex-shrink-0">
                              {acc.type}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-ochre text-xs my-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={10} className={i < Math.floor(acc.rating) ? "fill-current" : "text-moroccan-200 fill-current"} />
                            ))}
                            <span className="text-moroccan-600 ml-1">({acc.reviewCount})</span>
                          </div>
                          <p className="text-moroccan-600 text-xs line-clamp-1 mb-1">{acc.location}</p>
                          <div className="text-moroccan-800 font-bold text-sm">
                            À partir de {acc.pricePerNight} MAD<span className="text-moroccan-600 font-normal">/nuit</span>
                          </div>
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
            {/* Practical info */}
            <div className="bg-white rounded-2xl p-5 border border-moroccan-200">
              <h4 className="font-bold text-moroccan-800 mb-4 flex items-center gap-2">
                <Clock size={16} className="text-primary" />
                Informations pratiques
              </h4>
              <div className="space-y-3">
                {[
                  { label: "Entrée", value: destination.practicalInfo.entryFee },
                  { label: "Horaires", value: destination.practicalInfo.hours },
                  { label: "Meilleure période", value: destination.practicalInfo.bestTime },
                  { label: "Transport", value: destination.practicalInfo.transport },
                ].map(({ label, value }) => (
                  <div key={label} className="flex flex-col gap-0.5">
                    <span className="text-moroccan-600 text-xs uppercase tracking-wide">{label}</span>
                    <span className="text-moroccan-800 text-sm font-medium">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Météo */}
            <div
              className="rounded-2xl p-5 text-white"
              style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
            >
              <div className="text-white/70 text-xs uppercase tracking-wide mb-1">Météo actuelle</div>
              <div className="text-4xl font-bold mb-1">{destination.weather.temp}°C</div>
              <div className="text-white/80 text-sm">{destination.weather.condition}</div>
              <div className="text-white/60 text-xs mt-2">Meilleure saison : {destination.bestSeason}</div>
            </div>

            {/* CTA */}
            <div
              className="rounded-2xl p-5 text-white"
              style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
            >
              <h4 className="font-bold text-lg mb-2" style={{ fontFamily: "var(--font-display)" }}>
                Prêt à partir pour {destination.name} ?
              </h4>
              <p className="text-white/80 text-sm mb-4">
                Créez votre itinéraire personnalisé avec notre IA en quelques secondes.
              </p>
              <Link
                href="/itineraires/creer"
                className="block text-center px-4 py-2.5 bg-white text-primary font-semibold rounded-xl text-sm hover:bg-moroccan-100 transition-colors"
              >
                ✨ Planifier mon voyage
              </Link>
            </div>

            {/* Image gallery */}
            <div className="grid grid-cols-2 gap-2">
              {destination.images.slice(0, 4).map((img, i) => (
                <div key={i} className="h-24 rounded-xl overflow-hidden">
                  <img src={img} alt={`${destination.name} ${i + 1}`} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
